import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_chouniu: {
		sex: "male",
		group: "qun",
		hp: 1,
		maxHp: 5,
		skills: ["olchouniu"],
	},
};

export const skill = {
	olchouniu: {
		audio: true,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.isMinHp();
		},
		forced: true,
		async content(event, trigger, player) {
			await player.recover();
		},
	},
};

export const translate = {
	ol_chouniu: "丑牛",
	olchouniu: "丑牛",
	olchouniu_info: "锁定技，一名角色的结束阶段，若你的体力值为全场最低，则你回复1点体力。",
	"#olchouniu": "牛角之歌，自保足矣。",
	"#ol_chouniu:die": "请将我……埋于此地吧……",
};

export const characterTitle = {
	ol_chouniu: "十二生肖",
};

export const rank = "b";

export const rarity = "rare";
