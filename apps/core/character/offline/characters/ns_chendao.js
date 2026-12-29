import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_chendao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["nsjianglie"],
	},
};

export const skill = {
	nsjianglie: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha" && event.target.hasCards("h");
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			await target.showHandcards();
			const cards = target.getCards("h");
			const colors = [...new Set(cards.map(card => get.color(card)))];
			let color;
			if (colors.length === 1) {
				color = colors[0];
			} else {
				colors.sort();
				const result = await target
					.chooseControl({
						controls: colors,
						prompt: "选择弃置一种颜色的所有手牌",
						ai: (event, player) => (get.value(player.getCards("h", { color: "red" })) >= get.value(player.getCards("h", { color: "black" })) ? "black" : "red"),
					})
					.forResult();
				color = result.control;
			}
			await target.discard({ cards: target.getCards("h", { color }) });
		},
	},
};

export const translate = {
	ns_chendao: "用间陈到",
	ns_chendao_prefix: "用间",
	nsjianglie: "将烈",
	nsjianglie_info: "当你使用【杀】指定目标后，你可以令其展示所有手牌，然后弃置其中一种颜色的牌。",
};

export const characterTitle = {
	ns_chendao: "白毦出征",
};

export const rank = "b";

export const rarity = "rare";
