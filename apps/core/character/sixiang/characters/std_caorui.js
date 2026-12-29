import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_caorui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdhuituo", "stdmingjian", "xingshuai"],
		isZhugong: true,
	},
};

export const skill = {
	//曹睿
	stdhuituo: {
		audio: "huituo",
		trigger: {
			player: "damageEnd",
		},
		async content(event, trigger, player) {
			const cards = game.cardsGotoOrdering(get.cards(2)).cards;
			await player.showCards(cards, get.translation(player) + "发动了【恢拓】");
			const next = player.chooseToMove("恢拓：是否交换任意张牌？");
			next.set("list", [
				["展示牌", cards, "sbhuanshi_tag"],
				["你的手牌", player.getCards("h")],
			]);
			next.set("filterMove", (from, to) => {
				return typeof to !== "number";
			});
			next.set("processAI", list => {
				let cards = [...list[0][1], ...list[1][1]],
					player = get.player();
				cards.sort((a, b) => player.getUseValue(a, null, true) - player.getUseValue(b, null, true));
				return [cards.slice(0, 2), cards.slice(2)];
			});
			const { bool, moved } = await next.forResult();
			if (bool) {
				const puts = player.getCards("h", i => moved[0].includes(i)),
					gains = cards.filter(i => moved[1].includes(i));
				if (puts.length && gains.length) {
					player.$throw(puts, 1000);
					await player.lose(puts, ui.special);
					await player.gain(gains, "gain2");
				}
				const cardx = moved[0].slice();
				if (cardx.length) {
					await game.cardsGotoOrdering(cardx);
					await game.cardsGotoPile(cardx.slice().reverse(), "insert");
					game.updateRoundNumber();
				}
			}
		},
	},
	stdmingjian: {
		audio: "mingjian",
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		filterTarget: lib.filter.notMe,
		check(card) {
			return 7 - get.value(card);
		},
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards,
				target = event.target;
			await player.showCards(cards, get.translation(player) + "发动了【明鉴】");
			await player.give(cards, target, true);
			await target
				.chooseToUse(
					function (card, player, event) {
						if (!get.event().cardx?.includes(card)) {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					"明鉴：是否使用" + get.translation(cards) + "？"
				)
				.set("cardx", cards);
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					return target.getUseValue(ui.selected.cards[0]) + 1;
				},
			},
		},
	},
};

export const translate = {
	std_caorui: "标曹叡",
	std_caorui_prefix: "标",
	stdhuituo: "恢拓",
	stdhuituo_info: "当你受到伤害后，你可以展示牌堆顶的两张牌，然后替换任意张牌。",
	stdmingjian: "明鉴",
	stdmingjian_info: "出牌阶段限一次，你可以将一张牌展示并交给一名其他角色，然后其可以使用此牌。",
};

export const characterTitle = {
	std_caorui: "明鉴朝纲",
};

export const rank = "am";

export const rarity = "legend";
