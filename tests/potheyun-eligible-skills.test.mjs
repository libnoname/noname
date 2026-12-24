import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
const lib={skill:{},translate:{}};
const get={info:id=>lib.skill[id],translation:id=>lib.translate[id]||id,skillInfoTranslation:(id,owner)=>lib.translate[id+"_info"]||owner?.dynamic?.[id]||"",plainText:x=>x.replace(/<[^>]+>/g,""),skillRank:()=>1};
const game={players:[],hasPlayer(fn){return this.players.some(fn)},filterPlayer(fn){return this.players.filter(fn)}};
function skill(file,id){
 const lines=fs.readFileSync("apps/core/character/"+file,"utf8").split("\n");
 const start=lines.findIndex(x=>x.startsWith("\t"+id+": {"));const end=lines.findIndex((x,i)=>i>start&&x==="\t},");
 return new Function("get","game","lib","return ({"+lines.slice(start,end+1).join("\n")+"})."+id)(get,game,lib);
}
lib.skill.potheyun=skill("bingshi/skill.js","potheyun");
lib.skill.potyinhui=skill("bingshi/skill.js","potyinhui");
lib.skill.dcsbyinmou=skill("xianding/skill.js","dcsbyinmou");
lib.skill.dcsbyinmou_effect=lib.skill.dcsbyinmou.subSkill.effect;
for(const [id,name,desc,info] of [
 ["potheyun","合韵","合韵描述",lib.skill.potheyun],["potyinhui","音洄","音洄描述",lib.skill.potyinhui],["dcsbyinmou","寅谋","寅谋描述",lib.skill.dcsbyinmou],["dcsbyinmou_effect","寅谋",null,lib.skill.dcsbyinmou_effect],["other_sub","同名技能",null,{sub:true}],["charlotte","结算载体","不应取得",{charlotte:true}],["real_sub","明确派生","独立技能描述",{sub:true}],["dynamic","动态技能",null,{}],["blank","空白说明","   ",{}],["invisible","invisible","不能对外展示",{}],["feiyang","飞扬","斗地主技能",{charlotte:true}],["jsrgfeiyang","飞扬","斗地主技能",{charlotte:true}]
]){lib.skill[id]=info;lib.translate[id]=name;if(desc!==null)lib.translate[id+"_info"]=desc;}
const make=(ids,dynamic={})=>({dynamic,getSkills:()=>ids.slice(),hasSkill:id=>ids.includes(id),chooseButton(o){this.options=o;return {forResult:async()=>({bool:false})}},removeSkills:async()=>{},draw:async()=>{}});
Object.defineProperty(Array.prototype,"containsSome",{configurable:true,value:function(...items){return items.some(i=>this.includes(i))}});
test("没有独立描述的内部结算技能不构成共享技，显式合法派生技能与斗地主例外不受影响",async()=>{
 const p=make(["potheyun","dcsbyinmou","dcsbyinmou_effect","other_sub","charlotte","real_sub","dynamic","blank","invisible","feiyang"],{dynamic:"动态描述"});
 const invalid=make(["dcsbyinmou_effect","other_sub","charlotte","blank","invisible"]);
 assert.equal(lib.skill.potheyun.filterTarget(null,p,invalid),false);
 const target=make(["dcsbyinmou"]);
 assert.equal(lib.skill.potheyun.filterTarget(null,p,target),true);
 await lib.skill.potheyun.content({target},null,p);
 const options=p.options.createDialog[1][0];
 assert.deepEqual(options.map(x=>x[0]),["potheyun","dcsbyinmou","real_sub","dynamic","feiyang"]);
 assert.ok(options.every(x=>!x[1].includes("undefined")));
 assert.ok(options.find(x=>x[0]==="dynamic")[1].includes("动态描述"));
});
test("音洄触发与选择共用候选筛选，任意未翻译内部结算技能不能获取",()=>{
 const p=make(["potyinhui"]);
 game.players=[p,make(["other_sub","dcsbyinmou_effect"])];
 assert.equal(lib.skill.potyinhui.filter({},p),false);
 game.players.push(make(["real_sub"]));
 assert.equal(lib.skill.potyinhui.filter({},p),true);
});
