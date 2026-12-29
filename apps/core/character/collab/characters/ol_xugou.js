import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xugou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olxugou"],
	},
};

export const skill = {
	olxugou: {
		mod: {
			targetInRange(card, player, target) {
				if (card.name === "sha" && ["unsure", "red"].includes(get.color(card))) {
					return true;
				}
			},
		},
		audio: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card.name === "sha" && get.color(event.card) === "red";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.baseDamage++;
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (card.name === "sha" && get.color(card) === "red") {
						if (get.attitude(player, target) > 0) {
							return [1, -0.5];
						}
						return [1, 0.8];
					}
				},
			},
		},
		group: "olxugou_buff",
		subSkill: {
			buff: {
				audio: "olxugou",
				trigger: { target: "shaBefore" },
				filter(event, player) {
					return get.color(event.card) == "red";
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (card.name === "sha" && get.color(card) === "red") {
								return "zerotarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	ol_xugou: "戌狗",
	olxugou: "戌狗",
	olxugou_info: "锁定技。①红色【杀】对你无效。②你使用红色【杀】无距离限制且造成的伤害+1。",
	"#olxugou": "驱邪吠恶，遇凶斩杀！",
	"#ol_xugou:die": "不能守护家园了……",
};

export const characterTitle = {
	ol_xugou: "十二生肖",
};

export const rank = "bp";

export const rarity = "epic";
