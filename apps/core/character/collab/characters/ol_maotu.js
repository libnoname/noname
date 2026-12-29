import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_maotu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olmaotu"],
	},
};

export const skill = {
	olmaotu: {
		audio: true,
		trigger: { global: "dyingAfter" },
		filter(event, player) {
			return !player.hasSkill("olmaotu_effect", null, false, false);
		},
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("olmaotu_effect", { player: "phaseBegin" });
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					targetEnabled(card, player, target) {
						if (player !== target && player.getHp() >= target.getHp()) {
							return false;
						}
					},
				},
				mark: true,
				intro: { content: "不能成为体力值大于等于你的其他角色使用牌的目标" },
			},
		},
	},
};

export const translate = {
	ol_maotu: "卯兔",
	olmaotu: "卯兔",
	olmaotu_info: "锁定技，一名角色的濒死状态结算完毕后，你不能成为体力值大于等于你的其他角色使用牌的目标直到下个回合开始。",
	"#olmaotu": "想抓到我？不可能！",
	"#ol_maotu:die": "这灾祸，是躲不过了……",
};

export const characterTitle = {
	ol_maotu: "十二生肖",
};

export const rank = "b";

export const rarity = "epic";
