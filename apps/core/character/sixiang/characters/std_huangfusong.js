import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdtaoluan"],
		names: "皇甫|嵩",
	},
};

export const skill = {
	//标皇甫嵩
	stdtaoluan: {
		audio: "sptaoluan",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("he") && event.player != player;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseCard(get.prompt2(event.skill, trigger.player), "he")
				.set("ai", card => {
					const target = get.event().getTrigger().player,
						att = get.attitude(get.player(), target),
						shan = target.countCards("h", "shan");
					if (att < 0 && shan.length) {
						return (card.name == "shan" ? 8 : 6) - get.value(card);
					}
					return 0;
				})
				.forResult();
			if (result?.cards?.length) {
				event.result = {
					bool: true,
					cost_data: result.cards,
					targets: [trigger.player],
				};
			}
		},
		async content(event, trigger, player) {
			const cards = event.cost_data,
				target = trigger.player;
			await player.give(cards, target);
			await target.showHandcards();
			await target.modedDiscard(target.getCards("h", card => get.name(card, target) == "shan"));
		},
	},
};

export const translate = {
	std_huangfusong: "标皇甫嵩",
	std_huangfusong_prefix: "标",
	stdtaoluan: "讨乱",
	stdtaoluan_info: "其他角色的结束阶段，你可以交给其一张牌，其展示所有手牌，然后弃置所有【闪】。",
};

export const characterTitle = {
	std_huangfusong: "稳镇风云",
};

export const rank = "bm";

export const rarity = "rare";
