import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_lvboshe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdfushi"],
	},
};

export const skill = {
	//吕伯奢
	stdfushi: {
		audio: "olfushi",
		enable: ["chooseToUse"],
		viewAsFilter(player) {
			return player.hasCard("sha", "hs");
		},
		selectCard: [1, Infinity],
		filterCard(card, player) {
			return get.name(card) == "sha";
		},
		selectTarget: () => [1, ui.selected.cards.length],
		complexCard: true,
		viewAs: {
			name: "sha",
		},
		group: ["stdfushi_effect"],
		subSkill: {
			effect: {
				trigger: {
					global: ["useCardAfter"],
				},
				forced: true,
				filter(event, player) {
					return event.cards.length > 0 && get.distance(player, event.player) <= 1 && event.player.getHistory("useCard", evt => evt.card.name == "sha").indexOf(event) == 0;
				},
				async content(event, trigger, player) {
					await player.gain({
						cards: trigger.cards,
						animate: "gain2",
					});
				},
			},
		},
	},
};

export const translate = {
	std_lvboshe_prefix: "标",
	std_lvboshe: "标吕伯奢",
	stdfushi: "缚豕",
	stdfushi_info: "你与其距离1以内的角色每回合首次使用的【杀】 结算完成后，你获得之。你可以将任意张【杀】当成一张可以指定至多等量名目标的【杀】使用。",
};

export const rank = "bp";
