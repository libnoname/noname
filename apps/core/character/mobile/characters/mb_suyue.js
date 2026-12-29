import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_suyue: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zhudian"],
	},
};

export const skill = {
	//苏越
	zhudian: {
		getCards(player) {
			return player.getCards("he").addArray(game.filterPlayer(current => current.hasExpansions("zhudian")).flatMap(current => current.getExpansions("zhudian")));
		},
		getNum(player) {
			return [1, 5, 9, 13].filter(num => player.countExpansions("zhudian") >= num).length;
		},
		getMin(player) {
			const expansions = player.getExpansions("zhudian");
			if (!expansions.length) {
				return Infinity;
			}
			return Math.min(...expansions.map(card => get.number(card)));
		},
		effect(target) {
			target.removeAdditionalSkill("zhudian");
			if (target.countExpansions("zhudian") >= 1) {
				if (!target.hasSkill("luocai")) {
					target.addSkills("luocai");
				}
			} else if (target.hasSkill("luocai")) {
				target.removeSkills("luocai");
			}
			if (!game.online && target.countExpansions("zhudian") >= 13) {
				const winners = target.getFriends(true, true);
				const won = winners.includes(game.me._trueMe || game.me);
				if (!_status.connectMode) {
					game.over(won);
					return;
				}
				// game.over 会逐个判定客机胜负，本次结算按集齐“筑殿”牌的角色所在阵营判定。
				const checkOnlineResult = game.checkOnlineResult;
				try {
					game.checkOnlineResult = current => winners.includes(current);
					game.over(won);
				} finally {
					game.checkOnlineResult = checkOnlineResult;
				}
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + game.countPlayer(current => current.hasSkill("luocai"));
			},
		},
		locked: false,
		derivation: "luocai",
		audio: 6,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.hasCards("he") ||
				game.hasPlayer(current => current.hasExpansions("zhudian")) ||
				game.hasPlayer(current => {
					const expansions = current.getExpansions("zhudian");
					if (!expansions.length) {
						return true;
					}
					const min = Math.min(...expansions.map(card => get.number(card)));
					const cards = get.info("zhudian").getCards(player);
					return cards.some(card => !expansions.includes(card) && get.number(card) < min);
				})
			);
		},
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog(
					`筑殿：请选择一项`,
					[
						[
							["recast", "重铸自己的牌或一名角色的“筑殿”牌"],
							["put", "放置“筑殿”牌"],
						],
						"textbutton",
					],
					"hidden"
				);
				return dialog;
			},
			filter(button, player) {
				const link = button.link;
				if (link == "recast") {
					return player.hasCards("he") || game.hasPlayer(current => current.hasExpansions("zhudian"));
				}
				return game.hasPlayer(current => {
					const expansions = current.getExpansions("zhudian");
					if (!expansions.length) {
						return true;
					}
					const min = Math.min(...expansions.map(card => get.number(card)));
					const cards = get.info("zhudian").getCards(player);
					return cards.some(card => !expansions.includes(card) && get.number(card) < min);
				});
			},
			check(button) {
				const link = button.link;
				const player = get.player();
				if (link == "put") {
					if (
						game.hasPlayer(current => {
							const att = get.attitude(player, current);
							if (att <= 0) {
								return false;
							}
							const min = get.info("zhudian").getMin(current);
							const hs = player.countCards("he", card => get.number(card) < min);
							return hs >= 2;
						})
					) {
						return 10;
					}
					return 0;
				} else {
					if (
						game.hasPlayer(current => {
							const expansions = current.getExpansions("zhudian");
							if (!expansions.length) {
								return false;
							}
							const att = get.attitude(player, current);
							if (expansions.some(card => get.number(card) < 5) && att > 0) {
								return true;
							}
							if (expansions.some(card => get.number(card) >= 5) && att < 0) {
								return true;
							}
							return false;
						})
					) {
						return 9;
					}
					if (player.countCards("he") && player.countExpansions("zhudian") >= 5) {
						return 7;
					}
					return 0;
				}
			},
			backup(links, player) {
				return get.copy(lib.skill[`zhudian_${links[0]}`]);
			},
			prompt(links, player) {
				return `###筑殿###${lib.skill[`zhudian_${links[0]}`].prompt()}`;
			},
		},
		init(player, skill) {
			game.filterPlayer().forEach(current => lib.skill[skill].effect(current));
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		group: ["zhudian_draw", "zhudian_buff"],
		subSkill: {
			draw: {
				audio: "zhudian",
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				locked: false,
				filter(event, player) {
					return !event.numFixed && game.hasPlayer(current => current.hasSkill("luocai"));
				},
				async content(event, trigger) {
					trigger.num += game.countPlayer(current => current.hasSkill("luocai"));
				},
			},
			buff: {
				audio: "zhudian",
				trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
				getIndex(event, player, name) {
					const targets = [];
					if (event.name == "addToExpansion") {
						if (event.gaintag.includes("zhudian")) {
							targets.add(event.player);
						}
					}
					if (event.name == "lose" && event.getlx !== false) {
						if (Object.values(event.gaintag_map).flat().includes("zhudian")) {
							targets.add(event.player);
						}
					}
					game.checkGlobalHistory("cardMove", evt => {
						if (evt.name != "lose" || event != evt.getParent()) {
							return false;
						}
						if (Object.values(evt.gaintag_map).flat().includes("zhudian")) {
							targets.add(evt.player);
						}
					});
					return targets.sortBySeat();
				},
				filter(event, player, name, target) {
					return target?.isIn();
				},
				firstDo: true,
				forced: true,
				popup: false,
				locked: false,
				async content(event, trigger, player) {
					const target = event.indexedData;
					lib.skill.zhudian.effect(target);
				},
			},
			backup: {},
			recast: {
				audio: "zhudian",
				filterCard: () => false,
				selectCard: -1,
				prompt(event) {
					return "你可以重铸任意张点数不同的牌或一名角色的任意张“筑殿”牌";
				},
				async content(event, trigger, player) {
					if (!player.hasCards("he") && !game.hasPlayer(current => current.hasExpansions("zhudian"))) {
						return;
					}
					let result = await player
						.chooseCardTarget({
							prompt: "你可以重铸任意张点数不同的牌或一名角色的任意张“筑殿”牌",
							complexCard: true,
							forced: true,
							filterCard(card, player) {
								if (!player.canRecast(card)) {
									return false;
								}
								return !ui.selected.cards.reduce((list, card) => list.add(get.number(card, player)), []).includes(get.number(card, player));
							},
							position: "he",
							selectCard: [0, Infinity],
							filterTarget(card, player, target) {
								return target.hasExpansions("zhudian");
							},
							selectTarget: [0, 1],
							filterOk() {
								return (ui.selected.cards.length > 0) ^ (ui.selected.targets.length > 0);
							},
							ai1(card) {
								const player = get.player();
								const enemies = game.filterPlayer(current => get.attitude(player, current) < 0 && current.hasExpansions("zhudian"));
								if (enemies.length) {
									return 0;
								}
								if (player.countExpansions("zhudian") >= 5) {
									return 8 - get.value(card);
								}
								return 6 - get.value(card);
							},
							ai2(target) {
								const player = get.player();
								if (ui.selected.cards.length) {
									return 0;
								}
								const enemies = game.filterPlayer(current => get.attitude(player, current) < 0 && current.hasExpansions("zhudian")).sort((a, b) => b.countExpansions("zhudian") - a.countExpansions("zhudian"));
								if (enemies.length) {
									if (!enemies.includes(target)) {
										return 0;
									}
									return 1 / (enemies.indexOf(target) + 1);
								}
								if (target == player && player.getExpansions("zhudian").some(card => get.number(card) <= 5)) {
									return 10;
								}
								return target.countExpansions("zhudian");
							},
						})
						.forResult();
					if (result?.cards?.length) {
						const { cards } = result;
						await player.recast(cards);
						const num = get.info("zhudian").getNum(player);
						await player.draw(num);
					} else if (result?.targets?.length) {
						const [target] = result.targets;
						const cards = target.getExpansions("zhudian");
						if (!cards.length) {
							return;
						}
						result = await player
							.chooseButton([`筑殿：请选择重铸${get.translation(target)}的任意张“筑殿”牌`, cards], true, "allowChooseAll", [1, Infinity])
							.set("ai", button => {
								const { player, target } = get.event();
								const link = button.link;
								const att = get.attitude(player, target);
								if (att > 0) {
									const cards = target.getExpansions("zhudian").sort((a, b) => get.number(a) - get.number(b));
									if (cards.length > 5) {
										if (cards.slice(0, cards.length - 5).includes(link)) {
											return 1;
										}
										return 0;
									}
									if (ui.selected.buttons.length) {
										return 0;
									}
									return link == cards[0] ? 1 : 0;
								}
								return 1;
							})
							.set("target", target)
							.forResult();
						if (result?.bool) {
							await target.recast(result.links);
						}
						const num = get.info("zhudian").getNum(target);
						await player.draw(num);
					}
				},
			},
			put: {
				audio: "zhudian",
				filterCard: () => false,
				selectCard: -1,
				prompt(event) {
					return "你可以将任意张点数不同的牌或“筑殿”牌置于一名角色的武将牌上（须小于该角色所有“筑殿”牌的点数）";
				},
				async content(event, trigger, player) {
					const dialog = [],
						map = new Map();
					const cards = get.info("zhudian").getCards(player);
					dialog.push("筑殿：请选择你要放置的牌和角色");
					if (player.hasCards("h")) {
						dialog.addArray(['<div class="text center">你的手牌</div>', player.getCards("h")]);
					}
					if (player.hasCards("e")) {
						dialog.addArray(['<div class="text center">你的装备</div>', player.getCards("e")]);
					}
					game.filterPlayer(current => current.hasExpansions("zhudian"))
						.sortBySeat(player)
						.forEach(current => {
							map.set(current, current.getExpansions("zhudian"));
							dialog.addArray([`<div class="text center">${player == current ? "你" : get.translation(current)}的“筑殿”牌</div>`, current.getExpansions("zhudian")]);
						});
					const targets = game.filterPlayer(current => {
						const min = get.info("zhudian").getMin(current);
						return cards.some(card => !current.getExpansions("zhudian").includes(card) && get.number(card) < min);
					});
					const forced = targets.length > 0;
					if (!forced) {
						return;
					}
					const next = player.chooseButtonTarget({
						createDialog: dialog,
						complexSelect: true,
						map,
						cards,
						forced: true,
						filterButton(button) {
							const { player, map } = get.event();
							const link = button.link;
							if (ui.selected.buttons.length) {
								const card = ui.selected.buttons[0].link;
								if (ui.selected.buttons.some(btn => get.number(btn.link) == get.number(link))) {
									return false;
								}
								if (get.owner(link) !== get.owner(card)) {
									return false;
								}
								if (get.position(link) !== get.position(card)) {
									if ("he".includes(get.position(link)) && "he".includes(get.position(card))) {
										return true;
									}
									return false;
								}
								return true;
							}
							return game.hasPlayer(current => {
								const min = get.info("zhudian").getMin(current);
								return get.number(link) < min;
							});
						},
						selectButton: [1, Infinity],
						filterTarget(card, player, target) {
							const expansions = target.getExpansions("zhudian");
							if (!expansions.length) {
								return true;
							}
							const min = Math.min(...expansions.map(card => get.number(card)));
							return ui.selected.buttons.every(button => get.number(button.link) < min);
						},
						canHidden: true,
						processAI() {
							const { player, map, cards, targets: targetsx } = get.event();
							const targets = game.filterPlayer().sortBySeat(player);
							const sources = [];
							const he = player.getCards("he");
							if (he.length) {
								sources.push({ owner: player, cards: he, type: "he" });
							}
							for (const [owner, cards] of map) {
								sources.push({ owner, cards, type: "x" });
							}
							let best = null;
							for (const target of targets) {
								const expansions = target.getExpansions("zhudian");
								const min = get.info("zhudian").getMin(target);
								for (const source of sources) {
									// 按点数分组，不重复点数
									const numberMap = new Map();
									for (const card of source.cards) {
										const number = get.number(card);
										if (!(number < min)) {
											continue;
										}
										if (!numberMap.has(number)) {
											numberMap.set(number, []);
										}
										numberMap.get(number).push(card);
									}
									if (!numberMap.size) {
										continue;
									}
									const sourceAttitude = source.type === "x" ? get.attitude(player, source.owner) : 0;
									const links = [];
									// 每个点数只选择一张最合适的牌
									for (const [number, candidates] of numberMap) {
										let bestCard = null;
										let bestCardScore = -Infinity;
										for (const card of candidates) {
											const value = get.value(card, player);
											let score;
											if (source.type === "he") {
												// 自己的牌：价值越低越优先
												score = -value;
											} else if (sourceAttitude < 0) {
												// 敌方的牌：价值越高越优先
												score = value;
											} else {
												// 友方的牌：价值越低越优先
												score = -value;
											}
											if (score > bestCardScore) {
												bestCardScore = score;
												bestCard = card;
											}
										}
										if (bestCard) {
											links.push(bestCard);
										}
									}
									if (!links.length) {
										continue;
									}
									// 按点数排序
									links.sort((a, b) => get.number(a) - get.number(b));
									// 放置牌数越多，通常收益越高
									const countScore = links.length * 8;
									// 目标角色态度
									const targetScore = get.attitude(player, target) * 2;
									// 来源角色态度
									const sourceScore = source.type === "x" ? -sourceAttitude * 1.5 : 0;
									// cost
									let cardCost = 0;
									for (const card of links) {
										const value = get.value(card, player);
										if (source.type === "he") {
											cardCost += value * 0.5;
										} else if (sourceAttitude >= 0) {
											cardCost += value * 0.3;
										}
									}
									const totalScore = countScore + targetScore + sourceScore - cardCost;
									if (!best || totalScore > best.score) {
										best = { score: totalScore, links, target };
									}
								}
							}
							if (!best) {
								const target = targetsx.sort((a, b) => get.attitude(player, b) - get.attitude(player, a))[0];
								const min = get.info("zhudian").getMin(target);
								const links = cards.filter(card => !target.getExpansions("zhudian").includes(card) && get.number(card) < min).randomGets(1);
								return { bool: true, links, targets: [target] };
							}
							return { bool: true, links: best.links, targets: [best.target] };
						},
					});
					next.set(
						"targetprompt2",
						next.targetprompt2.concat([
							target => {
								if (!target.classList.contains("selectable")) {
									return false;
								}
								const min = get.info("zhudian").getMin(target);
								if (min === Infinity) {
									return "随便放";
								}
								return `最小为${min}`;
							},
						])
					);
					const result = await next.forResult();
					if (result?.bool && result.links?.length && result.targets?.length) {
						const target = result.targets[0];
						const next = target.addToExpansion(result.links, "give", player);
						next.gaintag.add("zhudian");
						await next;
						const num = get.info("zhudian").getNum(target);
						await player.draw(num);
					}
				},
			},
		},
	},
	luocai: {
		getNum: player => (player.countExpansions("zhudian") >= 5 && game.hasPlayer(current => current.hasSkill("zhudian")) ? 5 : 3),
		audio: 2,
		enable: "phaseUse",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (event.name == "damage") {
				if (!game.hasPlayer(current => current.hasSkill("zhudian"))) {
					return false;
				}
				return player.countExpansions("zhudian") >= 9 && player.getRoundHistory("damage").indexOf(event) == 0;
			}
			return !player.hasMark("luocai_used");
		},
		prompt: (event, player) => (event.name === "chooseToUse" ? get.info("luocai").prompt2(event, player) : get.prompt("luocai")),
		prompt2(event, player) {
			const num = get.info("luocai").getNum(player);
			return `你可以亮出牌堆顶的${get.cnNumber(num)}张牌，获得其中条件的牌。`;
		},
		async content(event, trigger, player) {
			if (!trigger) {
				player.addTempSkill("luocai_used", "phaseUseAfter");
				player.addMark("luocai_used", 1, false);
			}
			const expansions = player.getExpansions("zhudian");
			const num = get.info("luocai").getNum(player);
			const cards = get.cards(num);
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards, `${get.translation(player)}发动了【罗材】`);
			const gains = cards.filter(card => {
				return expansions.some(cardx => [...get.translation(card.name)].containsSome(...get.translation(cardx.name)) || get.number(card) == get.number(cardx));
			});
			if (gains.length) {
				await player.gain(gains, "gain2");
			}
		},
		ai: {
			combo: "zhudian",
			order: 5,
			result: { player: 1 },
		},
		subSkill: { used: { charlotte: true, onremove: true } },
	},
};

