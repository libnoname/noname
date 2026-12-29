import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tianfeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sijian", "gzsuishi"],
	},
};

export const skill = {
	//战役篇田丰
	gzsuishi: {
		audio: "suishi",
		preHidden: ["gzsuishi2"],
		trigger: { global: "dying" },
		forced: true,
		logAudio: () => 1,
		filter(event, player) {
			return event.player !== player && event.parent.name === "damage" && event.parent.source && event.parent.source.group === player.group;
		},
		async content(event, trigger, player) {
			player.draw();
		},
		ai: {
			halfneg: true,
		},
		group: "gzsuishi2",
	},
	gzsuishi2: {
		audio: "suishi",
		trigger: { global: "dieAfter" },
		forced: true,
		sourceSkill: "gzsuishi",
		logAudio: () => 2,
		filter(event, player) {
			return event.player.group === player.group;
		},
		async content(event, trigger, player) {
			player.loseHp();
		},
	},
};

export const translate = {
	gzsuishi: "随势",
	gzsuishi2: "随势",
	gzsuishi_info: "锁定技，其他角色进入濒死状态时，若伤害来源与你势力相同，你摸一张牌；其他角色死亡时，若其与你势力相同，你失去1点体力。",
	tianfeng: "战役篇田丰",
	tianfeng_prefix: "战役篇",
	"#tianfeng:die": "不纳吾言而反诛吾心，奈何奈何！！",
	"#sijian1": "且听我最后一言！",
	"#sijian2": "忠言逆耳啊！！",
	"#suishi1": "一荣俱荣！",
};

export const characterTitle = {
	tianfeng: "河北瑰杰",
};

export const rank = "c";

export const rarity = "junk";
