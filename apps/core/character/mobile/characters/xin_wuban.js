import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinjintao"],
		clans: ["陈留吴氏"],
		img: "image/character/wuban.jpg",
		dieAudios: ["wuban"],
	},
};

export const skill = {
	//吴班
	xinjintao: {
		audio: "jintao",
		inherit: "jintao",
		async content(event, trigger, player) {
			var evt = trigger.getParent("phaseUse");
			var index = player
				.getHistory("useCard", function (evtx) {
					return evtx.card.name == "sha" && evtx.getParent("phaseUse") == evt;
				})
				.indexOf(trigger);
			if (index == 0) {
				game.log(trigger.card, "不可被响应");
				trigger.directHit.addArray(game.players);
			} else {
				game.log(trigger.card, "伤害+1");
				if (typeof trigger.baseDamage != "number") {
					trigger.baseDamage = 1;
				}
				trigger.baseDamage++;
			}
		},
	},
};

export const translate = {
	xin_wuban: "吴班",
	xinjintao: "进讨",
	xinjintao_info: "锁定技，你使用【杀】无距离限制且次数上限+1。你于出牌阶段内使用的第一张【杀】不可被响应，第二张【杀】伤害+1。",
};

export const characterTitle = {
	xin_wuban: "碧血的英豪",
};

export const rank = "b";

export const rarity = "legend";
