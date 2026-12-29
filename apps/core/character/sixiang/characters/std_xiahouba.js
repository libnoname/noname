import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["stdbaobian"],
		names: "夏侯|霸",
	},
};

export const skill = {
	//夏侯霸
	stdbaobian: {
		audio: "rebaobian",
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countCards("h");
				})
				.set("ai", target => {
					const player = get.player();
					if (player.hp < 2) {
						return 0;
					}
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.loseHp();
			const target = event.targets[0],
				card = { name: "sha", isCard: true };
			const { cards } = await target.chooseToDiscard("h", true).forResult();
			if (get.type(cards[0]) == "basic" && player.canUse(card, target, false)) {
				await player.useCard(card, target, false);
			}
		},
	},
};

export const translate = {
	std_xiahouba: "标夏侯霸",
	std_xiahouba_prefix: "标",
	stdbaobian: "豹变",
	stdbaobian_info: "出牌阶段开始时，你可以失去1点体力并令一名角色弃置一张手牌；若此牌为基本牌，你视为对其使用一张【杀】。",
};

export const characterTitle = {
	std_xiahouba: "挽弓射敌",
};

export const rank = "bm";

export const rarity = "rare";
