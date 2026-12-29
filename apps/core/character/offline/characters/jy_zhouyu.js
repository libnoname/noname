import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["jysashuang", "jyhuoce"],
	},
};

export const skill = {
	// 周瑜
	jysashuang: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return get.discarded().someInD("d");
		},
		async cost(event, trigger, player) {
			const cards = get.discarded().filterInD("d");
			const result = await player
				.chooseButton([`飒爽：获得其中每种颜色的牌的各一张`, cards], cards.map(card => get.color(card)).toUniqued().length)
				.set("filterButton", button => {
					const { link } = button;
					return !ui.selected.buttons.reduce((list, card) => list.add(get.color(card.link)), []).includes(get.color(link));
				})
				.set("ai", button => get.value(button.link))
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			await player.gain(event.cost_data, "gain2");
		},
	},
	jyhuoce: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(card => lib.filter.cardDiscardable(card, player, "jyhuoce"), "he") && game.hasPlayer(current => get.info("jyhuoce").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const list = [player, target].sortBySeat();
			if (list.some(current => !current.hasCard(card => lib.filter.cardDiscardable(card, current, "jyhuoce"), "he"))) {
				return;
			}
			const result = await player
				.chooseCardOL(list, "he", true, "火策：选择弃置一张牌", (card, player) => lib.filter.cardDiscardable(card, player, "jyhuoce"))
				.set("ai", get.unuseful)
				.forResult();
			if (!result) {
				return;
			}
			const lose_list = [];
			const cards = [];
			for (const [index, currentResult] of result.entries()) {
				const current = list[index];
				const card = currentResult.cards[0];
				lose_list.push([current, currentResult.cards]);
				cards.push(card);
			}
			if (lose_list.length) {
				await game
					.loseAsync({
						lose_list,
					})
					.setContent("discardMultiple");
			}
			if (cards.map(card => get.color(card)).toUniqued().length === 1) {
				const result = await player
					.chooseTarget(true, `选择一名角色对其造成1点火焰伤害`)
					.set("ai", target => {
						const player = get.player();
						return get.damageEffect(target, player, player, "fire");
					})
					.forResult();
				if (result?.bool && result?.targets?.length) {
					await result.targets[0].damage("fire", player);
				}
			}
		},
		ai: {
			threaten: 1.2,
			order: 9.1,
			result: {
				target(player, target) {
					if (target.hasCard(card => lib.filter.cardDiscardable(card, player, "jyhuoce"), "he")) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	jy_zhouyu: "荆扬周瑜",
	jy_zhouyu_prefix: "荆扬",
	jysashuang: "飒爽",
	jysashuang_info: "结束阶段，你可以获得本回合进入弃牌堆的每种颜色的牌各一张。",
	jyhuoce: "火策",
	jyhuoce_info: "出牌阶段限一次，你可以与一名其他角色同时弃置一张手牌，若这些牌颜色相同，你对一名角色造成1点火焰伤害。",
};

export const characterTitle = {
	jy_zhouyu: "兔年清明",
};

export const rank = "c";

export const rarity = "rare";
