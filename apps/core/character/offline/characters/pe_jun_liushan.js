import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		isZhugong: true,
		skills: ["jun_fuxiang", "jun_leling", "ruoyu"],
		tempname: ["re_liushan"],
		dieAudios: ["re_liushan"],
	},
};

export const skill = {
	//君刘禅
	jun_fuxiang: {
		audio: "refangquan",
		trigger: {
			player: "phaseUseBefore",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					if (target.hasJudge("lebu") || get.attitude(player, target) <= 4) {
						return 0;
					}
					return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1) > 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			trigger.cancel();
			player
				.when("phaseDiscardAfter")
				.filter(evt => evt.getParent() === trigger.getParent())
				.step(async (event, trigger, player) => {
					const cards = [];
					game.getGlobalHistory("cardMove", evt => {
						if (evt.getParent("phaseDiscard") !== trigger) {
							return false;
						}
						if (evt.name === "lose" && (evt.type !== "discard" || evt.position !== ui.discardPile)) {
							return false;
						}
						cards.addArray(evt.cards.filterInD("d"));
					});
					if (cards.length) {
						player.logSkill("jun_fuxiang", [target]);
						await target.gain(cards, "gain2");
					}
				});
			target.insertPhase();
		},
	},
	jun_leling: {
		audio: "xiangle_re_liushan",
		trigger: {
			target: "useCardToTarget",
		},
		forced: true,
		preHidden: true,
		logTarget: "player",
		filter(event, player) {
			return event.card.name === "sha" || get.type(event.card) === "delay";
		},
		async content(event, trigger, player) {
			const eff = get.effect(player, trigger.card, trigger.player, trigger.player);
			const type = get.type2(trigger.card);
			const result =
				trigger.player === player
					? {
							bool: false,
						}
					: await trigger.player
							.chooseToGive(player, `乐陵：交给${get.translation(player)}一张${get.translation(type)}手牌，否则此牌对其无效`, card => get.type2(card) === get.event().cardType)
							.set("ai", card => {
								if (get.event().eff > 0) {
									return 10 - get.value(card);
								}
								return 0;
							})
							.set("cardType", type)
							.set("eff", eff)
							.forResult();
			if (!result?.bool) {
				trigger.getParent().excluded.add(player);
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if ((card.name === "sha" || get.type(card) === "delay") && get.attitude(player, target) < 0) {
						if (_status.event.name === "jun_leling") {
							return;
						}
						if (get.attitude(player, target) > 0 && current < 0) {
							return "zerotarget";
						}
						const bs = player.getCards("h", { type: get.type2(card) });
						bs.remove(card);
						if (card.cards) {
							bs.removeArray(card.cards);
						} else {
							bs.removeArray(ui.selected.cards);
						}
						if (!bs.length) {
							return "zerotarget";
						}
						if (player.hasSkill("jiu") || player.hasSkill("tianxianjiu")) {
							return;
						}
						if (bs.length <= 2) {
							for (const cardx of bs) {
								if (get.value(cardx) < 7) {
									return [1, 0.5, 1, -0.5];
								}
							}
							return [1, 0, 0.3, 0];
						}
						return [1, 0.5, 1, -0.5];
					}
				},
			},
		},
	},
};

export const translate = {
	pe_jun_liushan: "君刘禅",
	pe_jun_liushan_prefix: "君",
	jun_fuxiang: "付相",
	jun_fuxiang_info: "出牌阶段开始时，你可以跳过此阶段并选择一名其他角色，若如此做，你于弃牌阶段结束时将本阶段进入弃牌堆的牌交给其，并令其于此回合结束后执行一个额外回合。",
	jun_leling: "乐陵",
	jun_leling_info: "锁定技，你成为【杀】或延时锦囊牌的目标时，使用者须交给你一张同类型的手牌，否则此牌无效。",
};

export const characterTitle = {
	pe_jun_liushan: "大智若愚",
};

export const rank = "ap";

export const rarity = "epic";
