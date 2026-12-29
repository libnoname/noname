import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_pangtong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrgmanjuan", "jsrgyangming"],
	},
};

export const skill = {
	//庞统
	jsrgmanjuan: {
		trigger: {
			player: "loseEnd",
			global: ["equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
		},
		filter(event, player) {
			return (player.countCards("h") == 0) ^ player.hasSkill("jsrgmanjuan_in");
		},
		forced: true,
		locked: false,
		firstDo: true,
		silent: true,
		async content(event, trigger, player) {
			if (!player.countCards("h")) {
				const cards = game.getGlobalHistory("cardMove", evt => (evt.name == "lose" && evt.position == ui.discardPile) || evt.name == "cardsDiscard").flatMap(evt => evt.cards.filterInD("d"));
				const cardsx = cards.map(card => {
					const cardx = ui.create.card();
					cardx.init(get.cardInfo(card));
					cardx._cardid = card.cardid;
					return cardx;
				});
				player.directgains(cardsx, null, "jsrgmanjuan");
				player.addSkill("jsrgmanjuan_in");
			} else {
				player.removeSkill("jsrgmanjuan_in");
			}
		},
		onremove(player) {
			player.removeSkill("jsrgmanjuan_in");
		},
		subSkill: {
			in: {
				audio: "jsrgmanjuan",
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
				},
				charlotte: true,
				forced: true,
				locked: false,
				silent: true,
				filter(event, player) {
					let cards = event.getd();
					return cards.length;
				},
				onremove(player) {
					let cards2 = player.getCards("s", card => {
						return card.hasGaintag("jsrgmanjuan");
					});
					if (player.isOnline2()) {
						player.send(
							function (cards, player) {
								cards.forEach(i => i.delete());
								if (player == game.me) {
									ui.updatehl();
								}
							},
							cards2,
							player
						);
					}
					cards2.forEach(i => i.delete());
					if (player == game.me) {
						ui.updatehl();
					}
				},
				group: ["jsrgmanjuan_use", "jsrgmanjuan_lose"],
				async content(event, trigger, player) {
					const idList = player.getCards("s", card => card.hasGaintag("jsrgmanjuan")).map(i => i._cardid);
					const cards = game
						.getGlobalHistory("cardMove", evt => (evt.name == "lose" && evt.position == ui.discardPile) || evt.name == "cardsDiscard")
						.flatMap(evt => evt.cards)
						.filter(card => get.position(card, true) == "d" && !idList.includes(card.cardid));
					const cards2 = cards.map(card => {
						const cardx = ui.create.card();
						cardx.init(get.cardInfo(card));
						cardx._cardid = card.cardid;
						return cardx;
					});
					player.directgains(cards2, null, "jsrgmanjuan");
				},
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("jsrgmanjuan")) {
							if (!player.hasSkill("jsrgmanjuan")) {
								return false;
							}
							if (player.getStorage("jsrgmanjuan_used").includes(get.number(card, false))) {
								return false;
							}
						}
					},
				},
			},
			use: {
				trigger: {
					player: ["useCardBefore", "respondBefore"],
				},
				charlotte: true,
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					let cards = player.getCards("s", card => card.hasGaintag("jsrgmanjuan") && card._cardid);
					return (
						event.cards &&
						event.cards.some(card => {
							return cards.includes(card);
						})
					);
				},
				async content(event, trigger, player) {
					const idList = player.getCards("s", card => card.hasGaintag("jsrgmanjuan")).map(i => i._cardid);
					const cards = game
						.getGlobalHistory("cardMove", evt => (evt.name == "lose" && evt.position == ui.discardPile) || evt.name == "cardsDiscard")
						.flatMap(evt => evt.cards)
						.filter(card => idList.includes(card.cardid));
					const cards2 = [];
					for (let card of trigger.cards) {
						let cardx = cards.find(cardx => cardx.cardid == card._cardid);
						if (cardx) {
							cards2.push(cardx);
						} else {
							cards2.push(card);
						}
					}
					const cards3 = trigger.cards.filter(card => card.hasGaintag("jsrgmanjuan"));
					trigger.cards = cards2;
					trigger.card.cards = cards2;
					if (player.isOnline2()) {
						player.send(
							(cards, player) => {
								cards.forEach(card => card.delete());
								if (player == game.me) {
									ui.updatehl();
								}
							},
							cards3,
							player
						);
					}
					cards3.forEach(card => card.delete());
					if (player == game.me) {
						ui.updatehl();
					}
					player.addTempSkill("jsrgmanjuan_used");
					player.markAuto(
						"jsrgmanjuan_used",
						cards3.map(card => get.number(card, false))
					);
				},
			},
			lose: {
				trigger: {
					global: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd", "cardsGotoOrderingBegin", "phaseAfter"],
				},
				charlotte: true,
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.name == "phase") {
						return true;
					}
					const idList = player.getCards("s", card => card.hasGaintag("jsrgmanjuan")).map(i => i._cardid);
					return (
						event.cards &&
						event.cards.some(card => {
							return idList.includes(card.cardid);
						})
					);
				},
				async content(event, trigger, player) {
					let cards2;
					if (trigger.name == "phase") {
						cards2 = player.getCards("s", card => {
							return card.hasGaintag("jsrgmanjuan");
						});
					} else {
						let idList = [];
						game.checkGlobalHistory("cardMove", evt => {
							if ((evt.name == "lose" && evt.position == ui.discardPile) || evt.name == "cardsDiscard") {
								idList.addArray(evt.cards.filter(i => get.position(i, true) == "d").map(i => i.cardid));
							}
						});
						cards2 = player.getCards("s", card => {
							return card.hasGaintag("jsrgmanjuan") && !idList.includes(card._cardid);
						});
					}
					if (player.isOnline2()) {
						player.send(
							function (cards, player) {
								cards.forEach(i => i.delete());
								if (player == game.me) {
									ui.updatehl();
								}
							},
							cards2,
							player
						);
					}
					cards2.forEach(i => i.delete());
					if (player == game.me) {
						ui.updatehl();
					}
				},
			},
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
	jsrgyangming: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => {
				return player.canCompare(current);
			});
		},
		filterTarget(card, player, current) {
			return player.canCompare(current);
		},
		async content(event, trigger, player) {
			const { target } = event;

			target.addTempSkill("jsrgyangming_lose", "phaseUseAfter");
			while (true) {
				const isFriend = get.attitude(player, target) > 0;
				const selfNoEnough = player.countCards("h", card => get.value(card) < 6) <= 1;
				const otherNoEnough = target.countCards("h", card => get.value(card) < 6) <= 1;

				const small = isFriend && (selfNoEnough || otherNoEnough);
				/**
				 * @type {Partial<Result>}
				 */
				let result = await player.chooseToCompare(target).set("small", small).forResult();
				if (result.winner === target) {
					if (target.storage.jsrgyangming_lose) {
						await target.draw(target.storage.jsrgyangming_lose);
					}
					await player.recover();
					return;
				}
				if (!player.canCompare(target)) {
					result = { bool: false };
				} else {
					result = await player
						.chooseBool({
							prompt: "是否与其重复此拼点流程？",
							ai() {
								return get.event().bool;
							},
						})
						.set("bool", get.effect(target, "jsrgyangming", player, player) > 0)
						.forResult();
				}
				game.broadcastAll(target => {
					target.storage.jsrgyangming_lose++;
				}, target);
				if (!result.bool) {
					return;
				}
			}
		},
		ai: {
			order: 1,
			expose: 0.15,
			result: {
				target(player, target) {
					let maxnum = 0;
					let cards2 = target.getCards("h");
					for (let i = 0; i < cards2.length; i++) {
						if (get.number(cards2[i]) > maxnum) {
							maxnum = get.number(cards2[i]);
						}
					}
					if (maxnum > 10) {
						maxnum = 10;
					}
					if (maxnum < 5 && cards2.length > 1) {
						maxnum = 5;
					}
					let cards = player.getCards("h");
					for (let i = 0; i < cards.length; i++) {
						if (get.number(cards[i]) < maxnum) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
		subSkill: {
			lose: {
				init(player, skill) {
					player.storage[skill] = 0;
				},
				onremove: true,
				charlotte: true,
			},
		},
	},
};

export const translate = {
	jsrg_pangtong: "转庞统",
	jsrg_pangtong_prefix: "转",
	jsrgmanjuan: "漫卷",
	jsrgmanjuan_info: "若你没有手牌，你可以如手牌般使用或打出于本回合进入弃牌堆的牌（每种点数每回合限一次）。",
	jsrgyangming: "养名",
	jsrgyangming_info: "出牌阶段限一次。你可以与一名角色拼点，若其：没赢，你可以与其重复此流程；赢，其摸X张牌，然后你回复1点体力（X为其此阶段没赢的次数）。",
};

export const characterTitle = {
	jsrg_pangtong: "荆楚之高俊",
};

export const rank = "c";

export const rarity = "rare";
