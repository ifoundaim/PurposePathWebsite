import { readFileSync } from "node:fs";
import * as engine from "./runtime/engine.mjs";
export async function checkPilot({run,LIMIT,ORIGIN,reservation}){
 const assert=(x,why)=>{if(!x)throw Error(why)};
 const answers={self:"keeping a greenhouse",keep:"a tender shoot",help:"notice changes",note:"a lop rabbit with a fern clasp"};
 const plan={species:"lop rabbit",gesture:"leans in",palette:"sage",emblem:"green fern",atmosphere:"rain on glass",story:"a fern for new growth",act:"notice one leaf",hello:"Hi"};
 const good={safe:true,visitorMatch:true,speciesMatch:true,symbolMatch:true,oneSubject:true,limbsCorrect:true,wings:true,starHalo:true,clearFace:true,styleMatch:true,roundSafe:true};
 const event=(n,extra={})=>({rawPath:"/portrait",requestContext:{http:{method:"POST"}},
  headers:{origin:ORIGIN,"content-type":"application/json"},
  body:JSON.stringify({request:"00000000-1234-4aab-b000-"+String(n).padStart(12,"0"),answers,consent:"vessel-art-v1",...extra})});
 const db=new Set();
 const counts={paint:0,design:0};
 const service={active:true,now:()=>1,until:10,async reserve(id){
  const transaction=reservation("test",id).TransactItems;
  const put=transaction[0].Put,update=transaction[1].Update;
  assert(put.ConditionExpression==="attribute_not_exists(id)"&&put.Item.id.S===id,"missing idempotency");
  assert(update.ConditionExpression==="attribute_not_exists(attempts) OR attempts < :cap" &&
    update.ExpressionAttributeValues[":cap"].N==="1000" && update.UpdateExpression==="ADD attempts :one" &&
    update.ExpressionAttributeValues[":one"].N==="1","counter guard");
  if(db.has(id)||db.size>=LIMIT)return false;
  db.add(id);return true
 },async design(a){assert(JSON.stringify(a)===JSON.stringify(answers),"unexpected data");counts.design++;return plan},
 async paint(p){assert(p.includes("lop rabbit")&&!p.includes("greenhouse"),"request leak");counts.paint++;return "test"},
 async inspect(img,a,p){assert(a.note===answers.note&&p===plan,"missing original requirement");return good}};
 const attempt=async (event,code,overrides={})=>{
   const r=await run(event,{...service,...overrides});
   assert(r.statusCode===code,"expected "+code+", got "+r.statusCode);
   if(code!==200)assert(r.body==="{}","rejected portrait leaked");
 };
 await attempt(event(1,{consent:false}),400);
 await attempt(event(1,{email:"a@example.org"}),400);
 await attempt(event(1,{answers:{...answers,name:"secret"}}),400);
 await attempt({...event(1),headers:{origin:"https://example.org"}},400);
 await attempt(event(1),410,{active:false});
 await attempt(event(1),410,{now:()=>11});
 assert(db.size===0,"invalid requests used budget");
 await attempt(event(1),422,{inspect:async()=>({...good,observedSpecies:"cat",observedBadge:"heart",visitorMatch:false,speciesMatch:false,symbolMatch:false})});
 await attempt(event(1),429);
 await attempt(event(2),422,{inspect:async()=>({pass:true})});
 await attempt(event(3),503,{paint:async()=>{counts.paint++;throw Error("provider failure")}});
 await attempt(event(4),422,{design:async()=>({})});
 await attempt(event(0),422,{reserve:async()=>true,design:async()=>({species:"otter",emblem:"wave"})});
 await attempt(event(5),503,{reserve:async()=>{throw Error("counter unavailable")}});
 let phases=[];
 const withSave={reserve:async()=>true,stage:async(id,n)=>phases.push(n),archive:async(data,p,png)=>{
  assert(png==="test"&&p===plan&&data.answers.keep===answers.keep,"saved profile mismatch");
  return {claim:"opaque"};
 }};
 const saved=await run(event(85,{consent:"vessel-save-v2"}),{...service,...withSave});
 assert(saved.statusCode===200&&JSON.parse(saved.body).claim==="opaque"&&phases.join()==="2,3,4","storage and progress");
 await attempt(event(86,{consent:"vessel-save-v2"}),503,{...withSave,archive:async()=>{throw Error("storage error")}});
 assert(counts.paint===5,"unexpected retry");
 const results=await Promise.all(Array.from({length:1025},(_,i)=>run(event(5+i),service)));
 assert(LIMIT===1000&&db.size===1000&&counts.paint===1001,"exceeded cap");
 assert(results.filter(r=>r.statusCode===200).length===996,"unexpected pass count");
 assert(results.filter(r=>r.statusCode===429).length===29,"unexpected throttle count");
 return "Consent, privacy, expiration, rejection, deduplication, no retries and 1000-slot simulation passed";
}

console.log(await checkPilot(engine));


// Validate site wiring separately from Lambda-only tests in CloudShell.
if (process.argv.includes("--site")) {
 const demo=readFileSync(new URL("../../public/demos/vessel-first-light.html",import.meta.url),"utf8");
 if (/sol\.webp|chatgpt\.com|local sketch|outsideStudio|function illustrate\(/i.test(demo)) throw Error("The demo must never substitute an example portrait or external generator");
 const url=demo.match(/const pilotURL='([^']*)', pilotDeadline=(\d+)/);
 if (!url || (url[1] && (!/^https:\/\/[a-z0-9]+\.lambda-url\.us-west-2\.on\.aws\/portrait$/.test(url[1]) || !Number(url[2]) || !demo.includes('connect-src '+[url[1],url[1].replace('/portrait','/progress'),url[1].replace('/portrait','/join')].join(' ')+'"')))) throw Error("Incorrect pilot URL or CSP");
 if (!url[1] && url[2]!=="0") throw Error("Unconfigured pilot must be closed");
 console.log("No sample portrait or alternate generator. Pilot configuration is consistent.");
}
