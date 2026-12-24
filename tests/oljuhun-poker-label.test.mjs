import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
const lib = { skill: {global: []}, translate: {}, config: {cardtempname:"default"} };
const get = {info: x => typeof x === "string" ? lib.skill[x] : {}, translation: x => lib.translate[x] || x,
 skillInfoTranslation: x => lib.translate[x+"_info"] || "", attitude: (a,b) => a===b?1:a.friends?.includes(b)?1:-1,
 tag: (c,t) => t==="damage"&&["damage","sha"].includes(c.name), autoViewAs:c=>c,
 result:c=>({player:0,target:c.name==="tao"?1:-1,ignoreStatus:true})};
const game = {players:[],expandSkills: s=>s};
const ui = {}, _status = {event:{}};
class CacheContext { static requireCacheContext(){return {get,delegate:x=>x}} }
const evaluate = code => new Function("lib","game","get","ui","_status","CacheContext","document",code)(lib,game,get,ui,_status,CacheContext,document);
let document = {};
const read = p => fs.readFileSync("apps/core/"+p,"utf8");
function object(file,name){
 const lines=read(file).split("\n");
 const start=lines.findIndex(x=>x.startsWith("\t"+name+": {"));
 const end=lines.findIndex((x,i)=>i>start&&x==="\t},");
 assert.ok(start>=0&&end>start,name);
 return evaluate("return ({"+lines.slice(start,end+1).join("\n")+"})."+name);
}
function method(file,name,depth=1){
 const lines=read(file).split("\n"), pad="\t".repeat(depth);
 const start=lines.findIndex(x=>x.startsWith(pad+name+"("));
 const end=lines.findIndex((x,i)=>i>start&&(x===pad+"}"||x===pad+"},"));
 assert.ok(start>=0&&end>start,name);
 return evaluate("return ({"+lines.slice(start,end+1).join("\n")+"})."+name);
}
lib.skill.oljuhun=object("character/collab/skill.js","oljuhun");
get.position=c=>c.pos;
test("拘魂虚拟牌名有实际翻译",()=>{
 assert.match(read("character/collab/translate.js"),/\boljuhun_poker:\s*"扑克牌"/);
});
test("离开手牌后清除本体与扩展临时扑克名及复制节点，不清除别的牌名",async()=>{
 function makeNode(){
  const label={removed:false,remove(){this.removed=true}};
  const temp={textContent:"扑克牌",removed:false,remove(){this.removed=true}};
  const raw={textContent:"oljuhun_poker",removed:false,remove(){this.removed=true}};
  const other={textContent:"杀",removed:false,remove(){this.removed=true}};
  const node={cardid:"c",pos:"d",dataset:{pokerSource:"c"},_tempName:temp,classList:{contains:k=>k==="oljuhun",remove(){}},
    querySelectorAll:q=>q.includes(".oljuhun-label")?[label]:q.includes(".tempname")?[temp,raw,other]:[]};
  return {node,label,temp,raw,other};
 }
 const original=makeNode(),copy=makeNode();original.node.clone=copy.node;
 document.querySelectorAll=()=>[copy.node];
 game.players=[];game.dead=[];game.broadcastAll=(fn,...args)=>fn(...args);
 lib.translate.oljuhun_poker="扑克牌";
 await lib.skill.oljuhun.subSkill.rules.content({}, {cards:[original.node]}, {});
 for(const x of [original,copy]){assert.ok(x.label.removed);assert.ok(x.temp.removed);assert.ok(x.raw.removed);assert.equal(x.other.removed,false);assert.equal(x.node._tempName,undefined)}
});
