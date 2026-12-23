import {randomUUID,createHash} from "node:crypto";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DynamoDBDocumentClient,GetCommand,UpdateCommand,PutCommand,TransactWriteCommand} from "@aws-sdk/lib-dynamodb";
import {S3Client,PutObjectCommand} from "@aws-sdk/client-s3";
import {bodyOf,validId,reply} from "./engine.mjs";

const options={region:"us-west-2",maxAttempts:2};
const db=DynamoDBDocumentClient.from(new DynamoDBClient(options));
const vault=new S3Client(options);
const TableName=process.env.REGISTRY, ledger=process.env.COUNTER;
const get=async(id,table=TableName)=>(await db.send(new GetCommand({TableName:table,Key:{id},ConsistentRead:true}))).Item;
const stamp=()=>new Date().toISOString();
const digest=s=>createHash("sha256").update(s).digest("hex");
const only=(obj,keys)=>Object.keys(obj).every(k=>keys.includes(k));
const validName=s=>typeof s==="string"&&s.trim().length>0&&s.length<=26&&!/[\u0000-\u001f\u007f]/.test(s);
const validEmail=s=>typeof s==="string"&&s.length<=254&&/^[a-z0-9_%+.'-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(s);

export async function stage(id,step){
  await db.send(new UpdateCommand({TableName:ledger,Key:{id},UpdateExpression:"SET #s=:s",
    ConditionExpression:"attribute_exists(id)",ExpressionAttributeNames:{"#s":"step"},ExpressionAttributeValues:{":s":step}}));
}
export async function archive(data,plan,portrait){
  // The public poll ID cannot be used to claim a character or retrieve its data.
  const claim=randomUUID(), id="sol#"+digest(claim), key="sol/"+randomUUID()+".png";
  await vault.send(new PutObjectCommand({Bucket:process.env.VAULT,Key:key,Body:Buffer.from(portrait,"base64"),
    ContentType:"image/png",ServerSideEncryption:"AES256",CacheControl:"private, no-store"}));
  await db.send(new PutCommand({TableName,Item:{id,kind:"Sol",createdAt:stamp(),key,answers:data.answers,
    plan,consent:data.consent,format:"vessel.sol/1"},ConditionExpression:"attribute_not_exists(id)"}));
  return {claim};
}

export function readJoin(data){
  if(!data||data.consent!=="vessel-waitlist-v2"||typeof data.sendProfile!=="boolean"||
     !only(data,["email","consent","sendProfile","claim","name","signupId"])||!validId(data.signupId))return;
  const email=typeof data.email==="string"?data.email.toLowerCase().trim():"";
  if(!validEmail(email))return;
  const linked=Object.hasOwn(data,"claim");
  if(linked?(!validId(data.claim)||!validName(data.name)):data.sendProfile||Object.hasOwn(data,"name"))return;
  return {email,signupId:data.signupId,member:"member#"+digest(email),sendProfile:data.sendProfile,
    ...(linked?{sol:"sol#"+digest(data.claim),name:data.name.trim()}:{})};
}
export async function join(input){
  const v=readJoin(input);
  if(!v)return reply(400);
  const at=stamp();
  const items=[{Update:{TableName,Key:{id:v.member},
    UpdateExpression:"SET email=:e, joinedAt=if_not_exists(joinedAt,:t), updatedAt=:t, consentVersion=:c, kind=:k"+(v.sol?", latestSol=:s":""),
    ExpressionAttributeValues:{":e":v.email,":t":at,":k":"Waitlist",":c":input.consent,...(v.sol?{":s":v.sol}:{})}}}];
  if(v.sol)items.push({Update:{
    TableName,Key:{id:v.sol},ConditionExpression:"attribute_exists(id) AND attribute_not_exists(memberId)",
    UpdateExpression:"SET memberId=:m, solName=:n, signupId=:i, linkedAt=:t, requestedEmail=:p"+(v.sendProfile?", delivery=:q":""),
    ExpressionAttributeValues:{":m":v.member,":n":v.name,":i":v.signupId,":t":at,":p":v.sendProfile,...(v.sendProfile?{":q":"queued"}:{})}
  }});
  try{
    await db.send(new TransactWriteCommand({TransactItems:items}));
  }catch(error){
    if(!v.sol||error.name!=="TransactionCanceledException")throw error;
    const saved=await get(v.sol);
    if(!saved||saved.memberId!==v.member||saved.signupId!==v.signupId||saved.solName!==v.name||saved.requestedEmail!==v.sendProfile)return reply(409);
  }
  return reply(200,{joined:true,profile:v.sendProfile?"queued":"none"});
}

export async function extraRoute(event){
  try{
    if(event.rawPath==="/join")return await join(bodyOf(event,"/join"));
    if(event.rawPath==="/progress"){
      const v=bodyOf(event,"/progress");
      if(!v||!only(v,["request"])||!validId(v.request))return reply(400);
      const current=await get(v.request,ledger);
      return reply(200,{step:current?.step??(current?1:0)});
    }
    return reply(404);
  }catch{return reply(503)}
}
