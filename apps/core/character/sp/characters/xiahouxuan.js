import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahouxuan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olhuanfu", "olqingyi", "olzeyue"],
		names: "夏侯|玄",
	},
};

export const skill = {
	//夏侯玄
	olhuanfu: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (player == event.player && !event.isFirstTarget) {
				return false;
			}
			if (event.olhuanfu_map && event.olhuanfu_map[player.playerid]) {
				return false;
			}
			return player.maxHp > 0 && player.countCards("he") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player
				.chooseToDiscard("he", [1, player.maxHp], get.prompt("olhuanfu"), "通过弃牌，预测" + (player == trigger.player ? "你" : get.translation(trigger.player)) + "使用的" + get.translation(trigger.card) + "能造成多少伤害。如果弃置的牌数等于总伤害，则你摸两倍的牌。", "allowChooseAll")
				.set(
					"predict",
					(function () {
						var target = trigger.target;
						if (player == target) {
							if (trigger.targets.length > 1 || player.hasShan() || get.effect(player, trigger.card, trigger.player, player) == 0) {
								return 0;
							}
						} else {
							var target = trigger.target;
							if (trigger.targets.length > 1 || target.mayHaveShan(player, "use")) {
								return 0;
							}
						}
						var num = trigger.getParent().baseDamage;
						var map = trigger.getParent().customArgs,
							id = target.playerid;
						if (map[id]) {
							if (typeof map[id].baseDamage == "number") {
								num = map[id].baseDamage;
							}
							if (typeof map[id].extraDamage == "number") {
								num += map[id].extraDamage;
							}
						}
						if (
							target.hasSkillTag("filterDamage", null, {
								player: trigger.player,
								card: trigger.card,
							})
						) {
							num = 1;
						}
						return num;
					})()
				)
				.set("ai", function (card) {
					var num = _status.event.predict,
						player = _status.event.player;
					if (ui.selected.cards.length >= num) {
						return 0;
					}
					if (
						player.countCards("he", function (card) {
							return get.value(card) < 6 + num;
						}) < num
					) {
						return 0;
					}
					return 6 + num - get.value(card);
				});
			next.logSkill = "olhuanfu";
			const result = await next.forResult();
			if (result.bool) {
				player.addTempSkill("olhuanfu_lottery");
				const evt = trigger.getParent();
				if (!evt.olhuanfu_map) {
					evt.olhuanfu_map = {};
				}
				evt.olhuanfu_map[player.playerid] = result.cards.length;
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name == "sha" && target.hp > 0 && current < 0 && target.countCards("he") > 0) {
						return 0.7;
					}
				},
			},
		},
		subSkill: {
			lottery: {
				audio: "olhuanfu",
				trigger: { global: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					var map = event.olhuanfu_map;
					if (!map || !map[player.playerid]) {
						return false;
					}
					var num = 0;
					event.player.getHistory("sourceDamage", function (evt) {
						if (evt.card == event.card && evt.getParent().type == "card") {
							num += evt.num;
						}
					});
					return num == map[player.playerid];
				},
				async content(event, trigger, player) {
					player.draw(2 * trigger.olhuanfu_map[player.playerid]);
				},
			},
		},
	},
	olqingyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.hasCard(card => {
					return lib.filter.cardDiscardable(card, player, "olqingyi");
				}, "he") && game.hasPlayer(current => lib.skill.olqingyi.filterTarget(null, player, current))
			);
		},
		selectTarget: [1, 2],
		filterTarget(card, player, target) {
			return target != player && target.hasCards("he");
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets;
			const list = [player];
			list.addArray(targets);
			list.sortBySeat();
			for (const target of list) {
				if (
					!target.hasCard(card => {
						return lib.filter.cardDiscardable(card, target, "olqingyi");
					}, "he")
				) {
					return;
				}
			}
			let result;
			while (true) {
				const next = player
					.chooseCardOL(list, "he", true, "清议：选择弃置一张牌", (card, player) => {
						return lib.filter.cardDiscardable(card, player, "olqingyi");
					})
					.set("ai", get.unuseful);
				result = await next.forResult();
				const lose_list = [],
					cards = [];
				for (let i = 0; i < result.length; i++) {
					const current = list[i],
						card = result[i].cards[0];
					lose_list.push([current, result[i].cards]);
					cards.push(card);
				}
				await game
					.loseAsync({
						lose_list: lose_list,
					})
					.setContent("discardMultiple");
				const type = get.type2(cards[0]);
				for (let i = 1; i < cards.length; i++) {
					if (get.type2(cards[i]) != type) {
						return;
					}
				}
				for (const target of list) {
					if (
						!target.hasCard(card => {
							return lib.filter.cardDiscardable(card, target, "olqingyi");
						}, "he")
					) {
						return;
					}
				}
				result = await player
					.chooseBool({
						prompt: "是否继续发动【清议】？",
						ai: () => true,
					})
					.forResult();
				if (!result?.bool) return;
			}
		},
		ai: {
			threaten: 1.2,
			order: 9.1,
			result: {
				player(player) {
					let min = 24;
					player.countCards("he", function (card) {
						min = Math.min(min, get.value(card));
					});
					if (ui.selected.targets.length == 1) {
						return 1 - min / 6;
					}
					return 0.75 - min / 48;
				},
				target(player, target) {
					if (
						target.hasCard(function (card) {
							return lib.filter.cardDiscardable(card, player, "olqingyi");
						}, "he")
					) {
						return -1;
					}
					return 0;
				},
			},
		},
		group: "olqingyi_gain",
		subSkill: {
			gain: {
				audio: "olqingyi",
				trigger: { player: "phaseJieshuBegin" },
				direct: true,
				filter(event, player) {
					var history = player.getHistory("useSkill", evt => evt.skill == "olqingyi");
					if (!history.length) {
						return false;
					}
					var color = false;
					for (var evt of history) {
						var list = [player];
						list.addArray(evt.targets);
						for (var target of list) {
							target.getHistory("lose", function (evtx) {
								if (color === true || evtx.getParent(2).name != "olqingyi") {
									return false;
								}
								for (var card of evtx.cards) {
									if (color === true || get.position(card, true) != "d") {
										continue;
									}
									var color2 = get.color(card, false);
									if (!color) {
										color = color2;
									} else if (color != color2) {
										color = true;
									}
								}
							});
							if (color === true) {
								return true;
							}
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const history = player.getHistory("useSkill", evt => evt.skill == "olqingyi"),
						cards = [];
					for (const evt of history) {
						const list = [player];
						list.addArray(evt.targets);
						for (const target of list) {
							target.getHistory("lose", function (evtx) {
								if (evtx.getParent(2).name != "olqingyi") {
									return false;
								}
								for (var card of evtx.cards) {
									if (get.position(card, true) == "d") {
										cards.add(card);
									}
								}
							});
						}
					}
					const result = await player
						.chooseButton(["清议：选择获得两张异色牌", cards], 2)
						.set("filterButton", function (button) {
							if (!ui.selected.buttons.length) {
								return true;
							}
							return get.color(button.link, false) != get.color(ui.selected.buttons[0].link, false);
						})
						.set("ai", function (button) {
							return get.value(button.link, _status.event.player);
						})
						.forResult();
					if (result.bool) {
						player.logSkill("olqingyi_gain");
						await player.gain(result.links, "gain2");
					}
				},
			},
		},
	},
	olzeyue: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		direct: true,
		filter(event, player) {
			var sources = [],
				history = player.actionHistory;
			for (var i = history.length - 1; i >= 0; i--) {
				if (i < history.length - 1 && history[i].isMe) {
					break;
				}
				for (var evt of history[i].damage) {
					if (evt.source && evt.source != player && evt.source.isIn()) {
						sources.add(evt.source);
					}
				}
			}
			for (var source of sources) {
				var skills = source.getStockSkills("一！", "五！");
				for (var skill of skills) {
					var info = get.info(skill);
					if (info && !info.persevereSkill && !info.charlotte && !get.is.locked(skill, source) && source.hasSkill(skill, null, null, false)) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let sources = [],
				history = player.actionHistory;
			for (let i = history.length - 1; i >= 0; i--) {
				if (i < history.length - 1 && history[i].isMe) {
					break;
				}
				for (const evt of history[i].damage) {
					if (evt.source && evt.source != player && evt.source.isIn()) {
						sources.add(evt.source);
					}
				}
			}
			sources = sources.filter(function (source) {
				var skills = source.getStockSkills("一！", "五！");
				for (var skill of skills) {
					var info = get.info(skill);
					if (info && !info.persevereSkill && !info.charlotte && !get.is.locked(skill, source) && source.hasSkill(skill, null, null, false)) {
						return true;
					}
				}
				return false;
			});
			const result = await player
				.chooseTarget(get.prompt("olzeyue"), "令一名可选角色的一个非锁定技失效", function (card, player, target) {
					return _status.event.sources.includes(target);
				})
				.set("sources", sources)
				.set("ai", function (target) {
					var player = _status.event.player,
						att = get.attitude(player, target);
					if (att >= 0) {
						return 0;
					}
					return get.threaten(target, player);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("olzeyue", target);
				player.awakenSkill(event.name);
				event.target = target;
				let skills = target.getStockSkills("一！", "五！");
				skills = skills.filter(function (skill) {
					var info = get.info(skill);
					if (info && !info.charlotte && !get.is.locked(skill, target) && target.hasSkill(skill, null, null, false)) {
						return true;
					}
				});
				let result2;
				if (skills.length == 1) {
					event._result = { control: skills[0] };
				} else {
					result2 = await player
						.chooseControl(skills)
						.set("prompt", "令" + get.translation(target) + "的一个技能失效")
						.forResult();
				}
				const skill = skills.length == 1 ? event._result.control : result2.control;
				target.disableSkill("olzeyue_" + player.playerid, skill);
				target.storage["olzeyue_" + player.playerid] = true;
				player.addSkill("olzeyue_round");
				player.markAuto("olzeyue_round", [target]);
				if (!player.storage.olzeyue_map) {
					player.storage.olzeyue_map = {};
				}
				player.storage.olzeyue_map[target.playerid] = 0;
				game.log(target, "的技能", "#g【" + get.translation(skill) + "】", "被失效了");
			} else {
				event.finish();
				return;
			}
		},
		ai: { threaten: 3 },
		subSkill: {
			round: {
				charlotte: true,
				trigger: { global: "roundEnd" },
				filter(event, player) {
					var storage = player.getStorage("olzeyue_round");
					for (var source of storage) {
						if (source.isIn() && source.canUse("sha", player, false)) {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					event.targets = player.storage.olzeyue_round.slice(0).sortBySeat();
					event.target = event.targets.shift();
					event.forceDie = true;
					while (true) {
						const target = event.target;
						const map = player.storage.olzeyue_map;
						if (target.storage["olzeyue_" + player.playerid]) {
							map[target.playerid]++;
						}
						event.num = map[target.playerid] - 1;
						if (event.num <= 0) {
							event.finish();
							return;
						}
						while (true) {
							event.num--;
							await target.useCard(player, { name: "sha", isCard: true }, false, "olzeyue_round");
							const key = "olzeyue_" + player.playerid;
							if (
								target.storage[key] &&
								player.hasHistory("damage", function (evt) {
									return evt.card.name == "sha" && evt.getParent().type == "card" && evt.getParent(3) == event;
								})
							) {
								for (const skill in target.disabledSkills) {
									if (target.disabledSkills[skill].includes(key)) {
										game.log(target, "恢复了技能", "#g【" + get.translation(skill) + "】");
									}
								}
								delete target.storage[key];
								target.enableSkill(key);
							}
							if (event.num > 0 && player.isIn() && target.isIn() && target.canUse("sha", player, false)) {
								continue;
							} else if (event.targets.length > 0) {
								event.target = event.targets.shift();
								break;
							} else {
								return;
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	xiahouxuan: "夏侯玄",
	olhuanfu: "宦浮",
	olhuanfu_info: "当你使用【杀】指定第一个目标后，或成为【杀】的目标后，你可以弃置X张牌（X∈[1, 你的体力上限]）。此【杀】结算结束后，若此【杀】累计因执行效果而造成的伤害值等于X，则你摸2X张牌。",
	olqingyi: "清议",
	olqingyi_info: "①出牌阶段限一次，你可以选择至多两名有牌的其他角色。你和这些角色同时弃置一张牌，然后若这些牌类型均相同，则你可以重复此流程。②结束阶段开始时，若你本回合内发动〖清议①〗弃置的牌包含两种颜色，则你获得每种颜色的牌各一张。",
	olzeyue: "迮阅",
	olzeyue_info: "限定技，准备阶段，你可以选择一名于你的上个回合结束后对你造成过伤害的角色A及其武将牌上的一个非锁定技B，令A的B失效。然后每轮结束时，A依次视为对你使用X张【杀】（X为B失效状态下经过的完整轮数）。当你因这些【杀】受到伤害后，你令A恢复技能B。",
	"#olhuanfu1": "宦海浮沉，莫问前路。",
	"#olhuanfu2": "仕途险恶，吉凶难料。",
	"#olqingyi1": "布政得失，愿与诸君共议。",
	"#olqingyi2": "领军伐谋，还请诸位献策。",
	"#olzeyue1": "以令相迮，束阀阅之家。",
	"#olzeyue2": "以正相争，清朝野之妒。",
	"#xiahouxuan:die": "玉山倾颓心无尘……",
};

export const characterTitle = {
	xiahouxuan: "玄隐山林",
};

export const characterIntro = {
	xiahouxuan: "夏侯玄（209年～254年），字泰初（《三国志》等作太初），沛国谯县（今安徽省亳州市）人。三国时期曹魏大臣、思想家、文学家，征南大将军夏侯尚之子，大将军曹爽的表弟。夏侯玄少年有名望，仪表出众，时人称为“朗朗如日月之入怀”。魏文帝黄初六年（225年），袭封昌陵乡侯。魏明帝时，历任散骑黄门侍郎、羽林监。少帝曹芳继位后，拜散骑常侍、中护军，保卫皇宫。后任征西将军，任内与曹爽策划骆谷之役，大失人心。高平陵政变后，被夺去兵权，改任大鸿胪、太常卿。嘉平六年（254年），中书令李丰与外戚张缉密谋杀死大将军司马师，改以夏侯玄执政。事泄被杀，夷灭三族，夏侯玄死时年仅四十六岁。著有文集三卷，如今已佚。政治上，提出了“审官择人”、“除重官”、“改服制”等制度，被太傅司马懿评价“皆大善”。博学多识，才华出众，精通玄学，成为“四聪”之一，与何晏等人开创了魏晋玄学的先河，是早期的玄学领袖人物。",
};

export const rank = "bp";

export const rarity = "epic";
