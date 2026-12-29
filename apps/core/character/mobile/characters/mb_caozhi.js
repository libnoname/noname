import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbchongsi", "mbpeidong"],
	},
};

export const skill = {
	//御曹植
	mbchongsi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("mbchongsi_damage")) {
				return false;
			}
			return game.hasPlayer(current => current != player);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(
					"冲司",
					[
						[
							["sha", "使用一张【杀】"],
							["discard", "弃置两张手牌"],
							["damage", "对自己或装备【六龙骖驾】的角色造成1点伤害"],
						],
						"textbutton",
					],
					"hidden"
				);
			},
			filter(button, player) {
				switch (button.link) {
					case "sha": {
						return player.hasUsableCard("sha", "use");
					}
					case "discard": {
						return player.countDiscardableCards(player, "h") > 1;
					}
					default: {
						return true;
					}
				}
			},
			check(button) {
				const player = get.player();
				switch (button.link) {
					case "sha": {
						const card = get.autoViewAs({ name: "sha" }, "unsure");
						return player.getUseValue(card);
					}
					case "discard": {
						return 2 * get.effect(player, { name: "guohe_copy", position: "h" }, player, player);
					}
					default: {
						return 0;
					}
				}
			},
			prompt(links, player) {
				return "执行你选择的项，并选择一名其他角色，令其也选择一项执行";
			},
			backup(links, player) {
				return {
					audio: "mbchongsi",
					filterTarget: lib.filter.notMe,
					ai1: () => 1,
					ai2(target) {
						const player = get.player();
						const targets = game.filterPlayer(current => {
								return current == target || Boolean(current.getEquip("cz_liulongcanjia"));
							}),
							getE = current => get.damageEffect(current, target, target);
						if (get.damageEffect(targets.maxBy(getE), target, player) > 0) {
							return Math.max(0.1, get.attitude(player, target));
						}
						return -get.attitude(player, target);
					},
					choice: links[0],
					async content(event, trigger, player) {
						const {
							targets: [target],
						} = event;
						const { choice: link } = get.info(event.name);
						const func = async (current, link) => {
							let mustDamage;
							if (link == "sha") {
								const result = await current
									.chooseToUse(function (card, player, event) {
										if (get.name(card) != "sha") {
											return false;
										}
										return lib.filter.filterCard.apply(this, arguments);
									}, "冲司：使用一张杀")
									.forResult();
								if (!result?.bool) {
									const result2 = await current
										.chooseToDiscard("h", 2, "冲司：弃置两张手牌，否则你须对你或装备有【六龙骖驾】的角色造成1点伤害")
										.set("ai", card => {
											if (get.event().eff) {
												return 0;
											}
											return 6 - get.value(card);
										})
										.set(
											"eff",
											(() => {
												const targets = game.filterPlayer(currentx => {
														return currentx == current || Boolean(currentx.getEquip("cz_liulongcanjia"));
													}),
													getE = currentx => get.damageEffect(currentx, current, current);
												return getE(targets.maxBy(getE)) >= 0;
											})()
										)
										.forResult();
									if (!result2?.bool) {
										mustDamage = true;
									}
								}
							}
							if (link == "discard") {
								const num = Math.min(2, current.countDiscardableCards(current, "h"));
								if (num > 0) {
									await current.chooseToDiscard("h", true, num);
								}
							}
							if (link == "damage" || mustDamage) {
								current.addTempSkill("mbchongsi_damage", { global: "roundStart" });
								const targets = game.filterPlayer(currentx => {
									return currentx == current || Boolean(currentx.getEquip("cz_liulongcanjia"));
								});
								if (targets.length) {
									const result =
										targets.length > 1
											? await current
													.chooseTarget(
														"冲司：对你或装备有【六龙骖驾】的角色造成1点伤害",
														(card, player, target) => {
															return get.event().targetx.includes(target);
														},
														true
													)
													.set("targetx", targets)
													.set("ai", target => {
														const player = get.player();
														return get.damageEffect(target, player, player);
													})
													.forResult()
											: {
													bool: true,
													targets: targets,
												};
									if (result?.bool && result.targets?.length) {
										current.line(result.targets);
										const target = result.targets[0];
										await target.damage(current);
									}
								}
							}
						};
						await func(player, link);
						const result = await target
							.chooseButton(
								[
									"冲司：选择一项执行",
									[
										[
											["sha", "使用一张【杀】"],
											["discard", "弃置两张手牌"],
											["damage", "对自己或装备【六龙骖驾】的角色造成1点伤害"],
										],
										"textbutton",
									],
								],
								true
							)
							.set("filterButton", button => {
								const player = get.player();
								switch (button.link) {
									case "sha": {
										return player.hasUsableCard("sha", "use");
									}
									case "discard": {
										return player.countDiscardableCards(player, "h") > 1;
									}
									default: {
										return true;
									}
								}
							})
							.set("ai", button => {
								const player = get.player();
								switch (button.link) {
									case "sha": {
										const card = get.autoViewAs({ name: "sha" }, "unsure");
										return player.getUseValue(card);
									}
									case "discard": {
										return 2 * get.effect(player, { name: "guohe_copy", position: "h" }, player, player);
									}
									default: {
										const targets = game.filterPlayer(current => {
												return current == player || Boolean(current.getEquip("cz_liulongcanjia"));
											}),
											getE = current => get.damageEffect(current, player, player);
										return getE(targets.maxBy(getE));
									}
								}
							})
							.forResult();
						if (result?.bool && result.links?.length) {
							await func(target, result.links[0]);
						}
					},
				};
			},
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
			damage: {
				charlotte: true,
			},
		},
	},
	mbpeidong: {
		audio: 4,
		logAudio(event) {
			if (typeof event == "number") {
				return `mbpeidong${event}.mp3`;
			}
			return 4;
		},
		enable: "chooseToUse",
		filter(event, player) {
			const filterCard = name => {
					const card = new lib.element.VCard({ name: name, isCard: true });
					return event.filterCard(card, player, event);
				},
				filter = card => card.name == "cz_liulongcanjia";
			if (filterCard("sha") && player.canMoveCard(false, true, player, player.getNext(), filter, false)) {
				return true;
			}
			if (
				filterCard("shan") &&
				game.hasPlayer(current => {
					return current != player && current.getGainableCards(player, "ej", filter).length > 0;
				})
			) {
				return true;
			}
			if (
				filterCard("tao") &&
				(() => {
					if (player.countCards("h", filter)) {
						return true;
					}
					return get.cardPile2(filter);
				})()
			) {
				return true;
			}
			if (
				filterCard("jiu") &&
				(() => {
					if ("addedLiulong" in _status) {
						return false;
					}
					return player.canEquip("cz_liulongcanjia", true);
				})()
			) {
				return true;
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				const filterCard = name => {
						const card = new lib.element.VCard({ name: name, isCard: true });
						return event.filterCard(card, player, event);
					},
					filter = card => card.name == "cz_liulongcanjia";
				if (filterCard("sha") && player.canMoveCard(false, true, player, player.getNext(), filter, false)) {
					list.add(["basic", "", "sha"]);
				}
				if (
					filterCard("shan") &&
					game.hasPlayer(current => {
						return current != player && current.getGainableCards(player, "ej", filter).length > 0;
					})
				) {
					list.add(["basic", "", "shan"]);
				}
				if (
					filterCard("tao") &&
					(() => {
						if (player.countCards("h", filter)) {
							return true;
						}
						return get.cardPile2(filter);
					})()
				) {
					list.add(["basic", "", "tao"]);
				}
				if (
					filterCard("jiu") &&
					(() => {
						if ("addedLiulong" in _status) {
							return false;
						}
						return player.canEquip("cz_liulongcanjia", true);
					})()
				) {
					list.add(["basic", "", "jiu"]);
				}
				const dialog = ui.create.dialog("辔东", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				const card = new lib.element.VCard({ name: button.link[2], isCard: true });
				return get.player().getUseValue(card);
			},
			prompt(links, player) {
				const name = links[0][2];
				switch (name) {
					case "sha": {
						return `将【六龙骖驾】从装备区移至下家，视为使用【杀】`;
					}
					case "shan": {
						return `从其他角色场上获得【六龙骖驾】，视为使用【闪】`;
					}
					case "tao": {
						return `将【六龙骖驾】从手牌或牌堆亮出，视为使用【桃】`;
					}
					default: {
						return `将【六龙骖驾】从游戏外置入宝物，视为使用【酒】`;
					}
				}
			},
			backup(links, player) {
				const name = links[0][2];
				return get.copy(get.info(`mbpeidong_${name}`));
			},
		},
		hiddenCard(player, name) {
			const filterCard = card => card == name,
				filter = card => card.name == "cz_liulongcanjia";
			if (filterCard("sha") && player.canMoveCard(false, true, player, player.getNext(), filter, false)) {
				return true;
			}
			if (
				filterCard("shan") &&
				game.hasPlayer(current => {
					return current != player && current.getGainableCards(player, "ej", filter).length > 0;
				})
			) {
				return true;
			}
			if (
				filterCard("tao") &&
				(() => {
					if (player.countCards("h", filter)) {
						return true;
					}
					return get.cardPile2(filter);
				})()
			) {
				return true;
			}
			if (
				filterCard("jiu") &&
				(() => {
					if ("addedLiulong" in _status) {
						return false;
					}
					return player.canEquip("cz_liulongcanjia", true);
				})()
			) {
				return true;
			}
		},
		ai: {
			order: 6,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
			save: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				const filter = card => card.name == "cz_liulongcanjia";
				switch (tag) {
					case "respondSha": {
						return player.canMoveCard(false, true, player, player.getNext(), filter, false);
					}
					case "respondShan": {
						return game.hasPlayer(current => {
							return current != player && current.getGainableCards(player, "ej", filter).length > 0;
						});
					}
					default: {
						if (player.countCards("h", filter) || get.cardPile2(filter)) {
							return true;
						}
						if ("addedLiulong" in _status) {
							return false;
						}
						return player.canEquip("cz_liulongcanjia", true);
					}
				}
			},
		},
		subSkill: {
			backup: {},
			use: {
				async precontent(event, trigger, player) {
					event.result._apply_args = { addSkillCount: false };
					player.popup(event.result.card.name, "metal");
					await game.delayx();
				},
				filterCard: () => false,
				prompt: "请选择【杀】的目标",
				selectCard: -1,
				log: false,
			},
			sha: {
				viewAs: {
					name: "sha",
					isCard: true,
				},
				popname: true,
				filterCard: () => false,
				selectCard: -1,
				log: false,
				async precontent(event, trigger, player) {
					player.logSkill("mbpeidong", null, null, null, [1]);
					const target = player.getNext();
					if (!target?.isIn()) {
						return;
					}
					const cards = player.getCards("e", card => card.name == "cz_liulongcanjia" && target.canEquip(card));
					if (cards.length) {
						const result =
							cards.length > 1
								? await player
										.chooseButton(["将一张【六龙骖驾】移动至下家", cards], true)
										.set("ai", button => {
											return Math.random();
										})
										.forResult()
								: {
										bool: true,
										links: cards,
									};
						if (result?.bool && result.links?.length) {
							const next = game.createEvent("moveCard");
							next.player = player;
							next.targets = [player, target];
							next.card = result.links[0];
							next.setContent(async (event, trigger, playerx) => {
								const {
									card,
									targets: [player, target],
								} = event;
								game.log(player, "的", card, "被移动给了", target);
								if (player.getCards("e").includes(card)) {
									if (!card.cards?.length) {
										target.removeVirtualEquip(card);
									} else {
										player.$give(card.cards, target, false);
									}
									await target.equip(card);
								}
								event.result = {
									bool: true,
									card: card,
									position: "e",
									targets: [player, target],
								};
								await game.delay();
							});
							await next;
						}
					}
				},
			},
			shan: {
				filterTarget(_1, player, target) {
					if (target == player) {
						return false;
					}
					if (!target.countCards("ej", card => card.name == "cz_liulongcanjia")) {
						return false;
					}
					let event = _status.event,
						evt = event;
					if (event._backup) {
						evt = event._backup;
					}
					const card = new lib.element.VCard({ name: "shan", isCard: true });
					return evt.filterCard(card, player, event);
				},
				log: false,
				async content(event, trigger, player) {
					player.logSkill("mbpeidong", null, null, null, [2]);
					const { target } = event;
					const cards = target.getGainableCards(player, "ej", card => card.name == "cz_liulongcanjia");
					if (cards.length) {
						if (cards.length > 1) {
							await player.gainPlayerCard("ej", true, target).set("filterButton", button => button.link.name == "cz_liulongcanjia");
						} else {
							await player.gain(cards, target, "giveAuto", "bySelf");
						}
					}
					const evt = event.getParent(2),
						card = { name: "shan", isCard: true };
					if (!evt) {
						return;
					}
					game.broadcastAll(card => {
						lib.skill.mbpeidong_use.viewAs = card;
						lib.skill.mbpeidong_use.prompt = `选择${get.translation(card)}的目标`;
					}, card);
					evt.set("_backupevent", "mbpeidong_use");
					evt.backup("mbpeidong_use");
					evt.set("openskilldialog", `选择${get.translation(card)}的目标`);
					evt.set("norestore", true);
					evt.set("custom", {
						add: {},
						replace: { window() {} },
					});
					evt.goto(0);
				},
				ai: {
					result: {
						player: 2,
						target: -1,
					},
				},
			},
			tao: {
				filterCard(card, player, target) {
					return card.name == "cz_liulongcanjia";
				},
				selectCard() {
					const player = get.player(),
						cards = player.getCards("h", card => card.name == "cz_liulongcanjia");
					let event = _status.event,
						evt = event;
					if (event._backup) {
						evt = event._backup;
					}
					const tao = new lib.element.VCard({ name: "tao", isCard: true });
					if (evt.filterCard(tao, player, event) && !cards.length) {
						return -1;
					}
					return 1;
				},
				log: false,
				lose: false,
				discard: false,
				check(card) {
					return 1;
				},
				async content(event, trigger, player) {
					player.logSkill("mbpeidong", null, null, null, [3]);
					const filter = card => card.name == "cz_liulongcanjia";
					if (event.cards?.length) {
						await player.lose(event.cards, ui.ordering);
						player.$throw(event.cards, 1000);
						await player.showCards(event.cards, get.translation(player) + "发动了【辔东】", true);
					} else {
						const card = get.cardPile2(filter);
						if (card) {
							await game.cardsGotoOrdering(card);
							await player.showCards([card], get.translation(player) + "发动了【辔东】", true);
						}
					}
					const evt = event.getParent(2),
						card = { name: "tao", isCard: true };
					if (!evt) {
						return;
					}
					game.broadcastAll(card => {
						lib.skill.mbpeidong_use.viewAs = card;
						lib.skill.mbpeidong_use.prompt = `选择${get.translation(card)}的目标`;
					}, card);
					evt.set("_backupevent", "mbpeidong_use");
					evt.backup("mbpeidong_use");
					evt.set("openskilldialog", `选择${get.translation(card)}的目标`);
					evt.set("norestore", true);
					evt.set("custom", {
						add: {},
						replace: { window() {} },
					});
					evt.goto(0);
				},
			},
			jiu: {
				viewAs: {
					name: "jiu",
					isCard: true,
				},
				popname: true,
				filterCard: () => false,
				selectCard: -1,
				log: false,
				manualConfirm: true,
				async precontent(event, trigger, player) {
					player.logSkill("mbpeidong", null, null, null, [4]);
					game.broadcastAll(() => {
						_status.addedLiulong = true;
					});
					const card = game.createCard2("cz_liulongcanjia", "heart", 13);
					if (player.canEquip(card, true)) {
						player.$gain2(card, false);
						await player.equip(card);
					}
				},
			},
		},
	},
	cz_liulongcanjia_skill: {
		equipSkill: true,
		mod: {
			globalFrom(from, to, distance) {
				const num = game.countPlayer(current => current.countCards("ej", card => get.number(card) == 13));
				return distance - num;
			},
			globalTo(from, to, distance) {
				const num = game.countPlayer(current => current.countCards("ej", card => get.number(card) == 13));
				return distance + num;
			},
		},
	},
};

