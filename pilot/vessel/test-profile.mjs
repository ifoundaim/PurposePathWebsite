// CloudShell integration test, no Bedrock calls. Only fresh, non-routable probe entries.
import {randomUUID,createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DynamoDBDocumentClient,GetCommand,DeleteCommand} from "@aws-sdk/lib-dynamodb";
import {S3Client,GetObjectCommand,DeleteObjectCommand} from "@aws-sdk/client-s3";
import {archive,join,stage} from "./runtime/registry.mjs";
import {fileOf,message} from "./mail/send.mjs";
import {ORIGIN} from "./runtime/engine.mjs";
const opts={region:"us-west-2",maxAttempts:1};
const db=DynamoDBDocumentClient.from(new DynamoDBClient(opts));
const store=new S3Client(opts);
const TableName=process.env.REGISTRY, Bucket=process.env.VAULT;
assert(TableName?.includes("vessel-first-light-1221")&&Bucket?.includes("vessel-first-light-1221"));
const endpoint=process.env.API;
assert(endpoint?.endsWith(".lambda-url.us-west-2.on.aws"));
const hash=s=>createHash("sha256").update(s).digest("hex");
const get=async id=>(await db.send(new GetCommand({TableName,Key:{id},ConsistentRead:true}))).Item;
const probe=async(path,req)=>{
 const r=await fetch(endpoint+"/"+path,{method:"POST",headers:{Origin:ORIGIN,"Content-Type":"application/json"},body:JSON.stringify(req)});
 return {status:r.status,data:await r.json()};
};
const signupId=randomUUID(), email="vessel-"+signupId+"@example.invalid", member="member#"+hash(email);
const profile={story:"A hiker under the aurora.",hello:"Welcome home.",act:"Rest."};
const answers={self:"QA "+signupId,keep:"Aurora",help:"Stop and listen"};
const bytes=readFileSync("North.png");
const drop=[],images=[];
try{
 assert(!(await get(member)));
 const {claim}=await archive({answers,consent:"vessel-save-v2"},profile,bytes.toString("base64"));
 const id="sol#"+hash(claim), original=await get(id);
 assert.deepEqual(original.answers,answers);drop.push(id);images.push(original.key);
 const img=await store.send(new GetObjectCommand({Bucket,Key:original.key}));
 assert.equal(img.ServerSideEncryption,"AES256");
 const raw=Buffer.from(await img.Body.transformToByteArray());
 assert(raw.equals(bytes));
 console.log("Private encrypted S3 image and reviewed answers match");
 const data={signupId,email,consent:"vessel-waitlist-v2",sendProfile:true,claim,name:"Probe"};
 const forged=await probe("join",{...data,claim:randomUUID()});
 assert.equal(forged.status,409);assert(!(await get(member)));
 drop.push(member);
 const response=await probe("join",data);
 console.log("Signup API",response.status);
 if(response.status!==200)await join(data);
 assert.equal(response.status,200);assert.equal(response.data.profile,"queued");
 assert.equal((await probe("join",data)).status,200);
 assert.equal((await probe("join",{...data,email:"another-"+email})).status,409);
 const person=await get(member),sol=await get(id);
 assert.equal(person.latestSol,id);assert.equal(person.email,email);assert.equal(sol.memberId,member);assert.equal(sol.solName,"Probe");assert.equal(sol.delivery,"queued");
 assert.deepEqual(sol.answers,answers);assert.deepEqual(sol.plan,profile);
 const file=fileOf(sol,raw);
 assert.equal(file.portrait,"data:image/png;base64,"+bytes.toString("base64"));
 const mail=message(email,file).Content.Raw.Data.toString("utf8");
 const part=mail.split('filename="VESSEL.sol.json"')[1].split("\r\n\r\n")[1].split("\r\n--")[0];
 assert.deepEqual(JSON.parse(Buffer.from(part,"base64").toString()),{...profile,format:"vessel.sol/1",name:"Probe",portrait:file.portrait});
 console.log("Verified real join, consent, atomic linking, duplicate protection, profile attachment and email queue");
}finally{
 for(const key of images)await store.send(new DeleteObjectCommand({Bucket,Key:key}));
 for(const id of drop){
  const record=await get(id);
  if(record&&(record.email===email||record.answers?.self===answers.self))await db.send(new DeleteCommand({TableName,Key:{id}}));
 }
 console.log("Probe cleanup complete");
}
