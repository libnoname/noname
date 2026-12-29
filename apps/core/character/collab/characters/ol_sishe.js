import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sishe: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olsishe"],
	},
};

export const skill = {
	olsishe: {
		audio: true,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn();
		},
		check(event, player) {
			return get.damageEffect(event.source, player, player) > 0;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			await trigger.source.damage(trigger.num);
		},
		ai: {
			threaten: 0.6,
			maixie: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1.5];
					}
					if (target.hasFriend() && get.tag(card, "damage")) {
						return [1, 0, 0, -0.7];
					}
				},
			},
		},
	},
};

export const translate = {
	ol_sishe: "巳蛇",
	olsishe: "巳蛇",
	olsishe_info: "当你受到伤害后，你可以对伤害来源造成等量伤害。",
	"#olsishe": "伤我者，一一奉还。",
	"#ol_sishe:die": "我的毒液，失效了……",
};

export const characterTitle = {
	ol_sishe: "十二生肖",
};

export const rank = "a";

export const rarity = "legend";
