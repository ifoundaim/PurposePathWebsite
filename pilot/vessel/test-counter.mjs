// Test the real conditions with fresh probe keys. Never touch the visitor tally.
import {randomUUID} from "node:crypto";
import {DynamoDBClient,TransactWriteItemsCommand,PutItemCommand,GetItemCommand,DeleteItemCommand} from "@aws-sdk/client-dynamodb";
import {reservation,LIMIT} from "./runtime/engine.mjs";
import assert from "node:assert/strict";
const db=new DynamoDBClient({region:"us-west-2",maxAttempts:1});
const TableName="vessel-first-light-20261221-attempts";
const base="probe-"+randomUUID();
const key=id=>({id:{S:base+id}});
const write=async id=>{
 const op=reservation(TableName,base+id);
 op.TransactItems[1].Update.Key=key("-test");
 try{await db.send(new TransactWriteItemsCommand(op));return true}
 catch(e){if(e.name==="TransactionCanceledException"&&e.CancellationReasons?.some(c=>c.Code==="ConditionalCheckFailed"))return false;throw e}
};
try{
 await db.send(new PutItemCommand({TableName,Item:{...key("-test"),attempts:{N:String(LIMIT-2)}},ConditionExpression:"attribute_not_exists(id)"}));
 assert(await write("a"));assert(!await write("a"));assert(await write("b"));assert(!await write("c"));
 const read=await db.send(new GetItemCommand({TableName,Key:key("-test"),ConsistentRead:true}));
 assert.equal(read.Item.attempts.N,String(LIMIT));
 console.log("Real DynamoDB rejected duplicate, accepted 1000 and rejected 1001");
}finally{
 for(const id of ["-test","a","b","c"])await db.send(new DeleteItemCommand({TableName,Key:key(id)}));
}
