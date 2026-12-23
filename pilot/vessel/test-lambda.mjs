// Run only inside the original CloudShell folder, against the closed stack.
// This SAM copy never creates a Function URL. The single private invocation
// has its own fixed replay key and never writes the public "total" counter.
import {readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync, existsSync} from "node:fs";
import {ORIGIN} from "./runtime/engine.mjs";
import assert from "node:assert/strict";
for(const key of ["Fern","Tempo","Tide","North"])assert(existsSync(key+".attempt"));
assert(!existsSync("Ember.attempt"));
const dir="private-check";
mkdirSync(dir,{recursive:true});
const config=read("template.yaml","utf8");
assert(config.includes("PILOT_OPEN: !If [Enabled, 'yes', 'no']"));
const restricted=config.split("  Endpoint:")[0].replace("CodeUri: ./runtime/","CodeUri: ./private-check/").replace("PILOT_OPEN: !If [Enabled, 'yes', 'no']","PILOT_OPEN: 'yes'");
assert(!restricted.includes("AWS::Lambda::Url")&&!restricted.includes("Principal:"));
write("private.yaml",restricted);
copyFileSync("runtime/master.png",dir+"/master.png");
const engine=read("runtime/engine.mjs","utf8").replace('id:{S:"total"}','id:{S:"private-evaluation-count"}').replace("id:{S:id}","id:{S:'private-Ember'}").replace("String(LIMIT)","'1'").replace("}catch{return reply(503)}","}catch(e){console.warn(e.name);return reply(503)}");
assert(engine.includes("private-Ember")&&!engine.includes('S:"total"'));
write(dir+"/engine.mjs",engine);
copyFileSync("runtime/index.mjs",dir+"/index.mjs");
const answers={self:"Repairing old books",keep:"Time to write my own story",help:"Help me write the first line",bound:"Leave my journal closed",home:"A lamp-lit violet library"};
write("event.json",JSON.stringify({rawPath:"/portrait",headers:{origin:ORIGIN,"content-type":"application/json"},requestContext:{http:{method:"POST"}},body:JSON.stringify({consent:"vessel-art-v1",answers,request:"0aaeed96-1e30-4214-ae61-fddd96669db8"})}));
console.log("Ready for one private invocation without a specified animal or emblem.");
