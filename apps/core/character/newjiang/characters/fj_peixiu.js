import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fj_peixiu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["fjzhitu", "dcfujue"],
		names: "裴|秀",
	},
};

export const skill = {
	//复爵裴秀
	fjzhitu: {
		audio: 2,
		trigger: {
			player: "useCard2",
		},
		filter(event, player) {
			const { card, targets } = event;
			if (!["basic", "trick"].includes(get.type(card)) || lib.skill.xunshi.isXunshi(card)) {
				return false;
			}
			const info = get.info(card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (targets && targets.length == 1) {
				return game.hasPlayer(current => !targets.includes(current) && lib.filter.targetEnabled2(card, player, current) && (get.distance(player, current) == get.distance(player, targets[0]) || (get.distance(player, current) <= 1 && targets.includes(player))));
				//依旧新杀神秘结算：使用牌指定自己为目标时，可以选择与自己距离为1的其他角色为额外目标。
			}
			return false;
		},
		async cost(event, trigger, player) {
			const { card, targets } = trigger;
			const prompt2 = `为${get.translation(card)}增加任意个你与其距离为${!targets.includes(player) ? get.distance(player, targets[0]) : 1}的目标`;
			event.result = await player
				.chooseTarget(
					get.prompt(event.skill),
					(card, player, target) => {
						const { card: cardx, targets } = get.event();
						return !targets.includes(target) && lib.filter.targetEnabled2(cardx, player, target) && (get.distance(player, target) == get.distance(player, targets[0]) || (get.distance(player, target) <= 1 && targets.includes(player)));
					},
					[1, Infinity]
				)
				.set("prompt2", prompt2)
				.set("ai", target => {
					const { card, player } = get.event();
					return get.effect(target, card, player, player);
				})
				.set("card", card)
				.set("targets", targets)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.targets.addArray(event.targets);
			game.log(event.targets, "也成为了", trigger.card, "的目标");
		},
	},
	dcfujue: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			//新杀结算
			//return player.countCards("h") !== 5;
			return true;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const num = player.countCards("h") - 5;
			if (num > 0) {
				await player.chooseToDiscard({ position: "h", selectCard: num, forced: true, allowChooseAll: true });
			} else if (num < 0) {
				await player.draw({ num: -num });
			}
			if (player.canMoveCard()) {
				await player.moveCard();
			}
			const lose = player.hasHistory("lose", evt => evt.getParent(3) == event);
			const bool1 = lose && player.hasHistory("gain", evt => evt.getParent(2) == event);
			const bool2 = game.getGlobalHistory("everything", evt => evt.name == "equip" && evt.player == player && evt.getParent(2) == event).length && lose;
			if (bool1 || bool2) {
				player.addTempSkill(event.name + "_effect");
				player.addMark(event.name + "_effect", 1, false);
				player.addTempSkill(event.name + "_effect2");
			}
		},
		ai: {
			expose: 0.2,
			order(item, player) {
				if (player.countCards("he") > 4) {
					return 0.5;
				}
				return 9;
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect2: {
				charlotte: true,
				mark: true,
				forced: true,
				trigger: { player: "useCard" },
				intro: { content: "使用下一张牌不可被响应" },
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: `本回合计算与其他角色的距离-#`,
				},
				mod: {
					globalFrom(from, to, current) {
						return current - from.countMark("dcfujue_effect");
					},
				},
			},
		},
	},
	//传械马钧
	chuanxie: {
		trigger: { global: "useCard" },
		filter(event, player) {
			return player.getStorage("chuanxie")[0] === get.suit(event.card);
		},
		forced: true,
		async content(event, trigger, player) {
			const [suit, current, gain] = Array.from({ length: 3 }).map((_, num) => player.getStorage("chuanxie")[num]);
			player.unmarkAuto("chuanxie", [suit]);
			player.markAuto("chuanxie", [suit]);
			player.popup(current);
			game.log(player, "将", "#g【传械】", "的首个花色改为了", "#y" + get.translation(current));
			const card = get.cardPile2(card => get.suit(card) === gain);
			if (gain) {
				player.gain(card, "gain2");
			}
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.suit(card) === player.getStorage("chuanxie")[0]) {
					return num + 10;
				}
			},
		},
		group: "chuanxie_init",
		subSkill: {
			init: {
				audio: "chuanxie",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				async content(event, trigger, player) {
					let suits = ["spade", "heart", "diamond", "club"];
					const result = await player
						.chooseButton(
							[
								'###传械：请选择一个花色###<div class="text center">传械花色顺序：' +
									suits
										.slice()
										.map(suit => get.translation(suit))
										.join("|") +
									"</div>",
								[suits.map(i => ["", "", "lukai_" + i]), "vcard"],
							],
							true
						)
						.set("ai", () => 1 + Math.random())
						.forResult();
					if (result.bool) {
						const suitx = result.links[0][2].slice("lukai_".length);
						player.popup(suitx);
						game.log(player, "将", "#g【传械】", "的首个花色改为了", "#y" + get.translation(suitx));
						while (suits[0] !== suitx) {
							const suit = suits[0];
							suits.remove(suit);
							suits.push(suit);
						}
						player.markAuto("chuanxie", suits);
					}
				},
			},
		},
		intro: {
			markcount: suits => get.translation(suits[0]),
			content: suits => "当前顺序：" + suits.map(suit => get.translation(suit)).join("|"),
		},
	},
	yjqiaosi: {
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player) {
			return player.getStorage("chuanxie").length > 2;
		},
		usable: 1,
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt2(event.skill), [[3, 1].map(i => ["", "", "lukai_" + player.getStorage("chuanxie")[i]]), "vcard"]])
				.set("ai", () => 1 + Math.random())
				.forResult();
			if (result.bool) {
				result.cost_data = result.links[0][2].slice("lukai_".length);
			}
			event.result = result;
		},
		async content(event, trigger, player) {
			player.popup(event.cost_data);
			game.log(player, "将", "#g【传械】", "的首个花色改为了", "#y" + get.translation(event.cost_data));
			while (player.getStorage("chuanxie").indexOf(event.cost_data) !== 0) {
				const suit = player.getStorage("chuanxie")[0];
				player.unmarkAuto("chuanxie", [suit]);
				player.markAuto("chuanxie", [suit]);
			}
		},
		ai: { combo: "chuanxie" },
	},
	//奇巧马钧
	yuliao: {
		trigger: { global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter"] },
		filter(event, player) {
			if (player.hasSkill("yuliao_used") || player.getExpansions("yuliao").length >= 8) {
				return false;
			}
			return event.getd()?.someInD("od");
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton(["###" + get.prompt(event.skill) + '###<div class="text center">将其中一张牌置于武将牌上', trigger.getd().filterInD("od")])
				.set("ai", button => get.value(button.link))
				.forResult();
			if (result.bool) {
				result.cards = result.links;
			}
			event.result = result;
		},
		async content(event, trigger, player) {
			player.addTempSkill("yuliao_used", ["phaseBefore", "phaseChange", "phaseAfter"]);
			const next = player.addToExpansion(event.cards, "gain2");
			next.gaintag.add("yuliao");
			await next;
		},
		marktext: "材",
		intro: {
			name2: "材",
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "yuliao_dying",
		subSkill: {
			used: { charlotte: true },
			dying: {
				audio: "yuliao",
				trigger: { player: "dying" },
				filter(event, player) {
					return player.getExpansions("yuliao").length > 0;
				},
				prompt2(event, player) {
					const cards = player.getExpansions("yuliao");
					return "将" + get.translation(cards) + "置入弃牌堆，然后摸" + get.cnNumber(cards.length) + "张牌";
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("yuliao");
					await player.loseToDiscardpile({ cards });
					await player.draw(cards.length);
				},
			},
		},
	},
	qiqiao: {
		enable: "phaseUse",
		filter(event, player) {
			if (player.getExpansions("yuliao").filter(card => ["basic", "trick", "equip"].includes(get.type2(card))).length < 2) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.qiqiao.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.getVCards("e").length;
		},
		chooseButton: {
			dialog(event, player) {
				const [target] = event.result.targets;
				const dialog = ui.create.dialog("奇巧：请选择" + get.translation(target) + "装备区的一张牌和你要移去的“材”");
				dialog.add('<div class="text center">' + get.translation(target) + "的装备区</div>");
				dialog.add([target.getVCards("e"), "vcard"]);
				dialog.add('<div class="text center">你的“材”</div>');
				dialog.add(player.getExpansions("yuliao"));
				return dialog;
			},
			filter(button, player) {
				const bool = Boolean(ui.selected.buttons.length);
				if (bool !== player.getExpansions("yuliao").includes(button.link)) {
					return false;
				}
				return !bool || ["basic", "trick", "equip"].includes(get.type2(button.link));
			},
			check(button) {
				const player = get.player(),
					[target] = get.event().getParent().result.targets;
				return 114514 + get.attitude(player, target) * get.value(button.link.cards || [], target);
			},
			select: 3,
			backup(links, player) {
				return {
					audio: "qiqiao",
					target: get.event().result.targets[0],
					filterTarget(card, player, target) {
						return target === lib.skill.qiqiao_backup.target;
					},
					delay: 0,
					effect: links,
					selectTarget: -1,
					async content(event, trigger, player) {
						const [card, ...lose] = lib.skill.qiqiao_backup.effect;
						await player.loseToDiscardpile(lose);
						const target = event.target,
							types = lose.slice().map(i => get.type2(i)),
							typeList = ["basic", "trick", "equip"];
						target.addSkill("qiqiao_effect");
						const listx = target.storage["qiqiao_effect"].find(list => list[0] === card);
						if (listx) {
							for (let i = 0; i < typeList.length; i++) {
								if (types.includes(typeList[i])) {
									listx[1][i] += lose.filter(j => get.type2(j) === typeList[i]).length;
								}
							}
						} else {
							let list = [0, 0, 0];
							for (let i = 0; i < typeList.length; i++) {
								if (types.includes(typeList[i])) {
									list[i] += lose.filter(j => get.type2(j) === typeList[i]).length;
								}
							}
							target.storage["qiqiao_effect"].push([card, list]);
						}
						target.markSkill("qiqiao_effect");
					},
				};
			},
			prompt(links) {
				const [card, ...lose] = links,
					str = get.translation(get.event().result.targets[0]);
				return (
					"###奇巧：令" +
					str +
					"直到" +
					get.translation(card) +
					'离开装备区前###<span class="text left">' +
					[
						["basic", "使用【杀】的次数上限+1"],
						["trick", "使用锦囊牌不可被响应"],
						["equip", get.translation(card) + "离开装备区后摸两张牌"],
					]
						.filter(list => {
							return lose.map(i => get.type2(i)).includes(list[0]);
						})
						.map(list => "※" + list[1]) +
					"</span>"
				);
			},
		},
		ai: {
			combo: "yuliao",
			order: 10,
			result: {
				player(player, target) {
					if (target.hasSkill("qiqiao_effect")) {
						return 0;
					}
					return get.attitude(player, target) * Math.max(0, ...target.getVCards("e").map(card => (card.cards || []).reduce((sum, i) => sum + get.value(i))));
				},
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				onremove: true,
				init: (player, skill) => (player.storage[skill] = player.storage[skill] || []),
				intro: {
					content(storage) {
						return storage
							.map(map => {
								const [card, list] = map;
								return (
									"※" +
									get.translation(card) +
									"离开装备区前：<br>" +
									[
										[list[0], "使用【杀】的次数上限+" + list[0]],
										[list[1], "使用锦囊牌不可被响应"],
										[list[2], get.translation(card) + "离开装备区后摸" + get.cnNumber(list[2] * 2) + "张牌"],
									]
										.filter(listx => listx[0] > 0)
										.map(listx => "<li>" + listx[1])
										.join("<br>")
								);
							})
							.join("<br>");
					},
				},
				audio: "qiqiao",
				trigger: {
					player: ["useCard", "loseAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					const storage = player.storage["qiqiao_effect"];
					if (!storage?.length) {
						return false;
					}
					if (event.name === "useCard") {
						return get.type2(event.card) === "trick" && storage.some(list => list[1][1] > 0);
					}
					const evt = event.getl(player);
					return evt?.es?.some(card => storage.some(list => evt.vcard_map.get(card)?.cardid === list[0].cardid));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.name === "useCard") {
						player.logSkill(event.name);
						game.log(trigger.card, "不可被响应");
						trigger.directHit.addArray(game.players);
					} else {
						const storage = player.storage[event.name],
							evt = trigger.getl(player);
						const lists = storage.filter(list => evt.es.some(card => evt.vcard_map.get(card)?.cardid === list[0].cardid));
						const sum = lists.reduce((sum, list) => sum + list[1][2] * 2, 0);
						if (sum > 0) {
							player.logSkill(event.name);
							await player.draw(sum);
						}
						player.unmarkAuto(event.name, lists);
						if (!player.storage[event.name].length) {
							player.removeSkill(event.name);
						}
					}
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return (num += player.storage["qiqiao_effect"].reduce((sum, list) => sum + list[1][0], 0));
						}
					},
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						const storage = player.storage["qiqiao_effect"];
						return arg?.card && get.type2(arg.card) === "trick" && storage?.some(list => list[1][1] > 0);
					},
				},
			},
		},
	},
	yanxie: {
		enable: "phaseUse",
		filter(event, player) {
			const cards = player.getExpansions("yuliao").map(i => get.type2(i));
			return cards.length > 1 && cards.length !== cards.unique().length;
		},
		chooseButton: {
			dialog(event, player) {
				const [target] = event.result.targets;
				const dialog = ui.create.dialog("研械：请选择要重铸的“料”");
				dialog.add(player.getExpansions("yuliao"));
				return dialog;
			},
			filter(button) {
				return !ui.selected.buttons.length || get.type2(button.link) === get.type2(ui.selected.buttons[0].link);
			},
			check(button) {
				return 1 + Math.random();
			},
			select: 2,
			backup(links, player) {
				return {
					audio: "yanxie",
					delay: 0,
					effect: links,
					async content(event, trigger, player) {
						const cards = lib.skill.yanxie_backup.effect;
						await player.loseToDiscardpile(cards);
						await player.draw(cards.length);
						const card = get.cardPile2(card => get.type(card) === "equip", "random");
						if (card) {
							await player.gain(card, "gain2");
						}
					},
				};
			},
			prompt(links) {
				return '###研械###<div class="text center">重铸' + get.translation(links) + "，从牌堆中获得一张装备牌</div>";
			},
		},
		ai: {
			combo: "yuliao",
			order: 7,
			result: { player: 1 },
		},
		group: "yanxie_zhijian",
		subSkill: {
			backup: {},
			zhijian: {
				audio: "yanxie",
				inherit: "zhijian",
				prompt: "将一张装备牌置入一名其他角色的装备区",
				async content(event, trigger, player) {
					event.target.equip(event.cards[0]);
				},
				filter(event, player) {
					return player.hasCards("he", { type: "equip" });
				},
				position: "he",
			},
		},
	},
};

