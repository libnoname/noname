import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
const file="apps/core/character/offline/skill/offline_longxuexuanhuang.js";
const block=fs.readFileSync(file,"utf8").match(/\n\tlxqianlong: \{[\s\S]*?\n\t},/)[0];
const preset=fs.readFileSync("apps/core/noname/ui/create/index.js","utf8").match(/\n\t\tskill: \(item, type, position, noclick, node\) => \{[\s\S]*?\n\t\t},/)[0];
const lib={translate:{},skill:{}};
const pool=Array.from({length:8},(_,i)=>"cao"+i);
const characterData=Object.fromEntries(pool.map((id,i)=>[id,Object.assign(["male","wei"],{skills:["skill"+i+"a","skill"+i+"b"]})]));
const get={characterSurname:()=>[["曹"]],character:(id,n)=>n===1?characterData[id]?.[1]:characterData[id],translation:id=>id,info:()=>({}),groupnature:()=> "wei"};
const game={hasPlayer:()=>false,countPlayer2:()=>{}};
const _status={characterlist:pool,skillOwner:{}};
Object.defineProperty(Array.prototype,"randomGets",{configurable:true,value:function(n){return this.slice(0,n)}});
Object.defineProperty(Array.prototype,"removeArray",{configurable:true,value:function(xs){for(const x of xs){const i=this.indexOf(x);if(i>=0)this.splice(i,1)}return this}});
const ui={create:{buttonPresets:{vcard:()=>({node:{name:{},background:{}},setBackground(id,type){this.image=[id,type]}})}}};
const skill=new Function("game","get","lib","_status","ui","return ({"+block+"}).lxqianlong")(game,get,lib,_status,ui);
const nativeSkillButton=new Function("game","get","lib","_status","ui","return ({"+preset+"}).skill")(game,get,lib,_status,ui);
function player(){
 return {hasZhuSkill:()=>true,
 chooseButton(o){this.options=o;return {forResult:async()=>({bool:true,links:o.createDialog[1][0].slice(0,o.selectButton).map(row=>row[0])})}},
 markAuto(id,skills){this.mark=[id,skills]},
 async addAdditionalSkills(id,skills,keep){this.gained=[id,skills,keep]},
 popup(text){this.message=text}
 };
}
test("潜龙一次显示带真实来源角色立绘的技能卡，仍一次选择五个技能",async()=>{
 const p=player();
 await skill.content({name:"lxqianlong"},{},p);
 assert.equal(p.options.selectButton,5);assert.equal(p.options.forced,true);
 const [rows,type]=p.options.createDialog[1];assert.equal(type,"skill");assert.equal(rows.length,10);
 assert.deepEqual(rows[0],["skill0a","cao0"]);assert.deepEqual(rows[9],["skill4b","cao4"]);
 for(const row of rows){const button=nativeSkillButton(row,"skill");assert.equal(button.link,row[0]);assert.deepEqual(button.image,[row[1],"character"]);assert.equal(button.owner,row[1]);}
 assert.deepEqual(p.gained,["lxqianlong",rows.slice(0,5).map(row=>row[0]),true]);
 assert.deepEqual(p.mark,["lxqianlong",rows.slice(0,5).map(row=>row[0])]);
});
test("魏同八张武将牌时仍选五个技能，候选不足时直接获得全部",async()=>{
 game.hasPlayer=()=>true;
 const p=player();await skill.content({name:"lxqianlong"},{},p);
 assert.equal(p.options.selectButton,5);assert.equal(p.options.createDialog[1][0].length,16);
 _status.characterlist=["cao0","cao1"];
 const small=player();await skill.content({name:"lxqianlong"},{},small);
 assert.equal(small.options,undefined);
 assert.deepEqual(small.gained,["lxqianlong",["skill0a","skill0b","skill1a","skill1b"],true]);
});