export const translate = {
	mb_suyue: "手杀苏越",
	mb_suyue_prefix: "手杀",
	zhudian: "筑殿",
	zhudian_info: `①出牌阶段限一次，你可以选择一项：1.重铸任意张点数不同的牌；2.重铸一名角色的任意张“筑殿”牌；3.将任意张点数不同的牌置于一名角色的武将牌上（须小于该角色所有“筑殿”牌的点数）。然后你摸选项目标已激活的“筑殿”效果数张牌。②你的手牌上限与摸牌数+X（X为场上拥有${get.poptip("luocai")}的角色数）。③有“筑殿”牌的角色按其“筑殿”牌数获得以下效果：1.获得${get.poptip("luocai")}；5.${get.poptip("luocai")}亮出牌数改为5；9.${get.poptip("luocai")}在其每轮首次受到伤害后也可发动；13.其所在阵营获得游戏胜利。`,
	luocai: "罗材",
	luocai_info: "出牌阶段限一次，你可以亮出牌堆顶的三张牌，获得其中满足至少一项的牌：1.牌名中含有与任意“筑殿”牌名相同的字；2.点数与任意“筑殿”牌点数相同。",
	"#zhudian1": "莫言成材无木，四海必有栋梁！",
	"#zhudian2": "待吾灵机一动，构思便成矣。",
	"#zhudian3": "不打肇始之基，怎建九层之台？",
	"#zhudian4": "越还有构思，魏王尽可放心！",
	"#zhudian5": "吾已思尽人巧，何须神斧天工？",
	"#zhudian6": "借问天上宫阙，不知此景何间？",
	"#luocai1": "凡构屋之制，当以木为主。",
	"#luocai2": "吾观世间工巧，无木则必不可行矣。",
	"#mb_suyue:die": "兴建无功，莫非乃我巧思不精……",
};

export const characterTitle = {
	mb_suyue: "建始承梁",
};

export const rank = "bm";

export const rarity = "rare";
