import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2066_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["pszhiji", "psjiefeng", "kongcheng"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//官盗S武将传诸葛亮
	pszhiji: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return !ui.selected.targets.length || target.group !== ui.selected.targets[0].group;
		},
		selectTarget: 2,
		complexTarget: true,
		multitarget: true,
		multiline: true,
		filterCard: true,
		selectCard: 2,
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			if (targets[0].canUse("sha", targets[1], false)) {
				await targets[0].useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [targets[1]],
					addCount: false,
					noai: true,
				});
			}
			if (targets[1].canUse("sha", targets[0], false)) {
				await targets[1].useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [targets[0]],
					addCount: false,
					noai: true,
				});
			}
		},
		ai: {
			order: 2.5,
			result: {
				player: 1,
				target(player, target) {
					if (!ui.selected.targets.length) {
						return -1;
					}
					const targetx = ui.selected.targets[0];
					if (get.effect(targetx, { name: "sha" }, target, player) + get.effect(target, { name: "sha" }, targetx, player) < 0) {
						return 0;
					}
					return -1;
				},
			},
		},
	},
	psjiefeng: {
		enable: "phaseUse",
		filterCard: true,
		selectCard: 2,
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const orderingEvent = game.cardsGotoOrdering(get.cards(5));
			const { cards } = orderingEvent;
			event.cards = cards;
			await orderingEvent;
			await player.showCards(cards, `${get.translation(player)}发动了【借风】`);
			if (cards.filter(card => get.color(card) === "red").length < 2) {
				return;
			}
			await player.chooseUseTarget({
				card: get.autoViewAs({ name: "wanjian", isCard: true }),
				forced: true,
			});
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (player.getUseValue({ name: "wanjian" }) < 0) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	ps2066_zhugeliang: "武将传诸葛亮",
	ps2066_zhugeliang_prefix: "武将传",
	pszhiji: "智激",
	pszhiji_info: "出牌阶段限一次。你可以弃置两张手牌并选择两名势力不同的角色，视为这两名角色依次视为对对方使用一张【杀】。",
	psjiefeng: "借风",
	psjiefeng_info: "出牌阶段，你可以弃置两张手牌，然后亮出牌堆顶五张牌。若其中有至少两张红色牌，你视为使用一张【万箭齐发】。",
};

export const characterTitle = {
	ps2066_zhugeliang: "谋定天下",
};

export const rank = "b";

export const rarity = "rare";
