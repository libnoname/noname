import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_dm_zhouyu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twjuyan", "twlihuo", "yingjian", "yiran"],
	},
};

export const skill = {
	// 魔周瑜
	yiran: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		forced: true,
		filter(event, player) {
			return event.hasNature("fire");
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "fireDamage") && current < 0) {
						return 2;
					}
				},
			},
		},
	},
};

export const translate = {
	tw_dm_zhouyu: "TW魔周瑜",
	tw_dm_zhouyu_prefix: "TW|魔",
	yiran: "易燃",
	yiran_info: "锁定技，你受到的火焰伤害+1。",
};

export const characterTitle = {
	tw_dm_zhouyu: "魔气纵横",
};

export const rank = "b";

export const rarity = "epic";