export const translate = {
	chuanxie: "传械",
	chuanxie_info: "锁定技。①游戏开始时，你选择一个花色。②一名角色使用〖传械①〗花色时，你将〖传械①〗记录的花色改为下一个花色，然后从牌堆中获得一张再下一个花色的牌（顺序：♠/♥/♣/♦）。",
	yjqiaosi: "巧思",
	yjqiaosi_info: "每回合限一次，当你造成或受到伤害后，你可以将〖传械①〗记录的花色改为上一个或下一个花色。",
	yuliao: "余料",
	yuliao_info: "①每阶段限一次，有牌进入弃牌堆后，你可以将其中一张牌置于武将牌上，称为“材”（至多八张）。②当你进入濒死状态时，你可以将所有“材”置入弃牌堆，然后摸等量的牌。",
	qiqiao: "奇巧",
	qiqiao_info: "出牌阶段，你可以将两张“材”置入弃牌堆并选择一名角色装备区里的一张牌，其根据你移去的“材”获得以下效果直到此牌离开其装备区：基本牌：其使用【杀】的次数上限+1；锦囊牌，其使用锦囊牌不可被响应；装备牌，此牌离开其装备区时其摸两张牌。",
	yanxie: "研械",
	yanxie_info: "出牌阶段。①你可以将两张类别相同的“材”置入弃牌堆并摸等量的牌，然后随机从牌堆中获得一张装备牌。②你可以将一张装备牌置入一名其他角色的装备区中。",
	fj_peixiu: "裴秀",
	fjzhitu: "制图",
	fjzhitu_info: "当你使用基本牌或单目标普通锦囊牌指定唯一目标时，你可以令任意名你与其距离等于你与目标角色距离的角色也成为此牌的目标，若目标角色为你，则改为你可以令任意你与其距离为1的角色也成为此牌的目标。",
	dcfujue: "复爵",
	dcfujue_info: "出牌阶段限一次。你可以将你的手牌调整至五张，然后你可以移动场上一张牌。若你于此流程中获得且失去过牌，本回合你计算与其他角色的距离-1且你下次使用的牌不可被响应。",
	"#fjzhitu1": "辨广轮之度，正彼此之体，远近无所隐其形。",
	"#fjzhitu2": "地有六合，图有六体，可校其经纬。",
	"#dcfujue1": "《周礼》有言，爵分公、侯、伯、子、男。",
	"#dcfujue2": "复五等之爵，明尊卑之序。",
	"#fj_peixiu:die": "这酒，是冷的。",
};

export const characterTitle = {
	fj_peixiu: "玄静守真",
};

export const rank = "bp";

export const rarity = "rare";
