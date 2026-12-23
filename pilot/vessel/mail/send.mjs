import {randomUUID} from "node:crypto";
import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DynamoDBDocumentClient,GetCommand,QueryCommand,UpdateCommand} from "@aws-sdk/lib-dynamodb";
import {S3Client,GetObjectCommand} from "@aws-sdk/client-s3";
import {SESv2Client,GetAccountCommand,GetEmailIdentityCommand,SendEmailCommand} from "@aws-sdk/client-sesv2";

const opts={region:"us-west-2",maxAttempts:2};
const db=DynamoDBDocumentClient.from(new DynamoDBClient(opts));
const s3=new S3Client(opts);
const ses=new SESv2Client({...opts,maxAttempts:1});
const TableName=process.env.REGISTRY;
const sender=process.env.SENDER;
const get=async id=>(await db.send(new GetCommand({TableName,Key:{id},ConsistentRead:true}))).Item;
const wrap=bytes=>Buffer.from(bytes).toString("base64").match(/.{1,76}/g).join("\r\n");

export function fileOf(sol,png){
  const {story,hello,act}=sol.plan;
  return {format:"vessel.sol/1",name:sol.solName,portrait:"data:image/png;base64,"+Buffer.from(png).toString("base64"),story,hello,act};
}
export function message(to,profile){
  if(!sender||/[\r\n]/.test(sender+to))throw Error("Invalid mail header");
  const boundary="VESSEL-"+randomUUID();
  const text=[
    "Your Sol is ready to keep.",
    "",
    "Save the attached VESSEL.sol.json file somewhere private. It contains the portrait, name, story and first greeting of the Sol you chose.",
    "",
    "To meet again, open https://purposepath.media/vessel/#first-light and select Return to a Sol. Choose the saved file.",
    "",
    "Keep the original for future VESSEL setup. Device import is still in development.",
    "",
    "You requested this copy when joining the VESSEL waitlist. If that was a mistake, reply to PurposePath and we can remove your entry.",
    "",
    "PurposePath"
  ].join("\r\n");
  return {
    FromEmailAddress:sender,Destination:{ToAddresses:[to]},
    Content:{Raw:{Data:Buffer.from([
      "From: VESSEL by PurposePath <"+sender+">","To: "+to,"Reply-To: "+sender,
      "Subject: Your VESSEL character profile","MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="'+boundary+'"',"","--"+boundary,
      'Content-Type: text/plain; charset="utf-8"',"Content-Transfer-Encoding: base64","",wrap(text),"",
      "--"+boundary,'Content-Type: application/json; name="VESSEL.sol.json"',
      'Content-Disposition: attachment; filename="VESSEL.sol.json"',"Content-Transfer-Encoding: base64","",
      wrap(JSON.stringify(profile)),"--"+boundary+"--",""
    ].join("\r\n"))}}
  };
}
async function transition(id,from,to,receipt=""){
  return db.send(new UpdateCommand({TableName,Key:{id},ConditionExpression:"delivery=:from AND requestedEmail=:yes",
    UpdateExpression:"SET delivery=:to, deliveryUpdated=:time, sesReference=:receipt",
    ExpressionAttributeValues:{":from":from,":to":to,":time":new Date().toISOString(),":yes":true,":receipt":receipt}}));
}
export async function handler(){
  if(process.env.MAIL_ENABLED!=="yes")return {paused:true};
  const pending=await db.send(new QueryCommand({TableName,IndexName:"Delivery",
    KeyConditionExpression:"delivery=:q",ExpressionAttributeValues:{":q":"queued"},Limit:10}));
  if(!pending.Items?.length)return {queued:0};
  const account=await ses.send(new GetAccountCommand({}));
  if(!account.ProductionAccessEnabled||!account.SendingEnabled)return {paused:true};
  const identity=await ses.send(new GetEmailIdentityCommand({EmailIdentity:sender}));
  if(!identity.VerifiedForSendingStatus||!identity.FeedbackForwardingStatus)return {paused:true};
  let sent=0;
  for(const {id} of pending.Items){
    const sol=await get(id);
    if(!sol?.requestedEmail||sol.delivery!=="queued"||!sol.memberId||!sol.key?.startsWith("sol/"))continue;
    const member=await get(sol.memberId);
    if(!member?.email||member.kind!=="Waitlist"||member.unsubscribedAt)continue;
    const obj=await s3.send(new GetObjectCommand({Bucket:process.env.VAULT,Key:sol.key}));
    const packet=message(member.email,fileOf(sol,await obj.Body.transformToByteArray()));
    try{await transition(id,"queued","sending")}
    catch(err){if(err.name==="ConditionalCheckFailedException")continue;throw err}
    // Never resend a message if SES may already have accepted it.
    try{
      const result=await ses.send(new SendEmailCommand(packet));
      await transition(id,"sending","accepted",result.MessageId);
      sent++;
    }catch(e){
      const status=e.name==="TooManyRequestsException"?"queued":"review";
      await transition(id,"sending",status);
      if(status==="queued")break;
    }
  }
  return {sent};
}
