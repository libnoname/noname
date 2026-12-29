import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhugejin: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["sbhuanshi", "sbhongyuan", "sbmingzhe"],
		names: "诸葛|瑾",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛瑾
	sbhuanshi: {
		audio: 2,
		trigger: { global: "judge" },
		check: () => true,
		async content(event, trigger, player) {
			let cardsx = get.cards(1, true).map(card => {
				const cardx = game.createFakeCards(card)[0];
				cardx.preCard = card;
				return cardx;
			});
			if (cardsx.length) {
				player.directgains(cardsx, null, "sbhuanshi_tag");
			}
			const result = await player
				.chooseCard({
					prompt: `缓释：${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，是否打出牌堆顶的牌替代之或打出一张手牌替换之？`,
					position: "hs",
					filterCard: card => {
						const player = get.player();
						const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod2 !== "unchanged") {
							return mod2;
						}
						const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
						if (mod !== "unchanged") {
							return mod;
						}
						return true;
					},
				})
				.set("ai", card => {
					const trigger = _status.event.getTrigger();
					const player = _status.event.player;
					const judging = _status.event.judging;
					const result = trigger.judge(card) - trigger.judge(judging);
					const attitude = get.attitude(player, trigger.player);
					if (attitude === 0 || result === 0) {
						return 0;
					}
					if (get.event().pile.includes(card)) {
						return attitude > 0 ? result : -result;
					}
					if (attitude > 0) {
						return result - get.value(card) * 0.3;
					} else {
						return -result - get.value(card) * 0.3;
					}
				})
				.set("judging", trigger.player.judging[0])
				.set("pile", cardsx)
				.forResult();
			let cards = [];
			if (result?.cards?.length) {
				cards = result.cards;
				cardsx = player.getCards("s", card => card.hasGaintag("sbhuanshi_tag"));
				if (cardsx.length) {
					if (cards) {
						cards = cards.map(card => {
							if (cardsx.includes(card)) {
								return card.preCard;
							}
							return card;
						});
					}
				}
			} else {
				game.deleteFakeCards(cardsx);
				return;
			}
			game.deleteFakeCards(cardsx);
			const bool = result?.cards?.length && !result.cards[0].hasGaintag("sbhuanshi_tag");

			const next = player.respond({ cards, skill: event.name, highlight: true, noOrdering: true });
			await next;
			cards = next.cards;
			if (!cards?.length) {
				return;
			}
			if (trigger.player.judging[0].clone) {
				trigger.player.judging[0].clone.classList.remove("thrownhighlight");
				game.broadcast(card => {
					if (card.clone) {
						card.clone.classList.remove("thrownhighlight");
					}
				}, trigger.player.judging[0]);
				game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
			}
			if (bool) {
				await player.gain({ cards: trigger.player.judging, animate: "gain2" });
			} else {
				await game.cardsDiscard(trigger.player.judging);
			}
			trigger.player.judging[0] = cards[0];
			trigger.orderingCards.addArray(cards);
			game.log(trigger.player, "的判定牌改为", cards[0]);
			await game.delay(2);
		},
		locked: false,
		mod: {
			cardRespondable(card, player) {
				if (!card.preCard) {
					return;
				}
				return _status.event?.getParent()?.name === "sbhuanshi";
			},
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
	sbhongyuan: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		chargeSkill: 3,
		init(player) {
			player.addCharge(1, false);
		},
		getIndex(event, player) {
			if (!player.countCharge()) {
				return [];
			}
			const list = [];
			if (event.getg && event.getg(player)?.length > 1) {
				list.push([player, "gain"]);
			}
			if (!event.getl) {
				return list;
			}
			for (const target of game.players) {
				const evt = event.getl(target);
				if (!evt || !evt.cards2 || !evt.cards2.length) {
					continue;
				}
			}
			return game
				.filterPlayer(current => {
					if (current === player) {
						return event.getg && event.getg(player)?.length > 1;
					}
					if (!event.getl) {
						return false;
					}
					const evt = event.getl(current);
					if (!evt || !evt.cards2) {
						return false;
					}
					return evt.cards2.length > 1;
				})
				.sortBySeat();
		},
		filter(event, player) {
			return player.countCharge();
		},
		async cost(event, trigger, player) {
			const target = event.indexedData;
			if (target === player) {
				event.result = await player
					.chooseTarget({ selectTarget: [1, 2], prompt: get.prompt(event.skill), prompt2: "令至多两名角色各摸一张牌" })
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					})
					.forResult();
				event.result.cost_data = "gain";
			} else {
				event.result = await player
					.chooseBool({ prompt: get.prompt(event.skill, target), prompt2: "令其摸两张牌" })
					.set("choice", get.effect(target, { name: "draw" }, player, player) > 0)
					.forResult();
				event.result.targets = [target];
				event.result.cost_data = "lose";
			}
		},
		async content(event, trigger, player) {
			player.removeCharge();
			if (event.cost_data === "gain") {
				const targets = event.targets;
				await game.asyncDraw(targets);
			} else {
				const target = event.targets[0];
				await target.draw(2);
			}
		},
		subSkill: {
			init: {
				audio: "sbhongyuan",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					if (!player.countCharge(true)) {
						return false;
					}
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addCharge();
				},
			},
		},
		ai: {
			combo: "sbmingzhe",
		},
	},
	sbmingzhe: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		locked: true,
		filter(event, player) {
			if (player === _status.currentPhase) {
				return false;
			}
			if (player.countMark("sbmingzhe_used") >= 2) {
				return false;
			}
			const evt = event.getl(player);
			return evt.cards2?.length;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({ prompt: get.prompt2(event.skill), forced: true })
				.set("ai", target => {
					const player = get.player();
					let eff = get.effect(target, { name: "draw" }, player, player);
					if (target.countCharge(true) > 0) {
						eff *= 2.1;
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("sbmingzhe_used", "roundStart");
			player.addMark("sbmingzhe_used", 1, false);
			const target = event.targets[0];
			const cards = trigger.getl(player).cards2;
			if (target.countCharge(true)) {
				target.addCharge();
			}
			if (cards.some(card => get.type(card) !== "basic")) {
				await target.draw(2);
			}
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (player === _status.currentPhase || player.countMark("sbmingzhe_used") >= 2) {
						return;
					}
					if (typeof card === "object" && get.position(card) === "h") {
						return [1, 1];
					}
				},
				target(card, player, target) {
					if (target === _status.currentPhase || target.countMark("sbmingzhe_used") >= 2) {
						return;
					}
					if (get.tag(card, "lose") || get.tag(card, "discard")) {
						return [1, 1];
					}
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	sb_zhugejin: "谋诸葛瑾",
	sb_zhugejin_prefix: "谋",
	sbhuanshi: "缓释",
	sbhuanshi_info: "一名角色的判定牌生效前，你可以观看牌堆顶的一张牌，然后可以用此牌代替之或用一张手牌替换之。",
	sbhuanshi_tag: "牌堆顶",
	sbhongyuan: "弘援",
	sbhongyuan_info: "蓄力技（1/3）。你一次性获得至少两张牌时，可以消耗1点蓄力值并令至多两名角色各摸一张牌；一名其他角色一次性失去至少两张牌时，你可以消耗1点蓄力值令其摸两张牌。",
	sbmingzhe: "明哲",
	sbmingzhe_info: "锁定技，每轮限两次，你于回合外失去牌时，你选择一名角色：若其有蓄力技，其获得1点蓄力值；若你失去的牌中有非基本牌，其摸两张牌。",
	"#sbhuanshi1": "济危以仁，泽国生春。",
	"#sbhuanshi2": "谏而不犯，正而不毅。",
	"#sbhongyuan1": "舍己以私，援君之危急！",
	"#sbhongyuan2": "身为萤火之光，亦当照于天下！",
	"#sbmingzhe1": "事事不求成功，但求尽善尽全。",
	"#sbmingzhe2": "明可查冒进之失，哲以避险躁之性。",
	"#sb_zhugejin:die": "君臣相托，生死不渝……",
};

export const characterTitle = {
	sb_zhugejin: "才猷蕴借",
};

export const rank = "b";

export const rarity = "rare";
