import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chendong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcduanxie", "fenming"],
		names: "陈|武-董|袭",
	},
};

export const skill = {
	//陈武董袭
	dcduanxie: {
		audio: "duanxie",
		inherit: "duanxie",
		selectTarget: 1,
	},
};

export const translate = {
	chendong: "陈武董袭",
	dcduanxie: "断绁",
	dcduanxie_info: "出牌阶段限一次，你可以令一名其他角色横置，然后你横置。",
	"#chendong:die": "杀身卫主，死而无憾！",
	"#duanxie1": "区区绳索就想挡住吾等去路？！",
	"#duanxie2": "以身索敌，何惧同伤！",
	"#fenming1": "东吴男儿，岂是贪生怕死之辈？",
	"#fenming2": "不惜性命，也要保主公周全！",
};

export const characterTitle = {
	chendong: "壮怀激烈",
};

export const rank = "bp";

export const rarity = "legend";
