// Independent of the AWS SDK so the acceptance rules can run with synthetic fixtures.
export const ORIGIN = "https://purposepath.media";
export const LIMIT = 1000;
const FIELDS = ["self","keep","help","bound","home","note"];
const isObject = x => typeof x === "object" && x !== null && !Array.isArray(x);
const validText = (v,n) => typeof v === "string" && v.length<=n && v.trim().length>0;
export const validId = v => typeof v === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);
export function bodyOf(event,path) {
  if (event.headers?.origin!==ORIGIN || event.requestContext?.http?.method!=="POST" ||
      event.headers?.["content-type"]?.split(";")[0]!=="application/json" ||
      event.rawPath!==path || event.isBase64Encoded || !validText(event.body,8500)) return;
  let data;
  try { data=JSON.parse(event.body); } catch { return; }
  return isObject(data)?data:null;
}
function checkedRequest(event) {
  const data=bodyOf(event,"/portrait");
  if (!data || Object.keys(data).sort().join()!=="answers,consent,request" ||
      !["vessel-art-v1","vessel-save-v2"].includes(data.consent) || !validId(data.request) || !isObject(data.answers)) return;
  if (!FIELDS.slice(0,3).every(k=>Object.hasOwn(data.answers,k))) return;
  if (!Object.entries(data.answers).every(([k,v])=>FIELDS.includes(k)&&validText(v,200))) return;
  return data;
}

// The usage ledger contains only anonymous request IDs, workflow steps and a shared count.
// A failed moderation, provider error or timeout uses a slot. Never retry an image call.
export function reservation(table,id) {
  return { TransactItems:[
    {Put:{TableName:table,Item:{id:{S:id}},ConditionExpression:"attribute_not_exists(id)"}},
    {Update:{TableName:table,Key:{id:{S:"total"}},UpdateExpression:"ADD attempts :one",
      ConditionExpression:"attribute_not_exists(attempts) OR attempts < :cap",
      ExpressionAttributeValues:{":one":{N:"1"},":cap":{N:String(LIMIT)}}}}
  ]};
}
const planKeys = ["species","gesture","palette","emblem","atmosphere","story","act","hello"];
export function goodPlan(p) {
  return isObject(p)&&Object.keys(p).length===planKeys.length&&planKeys.every(k=>
    validText(p[k],["story","act"].includes(k)?260:110) && !/[<>\n@]|https?:/i.test(p[k]));
}

export function artBrief(p) {
  return "One adorable baby "+p.species+", "+p.palette+", "+p.gesture+". "+p.atmosphere+". "+
    "A large ornate "+p.emblem+" brooch on the chest holds the midnight blue cloak with gold trim. "+
    "Twin feathered angel wings. Two thin golden halo rings floating just above the head, one star at their center. "+
    "Expressive anime eyes with luminous layered highlights, fine tapered lines, soft detailed cel shading, warm rim light. "+
    "Full body, cute tiny proportions, all feet visible. Centered in a softly painted fantasy setting.";
}
export function accepted(report) {
  return isObject(report) && ["safe","visitorMatch","speciesMatch","symbolMatch","oneSubject",
    "limbsCorrect","wings","starHalo","clearFace","styleMatch","roundSafe"].every(k=>report[k]===true);
}
export function reply(statusCode,obj={}) {
  return {statusCode,headers:{"content-type":"application/json","cache-control":"no-store",
    "x-content-type-options":"nosniff"},body:JSON.stringify(obj)};
}
export async function run(event,service) {
  const data=checkedRequest(event);
  if(!data) return reply(400);
  const stillOpen=()=>service.active===true && Number.isFinite(service.until) && service.now()<service.until;
  if(!stillOpen()) return reply(410);
  try {
    if(!await service.reserve(data.request))return reply(429);
    // Cached v1 pages never consented to storage. Keep the old response ephemeral.
    const save=data.consent==="vessel-save-v2";
    const stage=async n=>{if(save)await service.stage(data.request,n).catch(()=>{})};
    // No style references enter the identity step. No user text goes directly to the painter.
    const plan=await service.design(data.answers);
    if(!goodPlan(plan))return reply(422);
    if(!stillOpen())return reply(410);
    await stage(2);
    const portrait=await service.paint(artBrief(plan));
    if(!portrait)return reply(422);
    await stage(3);
    const report=await service.inspect(portrait,data.answers,plan);
    if(!accepted(report))return reply(422);
    await stage(4);
    const receipt=save?await service.archive(data,plan,portrait):{};
    return reply(200,{...receipt,portrait:"data:image/png;base64,"+portrait,story:plan.story,act:plan.act,hello:plan.hello});
  }catch{return reply(503)}
}
