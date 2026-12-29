import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_guanlu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["nsbugua", "nstuiyan", "nstianji"],
	},
};

export const skill = {
	nstianji: {
		trigger: { global: "dying" },
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return event.player.hp <= 0 && event.player != player;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await trigger.player.recover({
				num: 1 - trigger.player.hp,
			});
			await trigger.player.gainMaxHp();
		},
	},
	nsbugua: {
		group: "nsbugua_use",
		ai: {
			threaten: 1.4,
		},
		subSkill: {
			use: {
				enable: "phaseUse",
				usable: 1,
				filterCard: true,
				check(card) {
					return 9 - get.value(card);
				},
				filter(event, player) {
					return player.countCards("he");
				},
				position: "he",
				ai: {
					order: 9.5,
					result: {
						player: 1,
					},
				},
				content: [
					async (event, trigger, player) => {
						const num = get.rand(6) + 1;
						const cards = get.cards(6);
						event.cards = cards;
						const cards2 = cards.slice(0);
						event.cards2 = cards2;
						const card = cards2.splice(num - 1, 1)[0];
						event.cardx = card;
						await player.showCards(get.translation(player) + "亮出了" + get.translation(card), cards).set("hiddencards", cards2);
						player.throwDice(num);
					},
					async (event, trigger, player) => {
						const { cards, cards2, cardx: card } = event;
						card.discard();

						let name = null;
						switch (get.suit(card)) {
							case "club": {
								if (card.number % 2 == 0) {
									name = "guohe";
								} else {
									name = "jiedao";
								}
								break;
							}
							case "spade": {
								if (card.number % 2 == 0) {
									name = "nanman";
								} else {
									name = "juedou";
								}
								break;
							}
							case "diamond": {
								if (card.number % 2 == 0) {
									name = "shunshou";
								} else {
									name = "huogong";
								}
								break;
							}
							case "heart": {
								if (card.number % 2 == 0) {
									name = "wuzhong";
								} else {
									name = "wanjian";
								}
								break;
							}
						}

						const togain = get.cardPile(name, "cardPile", "random");
						if (togain) {
							await player.gain(togain, "gain2");
						} else {
							await player.draw();
						}

						event.list = cards2;

						const result = await player.chooseCardButton(event.list, true, "按顺序将牌置于牌堆顶（先选择的在上）", event.list.length).forResult();

						const list = result.links.slice(0);
						while (list.length) {
							ui.cardPile.insertBefore(list.pop(), ui.cardPile.firstChild);
						}
					},
				],
			},
			twice: {},
		},
	},
	nstuiyan: {
		trigger: { player: "useCard" },
		filter(event, player) {
			return _status.currentPhase == player && event.getParent("phaseUse", true) && !player.hasSkill("nstuiyan_fail") && typeof player.storage.nstuiyan == "number" && event.card.number > player.storage.nstuiyan;
		},
		frequent: true,
		priority: 2,
		async content(event, trigger, player) {
			await player.draw();
		},
		onremove(player) {
			delete player.storage.nstuiyan;
			delete player.storage.nstuiyan_done;
			delete player.storage.nstuiyan2;
			delete player.storage.nstuiyan2_done;
		},
		intro: {
			mark(dialog, content, player) {
				if (player.storage.nstuiyan_done) {
					dialog.addText("推演摸牌已结束");
				} else {
					dialog.addText("上一张点数：" + player.storage.nstuiyan);
				}
				if (player.storage.nstuiyan2_done) {
					dialog.addText("总点数8的倍数已达成");
				} else {
					dialog.addText("总点数：" + player.storage.nstuiyan2);
				}
			},
			content(storage, player) {
				var str = "";
				if (player.storage.nstuiyan_done) {
					str += "推演摸牌已结束；";
				} else {
					str += "上一张牌点数：" + storage + "；";
				}
				if (player.storage.nstuiyan2_done) {
					str += "总点数8的倍数已达成";
				} else {
					str += "总点数：" + player.storage.nstuiyan2;
				}
				return str;
			},
			markcount(storage, player) {
				if (player.storage.nstuiyan2_done) {
					if (player.storage.nstuiyan_done) {
						return 0;
					} else {
						return player.storage.nstuiyan;
					}
				} else {
					return player.storage.nstuiyan2;
				}
			},
		},
		group: ["nstuiyan_use", "nstuiyan_clear"],
		subSkill: {
			bugua: {
				trigger: { player: "useCardAfter" },
				direct: true,
				filter(event, player) {
					return player.countCards("h") > 0;
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					player.removeSkill("nstuiyan_bugua");
					result = await player
						.chooseToDiscard({
							prompt: "推演：是否发动一次【卜卦】？",
							position: "he",
							ai(card) {
								return 8 - get.value(card);
							},
						})
						.set("logSkill", "nstuiyan")
						.forResult();

					// step 1
					if (result.bool) {
						event.insert(lib.skill.nsbugua.subSkill.use.content, { player: player });
					}
				},
			},
			use: {
				trigger: { player: "useCard" },
				silent: true,
				priority: -1,
				filter(event, player) {
					return _status.currentPhase == player && event.getParent("phaseUse", true) && typeof event.card.number == "number";
				},
				async content(event, trigger, player) {
					if (typeof player.storage.nstuiyan2 !== "number") {
						player.storage.nstuiyan2 = 0;
					}
					if (!player.hasSkill("nstuiyan_fail") && (trigger.card.number <= player.storage.nstuiyan || typeof trigger.card.number !== "number")) {
						player.storage.nstuiyan_done = true;
						player.addTempSkill("nstuiyan_fail");
					}
					player.storage.nstuiyan = trigger.card.number;
					player.storage.nstuiyan2 += trigger.card.number;
					if (player.storage.nstuiyan2 % 8 === 0 && !player.storage.nstuiyan2_done) {
						player.storage.nstuiyan2_done = true;
						player.addTempSkill("nstuiyan_bugua");
					}
					player.markSkill("nstuiyan");
				},
			},
			clear: {
				trigger: { player: ["phaseUseAfter", "phaseAfter"] },
				silent: true,
				async content(event, trigger, player) {
					delete player.storage.nstuiyan;
					delete player.storage.nstuiyan_done;
					delete player.storage.nstuiyan2;
					delete player.storage.nstuiyan2_done;
					player.unmarkSkill("nstuiyan");
				},
			},
			fail: {},
		},
		ai: {
			threaten: 1.4,
		},
	},
};

