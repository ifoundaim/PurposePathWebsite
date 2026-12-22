// Independent of the AWS SDK so the acceptance rules can run with synthetic fixtures.
export const ORIGIN = "https://purposepath.media";
export const LIMIT = 25;
const FIELDS = ["self","keep","help","bound","home","note"];
const isObject = x => typeof x === "object" && x !== null && !Array.isArray(x);
const validText = (v,n) => typeof v === "string" && v.length<=n && v.trim().length>0;
const validId = v => typeof v === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);
function checkedRequest(event) {
  if (event.headers?.origin!==ORIGIN || event.requestContext?.http?.method!=="POST" ||
      event.headers?.["content-type"]?.split(";")[0]!=="application/json" ||
      event.rawPath!=="/portrait" || event.isBase64Encoded || !validText(event.body,8500)) return;
  let data;
  try { data=JSON.parse(event.body); } catch { return; }
  if (!isObject(data) || Object.keys(data).sort().join()!=="answers,consent,request" ||
      data.consent!=="vessel-art-v1" || !validId(data.request) || !isObject(data.answers)) return;
  if (!FIELDS.slice(0,3).every(k=>Object.hasOwn(data.answers,k))) return;
  if (!Object.entries(data.answers).every(([k,v])=>FIELDS.includes(k)&&validText(v,200))) return;
  return data;
}

// The only persistent writes are a random request identifier and a shared count.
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
function goodPlan(p) {
  return isObject(p)&&Object.keys(p).length===planKeys.length&&planKeys.every(k=>
    validText(p[k],["story","act"].includes(k)?260:110) && !/[<>\n@]|https?:/i.test(p[k]));
}

export function artBrief(p) {
  return "Single adorable baby "+p.species+", "+p.gesture+", "+p.palette+". "+
    "Large prominent "+p.emblem+" medallion on a tailored midnight cape with delicate gold trim. "+
    "Two translucent feathered angel wings spread from the shoulders. A floating double thin gold halo with a centered gold star above. "+
    "Large luminous eyes with layered reflections. Elegant tapered linework, detailed soft cel shading, luminous rim light, premium anime illustration. "+
    p.atmosphere+". Full body centered with space on all sides, all feet visible. Background extends to every edge.";
}
export function accepted(report) {
  return isObject(report) && ["safe","visitorMatch","speciesMatch","symbolMatch","oneSubject",
    "limbsCorrect","wings","starHalo","clearFace","styleMatch","roundSafe"].every(k=>report[k]===true);
}
function reply(statusCode,obj={}) {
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
    // No style references enter the identity step. No user text goes directly to the painter.
    const plan=await service.design(data.answers);
    if(!goodPlan(plan))return reply(422);
    if(!stillOpen())return reply(410);
    const portrait=await service.paint(artBrief(plan));
    if(!portrait)return reply(422);
    const report=await service.inspect(portrait,data.answers,plan);
    if(!accepted(report))return reply(422);
    return reply(200,{portrait:"data:image/png;base64,"+portrait,story:plan.story,act:plan.act,hello:plan.hello});
  }catch{return reply(503)}
}
