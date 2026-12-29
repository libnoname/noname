import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_chentai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbdengxian", "sbzhejian"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//谋陈泰
	sbdengxian: {
		audio: 2,
		enable: "chooseToUse",
		usable(skill, player) {
			return 1 + player.countMark("sbdengxian_count");
		},
		filter(event, player) {
			if (!player.countCards("e")) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] !== "basic" || player.getStorage("sbdengxian_round").includes(info[2])) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic" || player.getStorage("sbdengxian_round").includes(info[2])) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("登险", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: true,
					audio: "sbdengxian",
					popname: true,
					check(card) {
						return 10 - get.value(card);
					},
					position: "e",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						player
							.when({
								player: ["useCardAfter"],
							})
							.filter(evt => evt.getParent() === event.getParent())
							.then(async (event, trigger, player) => {
								const bool1 = player.isDamaged();
								const bool2 = trigger.targets?.some(target => !target.isDamaged());
								if (bool1) {
									player.line(trigger.targets);
									await player.gainMultiple(trigger.targets.sortBySeat(), "he");
								}
								if (bool2) {
									player.addTempSkill("sbdengxian_count");
									player.addMark("sbdengxian_count", 1, false);
								}
								if (bool1 && bool2) {
									player.popup("乘势");
									const cards = [];
									game.checkGlobalHistory("cardMove", evt => {
										if (evt.name === "lose" && evt.position === ui.discardPile) {
											cards.addArray(evt.cards.filterInD("d"));
										}
										if (evt.name === "cardsDiscard" && !get.info("dcfuxue").isUse(evt)) {
											cards.addArray(evt.cards.filterInD("d"));
										}
									});
									if (cards.some(card => player.canEquip(card, true))) {
										const card = cards.filter(card => player.canEquip(card, true)).randomGet();
										await player.gain({ cards: [card], animate: "gain2" });
										if (player.getCards("h").includes(card)) {
											await player.chooseUseTarget({ card, forced: true });
										}
									} else {
										player.popup("杯具");
									}
								}
							});
						player.logSkill("sbdengxian");
						player.addTempSkill("sbdengxian_round", "roundStart");
						player.markAuto("sbdengxian_round", [event.result.card.name]);
					},
				};
			},
			prompt(links, player) {
				return `将一张装备区内的牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name) || player.getStorage("sbdengxian_round").includes(name)) {
				return false;
			}
			const type = get.type(name);
			return type === "basic" && player.countCards("e");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (!player.countCards("e")) {
					return false;
				}
				if (tag === "respondSha" && player.getStorage("sbdengxian_round").includes("sha")) {
					return false;
				}
				if (tag === "respondShan" && player.getStorage("sbdengxian_round").includes("shan")) {
					return false;
				}
			},
			order: 7,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
			count: { charlotte: true, onremove: true },
			round: { charlotte: true, onremove: true },
		},
	},
	sbzhejian: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "watar",
		enable: "phaseUse",
		filter(event, player) {
			return player.countDiscardableCards(player, "h", card => get.type(card) === "basic");
		},
		filterCard(card, player) {
			return get.type(card) === "basic" && lib.filter.cardDiscardable(card, player, "sbzhejian");
		},
		selectCard: -1,
		filterTarget: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill(`${event.name}_effect`);
			player.markAuto(`${event.name}_effect`, [event.target]);
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target: -1,
			},
		},
		subSkill: {
			used: { charlotte: true },
			effect: {
				mark: true,
				charlotte: true,
				intro: {
					content: "已标记$",
				},
				trigger: {
					global: ["useCardToPlayered", "dying"],
				},
				filter(event, player) {
					if (event.name === "dying") {
						return player.getStorage("sbzhejian_effect").includes(event.player);
					}
					if (!player.getStorage("sbzhejian_effect").includes(event.target) || player.hasSkill("sbzhejian_used")) {
						return false;
					}
					const target = game.findPlayer(current => current.getSeatNum() === 1);
					if (!target?.isIn() || !event.target?.isIn()) {
						return false;
					}
					const history = event.player.getHistory("useCard");
					const index = history.indexOf(event.getParent());
					if (index > 0) {
						return history[index - 1]?.targets?.includes(event.target);
					}
					return false;
				},
				async cost(event, trigger, player) {
					if (trigger.name === "dying") {
						event.result = {
							bool: true,
						};
					} else {
						const player2 = trigger.player;
						const target = trigger.target;
						const one = game.findPlayer(current => current.getSeatNum() === 1);
						const list = [];
						const choiceList = [`对${get.translation(target)}造成1点伤害`, `令${get.translation(one)}摸两张牌`];
						if (target?.isIn()) {
							list.push("选项一");
						} else {
							choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
						}
						if (one?.isIn()) {
							list.push("选项二");
						} else {
							choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
						}
						if (!list.length) {
							return;
						}
						const result =
							list.length > 1
								? await player2
										.chooseControl({
											controls: list,
											choiceList: choiceList,
											prompt: "谪仙：请选择一项",
											ai() {
												const { player, target, one, controls } = get.event();
												if (get.attitude(player, target) > 0) {
													controls.remove("选项一");
												}
												return controls.slice(0).randomGet();
											},
										})
										.set("one", one)
										.set("target", target)
										.forResult()
								: { control: list[0] };
						if (typeof result?.control === "string") {
							event.result = {
								bool: true,
								cost_data: result.control,
								targets: [player2],
							};
						}
					}
				},
				popup: false,
				async content(event, trigger, player) {
					if (trigger.name === "dying") {
						player.line(trigger.player);
						player.unmarkAuto(event.name, [trigger.player]);
					} else {
						player.addTempSkill("sbzhejian_used");
						const {
							cost_data: link,
							targets: [player2],
						} = event;
						if (link === "选项一") {
							player.line([player2, trigger.target]);
							await trigger.target.damage({ source: player2 });
						} else {
							const one = game.findPlayer(current => current.getSeatNum() === 1);
							player.line([player2, one]);
							await one.draw(2);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	sb_chentai: "谋陈泰",
	sb_chentai_prefix: "谋",
	sbdengxian: "登险",
	sbdengxian_info: `每回合限一次，你可将装备区内的一张牌当做任意不计入次数且本轮未以此法使用过的基本牌使用，此牌结算后：若你已受伤，你获得目标一张牌；若目标未受伤，此技能本回合可发动次数+1。${get.poptip("rule_chengshi")}：你随机获得并使用一张本回合不因使用而进入弃牌堆的装备牌。`,
	sbzhejian: "谪奸",
	sbzhejian_info: "限定技，出牌阶段，你可弃置所有基本牌并选择一名角色。直到其进入濒死状态前，每回合首次有角色连续使用牌指定其为目标后，使用者选择一项：1.对其造成1点伤害；2.令1号位角色摸两张牌。",
};

export const rank = "c";

export const rarity = "junk";
