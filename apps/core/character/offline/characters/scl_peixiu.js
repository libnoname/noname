import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_peixiu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xingtu", "scls_juezhi"],
		dieAudios: ["peixiu"],
		groupBorder: "jin",
	},
};

export const skill = {
	scls_juezhi: {
		audio: "juezhi",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		selectCard: [2, Infinity],
		check(card) {
			if (ui.selected.cards.length > 1) {
				return 0;
			}
			const player = get.event().player;
			if (player.hasSkill("xingtu") && player.storage.xingtu) {
				const number = get.number(card);
				return player.getHp() - player.getUseValue(card, null, number % (player.storage.xingtu_mark || 13) !== 0);
			}
			return 5 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const cards = get.cards(event.cards.length, true);
			await player.showCards(cards, `${get.translation(player)}发动了【爵制】`);
			const result = await player
				.chooseCardButton({
					prompt: "爵制：选择要获得的牌",
					cards,
					forced: true,
					ai(button) {
						const player = get.player();
						const number = get.number(button.link);
						return player.getUseValue(button.link, null, number % (player.storage.xingtu_mark || 13) !== 0);
					},
				})
				.forResult();
			if (result?.links?.length) {
				await player.gain({
					cards: result.links,
					animate: "gain2",
				});
			}
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	scl_peixiu: "SCL裴秀",
	scl_peixiu_prefix: "SCL",
	scls_juezhi: "爵制",
	scls_juezhi_info: "出牌阶段，你可以弃置至少两张牌，然后展示牌堆顶等量的牌并获得其中一张。",
};

export const characterTitle = {
	scl_peixiu: "登高勘形",
};

export const rank = "am";

export const rarity = "rare";