export const translate = {
	mb_caozhi: "御曹植",
	mb_caozhi_prefix: "御",
	mbchongsi: "冲司",
	mbchongsi_info: `出牌阶段，若你本轮未选择过最后一项，你可选择一名其他角色并执行一项，然后令其选择一项执行：1.使用一张【杀】；2.弃置两张手牌；3.对自己或装备${get.poptip("cz_liulongcanjia")}的角色造成1点伤害。`,
	mbpeidong: "辔东",
	mbpeidong_info: `你可按以下方式操作${get.poptip("cz_liulongcanjia")}并视为使用对应牌：【杀】，从装备区移动至下家；【闪】，从其他角色场上获得；【桃】，从手牌或牌堆中亮出；【酒】，从游戏外置入宝物栏。`,
	cz_liulongcanjia_skill: "六龙骖驾",
	cz_liulongcanjia_skill_info: "你计算与其他角色的距离-X，其他角色计算与你的距离+X（X为所有角色场上点数为K的牌数）。",
	"#mbchongsi1": " 仆夫早严驾，吾行将远游。",
	"#mbchongsi2": " 远游欲何之，吴国为我仇。",
	"#mbpeidong1": " 扶桑之所出，乃在朝阳溪。",
	"#mbpeidong2": " 中心陵苍昊，布叶盖天涯。",
	"#mbpeidong3": " 日出登东干，既夕没西枝。",
	"#mbpeidong4": " 愿得纤阳辔，回日使东驰。",
	"#mb_caozhi:die": " 闲居非吾志，甘心赴国忧。",
};

export const characterTitle = {
	mb_caozhi: "行驰道中",
};

export const rank = "am";

export const rarity = "epic";
