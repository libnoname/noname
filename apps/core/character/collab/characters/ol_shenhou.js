import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_shenhou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olshenhou"],
	},
};

export const skill = {
	olshenhou: {
		audio: true,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player !== player && event.card.name === "sha";
		},
		check(event, player) {
			return get.effect(player, event.card, event.player, player) <= 0;
		},
		async content(event, trigger, player) {
			const result = await player.judge(card => (get.color(card) === "red" ? 2 : -2)).forResult();
			if (result.bool) {
				trigger.getParent().excluded.add(player);
			}
		},
		ai: {
			effect: {
				target(card) {
					if (card.name === "sha") {
						return [1, 0.4];
					}
				},
			},
		},
	},
};

export const translate = {
	ol_shenhou: "申猴",
	olshenhou: "申猴",
	olshenhou_info: "当你成为【杀】的目标时，你可以进行判定，若结果为红色，则此【杀】对你无效。",
	"#olshenhou": "百般变化，真假难辨！",
	"#ol_shenhou:die": "这仙桃，无用了……",
};

export const characterTitle = {
	ol_shenhou: "十二生肖",
};

export const rank = "a";

export const rarity = "epic";