export const translate = {
	ns_guanlu: "管辂",
	nsbugua: "卜卦",
	nsbugua_use_info: "弃置一张牌，并将牌堆顶的六张牌反面朝上逐张按先后顺序排放，然后抛骰子，展示牌序号与骰子显示的点数一致的牌，然后你根据这张牌的花色、点数随机获得牌堆中相应的一张牌。",
	nsbugua_info: "出牌阶段限一次，你可以弃置一张牌，并将牌堆顶的六张牌反面朝上逐张按先后顺序排放，然后抛骰子，展示牌序号与骰子显示的点数一致的牌，然后你根据这张牌的花色、点数按以下规则随机获得牌堆中相应的一张牌：乾（红桃偶数）：【无中生有】；坤（黑桃奇数）：【决斗】；震（黑桃偶数）：【南蛮入侵】；巽（红桃奇数）：【万箭齐发】；坎（梅花偶数）：【过河拆桥】、兑（梅花奇数）：【借刀杀人】、艮（方片偶数）：【顺手牵羊】、离（方片奇数）：【火攻】。若牌堆中无此牌则摸一张牌，然后你观看未展示的另外五张牌并按任意顺序将其置于牌堆顶。",
	nstuiyan: "推演",
	nstuiyan_info: "出牌阶段，若你使用的牌点数比上一张使用的牌点数大，你可以摸一张牌，反之你本回合不能再以此法摸牌；当你使用的牌点数首次达到8的倍数时，你可以在结算后立即发动一次【卜卦】。",
	nstianji: "天机",
	nstianji_info: "限定技，当一名其他角色进入濒死状态，你可自减1点体力上限，令其回复体力至1并增加1点体力上限。",
};

export const characterTitle = {
	ns_guanlu: "#rSukincen",
};

export const rank = "bm";

export const rarity = "rare";
