import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_fuuko: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["fuuko_xingdiao", "fuuko_chuanyuan"],
		names: "伊吹|风子",
	},
};

export const skill = {
	//伊吹风子
	fuuko_xingdiao: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter: event => {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.drawTo(8);
			const hs = player.getCards("h");
			if (hs.length > 0) {
				player.addShownCards(hs, "visible_fuuko_xingdiao");
			}
		},
		mod: {
			ignoredHandcard(card) {
				if (card.hasGaintag("visible_fuuko_xingdiao")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("visible_fuuko_xingdiao")) {
					return false;
				}
			},
		},
		onremove: true,
		global: "fuuko_xingdiao_gain",
		subSkill: {
			gain: {
				enable: "phaseUse",
				filter: (event, player) => {
					return game.hasPlayer(current => lib.skill.fuuko_xingdiao_gain.filterTarget(null, player, current));
				},
				filterTarget: (card, player, target) => {
					return target != player && target.hasCard(card => card.hasGaintag("visible_fuuko_xingdiao"), "h") && !target.getStorage("fuuko_xingdiao").includes(player) && target.hasSkill("fuuko_xingdiao");
				},
				selectTarget: () => {
					const num = game.countPlayer(current => lib.skill.fuuko_xingdiao_gain.filterTarget(null, _status.event.player, current));
					return num > 1 ? 1 : -1;
				},
				async content(event, trigger, player) {
					const { target } = event;
					target.markAuto("fuuko_xingdiao", [player]);
					const cards = target.getCards("h", card => card.hasGaintag("visible_fuuko_xingdiao"));
					if (!cards.length) {
						event.finish();
					} else {
						let result;
						if (cards.length == 1) {
							result = { bool: true, links: cards };
						} else {
							result = await player.chooseButton(true, ["选择获得" + get.translation(target) + "的一张“星”", cards]).forResult();
						}
						if (result.bool) {
							await player.gain(result.links, target, "give");
							await target.draw();
						}
					}
				},
				ai: {
					order: 6,
					result: {
						target: 1,
					},
				},
			},
		},
	},
	fuuko_chuanyuan: {
		trigger: {
			player: "loseAfter",
			global: ["gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			const evt = event.getl(player);
			if (!evt.hs.length) {
				return false;
			}
			for (let i in evt.gaintag_map) {
				if (evt.gaintag_map[i].includes("visible_fuuko_xingdiao")) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const evt = trigger.getl(player),
				gains = [];
			let draws = 0;
			const map = evt.gaintag_map;
			const cards = evt.hs.filter(card => {
				return map[card.cardid] && map[card.cardid].includes("visible_fuuko_xingdiao");
			});
			for (const card of cards) {
				const suit = get.suit(card, player),
					num = get.number(card, player);
				const card2 = get.cardPile2(card => {
					if (gains.includes(card)) {
						return false;
					}
					return get.suit(card, player) == suit && get.number(card, player) == num;
				});
				if (card2) {
					gains.push(card2);
				} else {
					draws++;
				}
			}
			if (gains.length) {
				const next = player.gain({ gains, animate: "gain2" });
				next.gaintag.add("fuuko_chuanyuan");
				await next;
			}
			if (draws) {
				await player.draw(draws).set("gaintag", ["fuuko_chuanyuan"]);
			}
			player.addSkill("fuuko_chuanyuan_effect");
		},
		ai: {
			combo: "fuuko_xingdiao",
		},
		subSkill: {
			effect: {
				mod: {
					targetInRange(card) {
						if (!card.cards || !card.cards.length) {
							return;
						}
						for (const i of card.cards) {
							if (!i.hasGaintag("fuuko_chuanyuan")) {
								return;
							}
						}
						return true;
					},
					cardUsable(card) {
						if (!card.cards || !card.cards.length) {
							return;
						}
						for (const i of card.cards) {
							if (!i.hasGaintag("fuuko_chuanyuan")) {
								return;
							}
						}
						return Infinity;
					},
				},
				charlotte: true,
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx != event) {
							return false;
						}
						for (let i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("fuuko_chuanyuan")) {
								return true;
							}
						}
					});
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				},
			},
		},
	},
};

export const translate = {
	key_fuuko: "伊吹风子",
	fuuko_xingdiao: "星雕",
	fuuko_xingdiao_info: "锁定技，游戏开始时，你将手牌摸至八张，然后将所有手牌明置（称为“星”，不计入手牌上限）。每名其他角色限一次，其可以于出牌阶段选择获得你的一张“星”，然后你摸一张牌。",
	fuuko_chuanyuan: "传愿",
	fuuko_chuanyuan_info: "锁定技，当你失去一张“星”后，你回复1点体力，然后从牌堆中获得一张和“星”花色点数相同的牌（没有则改为摸一张牌，且使用此牌无距离和次数限制）。",
};
