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
lib.skill.xy_dishou=object("character/offline/skill/offline_xy.js","xy_dishou");
get.effect=method("noname/get/index.js","effect");
get.effect_use=method("noname/get/index.js","effect_use");
test("砥守不把友军伤害当收益，不影响非伤害牌，敌方代价作用于伤害来源",()=>{
 const p={hp:4,hand:[{id:1},{id:2}],getHp(){return this.hp},getCards(){return this.hand},countCards(){return this.hand.length},getSkills:()=>[],hasSkillTag:()=>false,friends:[]};
 const t={hp:3, countCards:()=>2,getSkills:()=>["xy_dishou"],hasSkillTag:()=>false,friends:[]};
 const cb=lib.skill.xy_dishou.ai.effect.target;
 const damage={name:"damage"},sha={name:"sha",cards:[p.hand[0]]};
 p.friends=[t];t.friends=[p];
 assert.ok(get.effect(t,damage,p,p)<0);assert.ok(get.effect_use(t,sha,p,p)<0);
 assert.equal(cb({name:"tao",cards:[p.hand[0]]},p,t),undefined);
 assert.equal(cb(damage,p,t),undefined);
 p.friends=[];t.friends=[];
 const cost=cb(sha,p,t);assert.equal(cost[0],1);assert.equal(cost[1],0);assert.equal(cost[2],1);assert.ok(cost[3]<0);
 p.hp=1;assert.equal(cb(sha,p,t),undefined); // one remaining hand card after playing sha
 p.hp=2;assert.equal(cb(damage,p,t),undefined); // hand equals HP
 p.hasSkillTag=x=>x==="jueqing";assert.equal(cb(sha,p,t),undefined);
});
