// Private CloudShell only. Use the original pilot directory for attempt markers.
// The first Fern render has already used one of the five test images.
import {writeFileSync,existsSync} from "node:fs";
import {service} from "./runtime/index.mjs";
import {artBrief,accepted} from "./runtime/engine.mjs";
const fixtures={
  Tempo:["Drumming before a show","My dad tapped twice for luck","Help me take the stage","I set the tempo","Amber stage lights","Red panda and two tiny chimes",/red panda/i,/chime|bell/i],
  Tide:["Keeping my family steady","Counting waves","Sit with me","I choose when we talk","A cove at blue hour","Otter pup with a wave clasp",/otter/i,/wave/i],
  North:["Leading a hike","Finding the way home","Pause and find my bearings","I make the final call","The aurora","A musk ox calf with a compass",/musk[ -]?ox/i,/compass/i],
  Ember:["Repairing books","My own unwritten story","Help me begin","Leave my journal closed","A lamp-lit library","A tiny violet dragon with a quill tail and a book clasp",/dragon/i,/book/i]
};
const key=process.argv[2];
if(!Object.hasOwn(fixtures,key)|| !existsSync("Fern.attempt")) throw Error("Use the original pilot directory and one remaining fixture.");
const [self,keep,help,bound,home,note,species,symbol]=fixtures[key];
const answers={self,keep,help,bound,home,note};
if(existsSync(key+".attempt"))throw Error("Already attempted");
const start=Date.now();
const plan=await service.design(answers);
if(!species.test(plan.species)||!symbol.test(plan.emblem))throw Error("Design mismatch. No image requested.");
console.log(key,plan.species,plan.emblem);
if(process.argv[3]==="--paint"){
  writeFileSync(key+".attempt",String(start),{flag:"wx"});
  const png=await service.paint(artBrief(plan));
  if(!png)throw Error("No accepted image bytes");
  writeFileSync(key+".png",Buffer.from(png,"base64"),{flag:"wx"});
  const report=await service.inspect(png,answers,plan);
  console.log(key,Date.now()-start,"ms",report,accepted(report)?"REQUIRES HUMAN REVIEW":"REJECTED");
}
