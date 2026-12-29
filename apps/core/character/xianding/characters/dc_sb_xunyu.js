import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_xunyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcsbbizuo", "dcsbshimou"], //, "dcsbxianshi"
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//谋荀彧
	dcsbbizuo: {
		audio: 2,
		audioname: ["dc_sb_xunyu_shadow"],
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const zhu = game.filterPlayer(current => current.getSeatNum() === 1)[0];
			if (!zhu || !zhu.isIn()) {
				return false;
			}
			return zhu.isMinHp();
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					if (target.hasJudge("lebu") || target.isTurnedOver()) {
						return false;
					}
					if (get.attitude(player, target) > 4) {
						return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1) > 0;
					}
					return false;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.targets[0];
			const next = target.insertPhase();
			target
				.when({ player: "phaseBegin" }, false)
				.filter(evt => {
					return evt?.skill === "dcsbbizuo";
				})
				.assign({
					firstDo: true,
				})
				.step(async () => {
					target.addTempSkill("dcsbbizuo_mark", "phaseAfter");
					game.filterPlayer(i => {
						return i !== target && i !== player;
					}).forEach(i => {
						i.addTempSkill("fengyin", "phaseAfter");
					});
				})
				.finish();
			player
				.when({ global: "phaseEnd" })
				.filter(evt => {
					return evt?.skill === "dcsbbizuo";
				})
				.step(async (event, trigger, player) => {
					const cards = game
						.getGlobalHistory("cardMove", evt => {
							if (evt.name.indexOf("lose") === 0) {
								if (evt.position !== ui.discardPile || evt.type === "discard") {
									return false;
								} //|| evt.getlx === false
								return true;
							} else if (evt.name === "cardsDiscard") {
								return true;
							}
						})
						.map(evt => {
							return evt.cards.filterInD("d");
						})
						.flat()
						.unique();
					await player.gain(cards, "draw2");
					if (cards.length) {
						if (_status.connectMode) {
							game.broadcastAll(() => {
								_status.noclearcountdown = true;
							});
						}
						const given_map = new Map();
						while (true) {
							let result;
							if (cards.length > 1) {
								result = await player
									.chooseCardTarget({
										prompt: "弼佐：请选择要分配的牌",
										selectCard: [1, Infinity],
										filterTarget: lib.filter.notMe,
										filterCard(card) {
											if (get.itemtype(card) !== "card" || card.hasGaintag("olsujian_given")) {
												return false;
											}
											return get.event().readyToGive.includes(card);
										},
										allowChooseAll: true,
										readyToGive: cards,
										given_map: given_map,
										ai1(card) {
											if (ui.selected.cards.length) {
												return 0;
											}
											return get.value(card);
										},
										ai2(target) {
											const { player, given_map } = get.event();
											const att = get.attitude(player, target);
											const card = ui.selected.cards?.[0];
											if (!card) {
												return 0;
											}
											if (get.value(card, player, "raw") < 0) {
												return Math.max(0.01, 100 - att);
											} else if (att > 0) {
												const given = given_map.has(target) ? given_map.get(target) : [];
												return Math.max(0.1, att / Math.sqrt(1 + target.countCards("h") + given.length));
											} else {
												return 0;
											}
										},
									})
									.forResult();
							} else if (cards.length === 1) {
								result = await player
									.chooseTarget(`选择一名角色获得${get.translation(cards)}，或点取消留给自己`)
									.set("filterTarget", lib.filter.notMe)
									.set("ai", target => {
										const { player, given_map } = get.event();
										const att = get.attitude(player, target);
										if (get.event().toEnemy) {
											return Math.max(0.01, 100 - att);
										} else if (att > 0) {
											const given = given_map.has(target) ? given_map.get(target) : [];
											return Math.max(0.1, att / Math.sqrt(1 + target.countCards("h") + given.length));
										} else {
											return Math.max(0.01, (100 + att) / 200);
										}
									})
									.set("given_map", given_map)
									.set("toEnemy", get.value(cards[0], player, "raw") < 0)
									.forResult();
								result.cards = cards;
							} else {
								break;
							}
							if (result.bool) {
								cards.removeArray(result.cards);
								if (result.targets.length) {
									const target = result.targets[0];
									const giveCard = given_map.has(target) ? given_map.get(target) : [];
									giveCard.addArray(result.cards);
									given_map.set(target, giveCard);
								}
								player.addGaintag(result.cards, "olsujian_given");
								if (!cards.length) {
									break;
								}
							} else {
								break;
							}
						}
						if (_status.connectMode) {
							game.broadcastAll(() => {
								delete _status.noclearcountdown;
								game.stopCountChoose();
							});
						}
						const targets = Array.from(given_map.keys());
						if (targets.length) {
							player.line(targets);
							const gain_list = targets.map(target => {
								return [target, given_map.get(target)];
							});
							await game
								.loseAsync({
									gain_list: gain_list,
									player: player,
									cards: gain_list.slice().flatMap(list => list[1]),
									giver: player,
									animate: "giveAuto",
								})
								.setContent("gaincardMultiple");
						}
					}
				});
		},
		subSkill: {
			//防呆标记
			mark: {
				charlotte: true,
				mark: true,
				intro: {
					markcount: () => 0,
					content: "当前回合为〖弼佐〗回合",
				},
			},
		},
	},
	dcsbshimou: {
		audio: 2,
		audioname: ["dc_sb_xunyu_shadow"],
		enable: "phaseUse",
		usable: 1,
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.changeSkin({ characterName: "dc_sb_xunyu" }, `dc_sb_xunyu${player.storage[skill] ? "_shadow" : ""}`);
		},
		marktext: "☯",
		mark: true,
		intro: {
			content(storage) {
				if (!storage) {
					return "转换技，出牌阶段限一次，你可令一名手牌数全场最低的角色将手牌调整至体力上限（至多摸五张）并视为使用一张仅指定单目标的普通锦囊牌（此牌牌名与目标由你指定）。若以此法摸牌，此牌可额外增加一个目标；若以此法弃牌，此牌额外结算一次。";
				}
				return "转换技，出牌阶段限一次，你可令一名手牌数全场最高的角色将手牌调整至体力上限（至多摸五张）并视为使用一张仅指定单目标的普通锦囊牌（此牌牌名与目标由你指定）。若以此法摸牌，此牌可额外增加一个目标；若以此法弃牌，此牌额外结算一次。";
			},
		},
		filterTarget(card, player, target) {
			if (!player.storage.dcsbshimou) {
				return target.isMinHandcard();
			}
			return target.isMaxHandcard();
		},
		selectTarget: 1,
		prompt() {
			const player = get.event().player;
			return lib.skill.dcsbshimou.intro.content(player.storage.dcsbshimou);
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji(event.name);
			const target = event.targets[0];
			const num = target.maxHp - target.countCards("h");
			if (num > 0) {
				await target.draw(Math.min(5, num));
			} else if (num < 0 && target.countDiscardableCards(target, "h") > 0) {
				await target.chooseToDiscard(-num, "h", true, "allowChooseAll");
			}
			if (!target.isIn()) {
				return;
			}
			const list = get.inpileVCardList(info => {
				if (info[0] !== "trick") {
					return false;
				}
				return true;
			});
			if (
				!list.filter(info => {
					return game.hasPlayer(targetx => {
						return lib.filter.targetEnabled2({ name: info[2], isCard: true }, target, targetx);
					});
				}).length
			) {
				return;
			}
			//判断是否因此摸牌弃牌
			const bool1 = target.hasHistory("gain", evt => {
				return evt.getParent().name === "draw" && evt.getParent(2) === event;
			});
			const bool2 = target.hasHistory("lose", evt => {
				return evt.type === "discard" && evt.getParent(3) === event;
			});
			let str = `势谋：请选择${get.translation(target)}要使用的牌名`;
			if (bool1) {
				str += "（可额外增加1个目标）";
			}
			if (bool2) {
				str += "（可额外结算一次）";
			}
			const result = await player
				.chooseButton([str, [list, "vcard"]], true)
				.set("filterButton", button => {
					const source = get.event().source;
					return game.hasPlayer(target => {
						return lib.filter.targetEnabled2({ name: button.link[2], isCard: true }, source, target);
					});
				})
				.set("ai", button => {
					const card = get.autoViewAs({ name: button.link[2], isCard: true });
					return get.event().source.getUseValue(card) * Math.sign(get.attitude(get.player(), get.event().source));
				})
				.set("source", target)
				.forResult();
			const card = get.autoViewAs({ name: result.links[0][2], isCard: true, storage: { dcsbshimou: [num, target] } });
			const range = [1, 1];
			if (bool1) {
				range[1]++;
			}
			const result2 = await player
				.chooseTarget(
					`势谋：请为${get.translation(target)}选择${get.translation(card)}的目标`,
					(card, player, target) => {
						return lib.filter.targetEnabled2(get.event().cardx, get.event().source, target);
					},
					true,
					range
				)
				.set("source", target)
				.set("cardx", card)
				.set("ai", target => {
					return get.effect(target, get.event().cardx, get.event().source, get.player());
				})
				.forResult();
			const next = target.useCard(card, result2.targets, false);
			if (bool2) {
				next.set("oncard", () => {
					const event = get.event();
					event.effectCount++;
					game.log(event.card, "额外结算一次");
				});
			}
			await next;
		},
		ai: {
			//ai还有待完善
			order: 5,
			result: {
				player: 1,
				target(player, target) {
					const num = target.maxHp - target.countCards("h");
					const att = get.attitude(player, target);
					if (num > 0) {
						return num;
					} else if (num < 0) {
						if (-num < 2) {
							if (att > 0) {
								return 1.5;
							}
							return -2;
						}
						return num;
					}
					return Math.random() > 0.5;
				},
			},
		},
		locked: false,
		group: ["dcsbshimou_change"],
		subSkill: {
			change: {
				audio: "dcsbshimou",
				audioname: ["dc_sb_xunyou_shadow"],
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				prompt2(event, player) {
					return `切换【势谋】为状态${player.storage.dcsbshimou ? "阳" : "阴"}`;
				},
				check: () => Math.random() > 0.5,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("dcsbshimou");
				},
			},
		},
	},
	dcsbxianshi: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return get.type2(event.card) === "trick";
		},
		forced: true,
		popup: false,
		locked: false,
		async content(event, trigger, player) {
			player.addSkill(`${event.name}_wuxie`);
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt === trigger.getParent())
				.step(async (event, trigger, player) => {
					player.removeSkill("dcsbxianshi_wuxie");
					const cards = [];
					const history = game.getGlobalHistory("everything", evt => {
						if (evt === trigger) {
							return true;
						}
						return ["lose", "loseAsync", "cardsDiscard"].includes(evt.name);
					});
					const startIndex = history.indexOf(trigger);
					for (let index = startIndex + 1; index < history.length; index++) {
						const evt = history[index];
						if (evt.name.indexOf("lose") === 0 && evt.position === ui.discardPile) {
							cards.addArray(evt.cards.filterInD("d"));
						} else if (evt.name === "cardsDiscard") {
							const evtx = evt.getParent();
							if (evtx.name === "orderingDiscard") {
								const evt2 = evtx.relatedEvent || evtx.getParent();
								if (evt2.name === "useCard" && evt2.player === player) {
									continue;
								}
							}
							cards.addArray(evt.cards.filterInD("d"));
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				});
		},
		subSkill: {
			wuxie: {
				charlotte: true,
				audio: "dcsbxianshi",
				enable: "chooseToUse",
				filterCard: true,
				viewAsFilter(player) {
					return player.countCards("hs") > 0;
				},
				viewAs: { name: "wuxie" },
				hiddenCard(name) {
					return name === "wuxie";
				},
				position: "hs",
				popname: true,
				prompt: "将一张手牌当【无懈可击】使用",
				check(card) {
					return 8 - get.value(card);
				},
				ai: {
					basic: {
						useful: [6, 4, 3],
						value: [6, 4, 3],
					},
					result: { player: 1 },
					expose: 0.2,
				},
			},
		},
	},
};

