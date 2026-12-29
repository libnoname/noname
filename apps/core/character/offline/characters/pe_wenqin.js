import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_wenqin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["gzjinfa"],
	},
};

export const skill = {
	//文钦
	gzjinfa: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasDiscardableCards(player, "he") && game.hasPlayer(current => current !== player && current.hasCards("he"));
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("he");
		},
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.hasCards("he")) return;
			const result = await target
				.chooseToGive({
					prompt: `交给${get.translation(player)}一张装备牌，或令其获得你的一张牌`,
					filterCard(card) {
						return get.type(card) === "equip";
					},
					target: player,
					position: "he",
					ai(card) {
						if (get.event().goon && get.suit(card) === "spade") {
							return 8 - get.value(card);
						}
						return 5 - get.value(card);
					},
				})
				.set("goon", target.canUse("sha", player, false) && get.effect(player, { name: "sha" }, target, target) > 0)
				.forResult();
			if (!result.bool || !result.cards?.length) {
				await player.gainPlayerCard({
					target,
					position: "he",
					forced: true,
				});
				return;
			}
			if (result.bool && result.cards?.length && target.isIn() && player.isIn() && get.suit(result.cards[0], target) === "spade" && target.canUse("sha", player, false)) {
				await target.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [player],
					addCount: false,
				});
			}
		},
		ai: {
			order: 6,
			result: {
				player(player, target) {
					if (target.countCards("e", card => get.suit(card) === "spade" && get.value(card) < 8) && target.canUse("sha", player, false)) {
						return get.effect(player, { name: "sha" }, target, player);
					}
					return 0;
				},
				target(player, target) {
					const es = target.getCards("e").sort((a, b) => get.value(b, target) - get.value(a, target));
					if (es.length) {
						return -Math.min(2, get.value(es[0]));
					}
					return -2;
				},
			},
		},
	},
};

export const translate = {
	pe_wenqin: "战役篇文钦",
	pe_wenqin_prefix: "战役篇",
	gzjinfa: "矜伐",
	gzjinfa_info: "出牌阶段限一次。你可以弃置一张牌，令一名其他角色选择一项：1.令你获得其一张牌；2.交给你一张装备牌，若此牌花色为♠，其视为对你使用一张【杀】。",
	"#gzjinfa1": "居功者，当自矜，为将者，当善伐。",
	"#gzjinfa2": "此战伐敌所获，皆我之功！",
	"#pe_wenqin:die": "公休，汝这是何意，呃……",
};

export const characterTitle = {
	pe_wenqin: "勇而无算",
};

export const rank = "b";

export const rarity = "rare";