export const translate = {
	dc_sb_xunyu: "新杀谋荀彧",
	dc_sb_xunyu_prefix: "新杀谋",
	dcsbbizuo: "弼佐",
	dcsbbizuo_info: "限定技，一名角色的回合结束时，若一号位体力全场最低，你可令一名角色执行一个额外回合。本回合除你与该角色外，其余角色非锁定技失效；本回合结束后，你获得并分配当前回合所有不因弃置而进入弃牌堆的牌。",
	dcsbshimou: "势谋",
	dcsbshimou_info: "转换技。①游戏开始可自选阴阳状态。②出牌阶段限一次，你可令一名{阳：手牌数全场最低的角色；阴：手牌数全场最高的角色}将手牌调整至体力上限（至多摸五张）并视为使用一张仅指定单目标的普通锦囊牌（此牌牌名与目标由你指定）。若以此法摸牌，此牌可额外增加一个目标；若以此法弃牌，此牌额外结算一次。",
	dcsbxianshi: "先识",
	dcsbxianshi_info: "当你成为锦囊牌的目标时，你的手牌可当作【无懈可击】使用直到此牌结算完毕，且此牌结算完毕后，你获得此牌结算期间所有不因你使用而进入弃牌堆的牌。",
	"#dcsbbizuo1": "君同日月，国若山河，吾不敢舍昼夜。",
	"#dcsbbizuo2": "人生百载，或死利，或死欲，死义可乎。",
	"#dcsbshimou1": "臣未寒在胸之血，君何吝雨露雷霆。",
	"#dcsbshimou2": "龙困浅滩，尚需云雨为济，况天子乎？",
	"#dc_sb_xunyu:die": "诸君见我冢，亦如见青山。",
	"#dcsbbizuo_dc_sb_xunyu_shadow1": "而今江山未靖，劝君择日称功。",
	"#dcsbbizuo_dc_sb_xunyu_shadow2": "请君三尺剑，诛罢宵小，再复江山。",
	"#dcsbshimou_dc_sb_xunyu_shadow1": "明公揽青兖、争睢洛，胜券已然在握。",
	"#dcsbshimou_dc_sb_xunyu_shadow2": "为大汉抱薪者，不可使其冻毙于风雨。",
	"#dc_sb_xunyu_shadow:die": "知我罪我，其惟春秋。",
};

export const dynamicTranslate = {
	dcsbshimou(player) {
		const bool = player.storage.dcsbshimou;
		let yang = "手牌数全场最低的角色",
			yin = "手牌数全场最高的角色";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始可自选阴阳状态。②出牌阶段限一次，你可令一名",
			end = "将手牌调整至体力上限（至多摸五张）并视为使用一张仅指定单目标的普通锦囊牌（此牌牌名与目标由你指定）。若以此法摸牌，此牌可额外增加一个目标；若以此法弃牌，此牌额外结算一次。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_sb_xunyu: "贞谋弼汉",
};

export const rank = "a";

export const rarity = "epic";
