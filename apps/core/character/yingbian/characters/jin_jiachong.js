import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_jiachong: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["xiongshu", "jianhui"],
	},
};

export const skill = {
	xiongshu: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return player != event.player && event.player.countCards("h") > 0 && player.countCards("he") >= player.countMark("xiongshu_count");
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const num = player.countMark("xiongshu_count");
			const goon = get.attitude(player, target) < 0;
			let next;
			if (num > 0) {
				next = player
					.chooseToDiscard("he", num, get.prompt(event.skill, target), `弃置${get.cnNumber(num)}张牌并展示其一张手牌`, "chooseonly")
					.set("goon", goon)
					.set("ai", card => {
						const { player, goon } = get.event();
						if (!goon) {
							return 0;
						}
						return 6 - player.countMark("xiongshu_count") - get.value(card);
					});
			} else {
				next = player
					.chooseBool(get.prompt(event.skill, target), "展示其一张牌")
					.set("goon", goon)
					.set("ai", () => {
						return get.event().goon;
					});
			}
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
				name: skillName,
			} = event;
			player.addTempSkill(skillName + "_count", "roundStart");
			player.addMark(skillName + "_count", 1, false);
			if (get.itemtype(cards) == "cards") {
				await player.discard(cards);
			}
			if (!target.countCards("h")) {
				return;
			}
			let result = await player.choosePlayerCard(target, true, "h").forResult();
			if (!result?.cards?.length) {
				return;
			}
			const [card] = result.cards,
				name = get.name(card),
				str = get.translation(target);
			await player.showCards(card, get.translation(player) + "对" + str + "发动了【凶竖】");
			result = await player
				.chooseControl("会使用", "不会使用")
				.set("prompt", "预测：" + str + "是否会使用" + get.translation(name) + "？")
				.set(
					"choice",
					(() => {
						if (!target.hasValueTarget(card)) {
							return 1;
						}
						return Math.random() < 0.5 ? 0 : 1;
					})()
				)
				.set("ai", () => get.event().choice)
				.forResult();
			if (typeof result?.index != "number") {
				return;
			}
			const { index } = result;
			if (Math.random() < 0.5) {
				target.storage.xiongshu_ai = name;
				target.addTempSkill("xiongshu_ai", "phaseUseAfter");
			}
			player
				.when({ global: "phaseUseEnd" })
				.filter(evt => evt == trigger)
				.step(async () => {
					if (target.hasHistory("useCard", evt => evt.card.name == name && evt.getParent("phaseUse") == trigger) == (index == 0)) {
						if (target.isIn()) {
							await target.damage();
						}
					} else {
						if (target.getCards("hej").includes(card)) {
							await player.gain(card, target, "give");
						} else if (get.position(card, true) == "d") {
							await player.gain(card, "gain2");
						}
					}
				})
				.assign({ audio: "xiongshu", popup: true })
				.translation("凶竖");
		},
		ai: { expose: 0.35 },
		subSkill: {
			ai: {
				charlotte: true,
				onremove: true,
				ai: {
					effect: {
						player_use(card, player, target) {
							if (card.name == player.storage.xiongshu_ai) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
			count: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	jianhui: {
		init(player, skill) {
			player.addSkill(skill + "_record");
			const source = player.getAllHistory("damage", evt => evt.source && evt.source != player).lastItem?.source;
			if (source) {
				player.storage[skill] = source;
				player.markSkillCharacter(skill, source, "奸回", "这仇我记下了");
				player.addTip(skill, `${get.translation(skill)} ${get.translation(source)}`);
			}
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeSkill(skill + "_record");
			player.removeTip(skill);
		},
		audio: 2,
		getLastPlayer(evt, player) {
			var history = player.getAllHistory("damage");
			if (!history.length) {
				return null;
			}
			var i = history.indexOf(evt);
			if (i == -1) {
				i = history.length - 1;
			} else {
				i--;
			}
			for (i; i >= 0; i--) {
				if (history[i].source && history[i].source != player) {
					return history[i].source;
				}
			}
			return null;
		},
		trigger: { player: "damageEnd" },
		forced: true,
		filter(event, player) {
			return event.source?.isIn() && event.source == lib.skill.jianhui.getLastPlayer(event, player) && event.source.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			await trigger.source.chooseToDiscard("he", true);
		},
		group: "jianhui_draw",
		subSkill: {
			draw: {
				audio: "jianhui",
				trigger: { source: "damageSource" },
				forced: true,
				logTarget: "player",
				filter(event, player) {
					return event.player == lib.skill.jianhui.getLastPlayer(event, player);
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
			record: {
				charlotte: true,
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.source && event.source !== player.storage.jianhui && (player.getAllHistory("damage", evt => evt.source && evt.source != player).indexOf(event) == 0 || event.source == lib.skill.jianhui.getLastPlayer(event, player));
				},
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { source } = trigger;
					player.storage.jianhui = source;
					player.markSkillCharacter("jianhui", source, "奸回", "这仇我记下了");
					player.addTip("jianhui", `${get.translation("jianhui")} ${get.translation(source)}`);
				},
			},
		},
	},
	huaiyuan: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player) {
			if (!event.getl?.(player)?.hs?.length) {
				return false;
			}
			let num = 0;
			if (event.name == "lose") {
				Object.values(event.gaintag_map)
					.flat()
					.forEach(tags => {
						if (tags.includes("huaiyuanx")) {
							num++;
						}
					});
			} else {
				player.checkHistory("lose", evt => {
					if (event != evt.getParent()) {
						return;
					}
					Object.values(evt.gaintag_map)
						.flat()
						.forEach(tags => {
							if (tags.includes("huaiyuanx")) {
								num++;
							}
						});
				});
			}
			return num;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(true, "请选择【怀远】的目标", "令一名角色执行一项：⒈其的手牌上限+1。⒉其的攻击范围+1。⒊其摸一张牌。")
				.set("ai", target => {
					const player = get.player();
					let att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					if (target.hasValueTarget({ name: "sha" }, false) && !target.hasValueTarget({ name: "sha" })) {
						att *= 2.2;
					}
					if (target.needsToDiscard()) {
						att *= 1.3;
					}
					return att * Math.sqrt(Math.max(1, 4 - target.countCards("h")));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			player.line(target, "green");
			const str = get.translation(target);
			const result = await player
				.chooseControl()
				.set("choiceList", [`令${str}的手牌上限+1`, `令${str}的攻击范围+1`, `令${str}摸一张牌`])
				.set("ai", () => {
					const { player, target } = get.event();
					if (target.hasValueTarget({ name: "sha" }, false) && !target.hasValueTarget({ name: "sha" })) {
						return 1;
					}
					if (target.needsToDiscard()) {
						return 0;
					}
					return 2;
				})
				.set("target", target)
				.forResult();
			if (result?.index == 2) {
				await target.draw();
			} else if ([0, 1].includes(result?.index)) {
				target.addSkill("huaiyuan_effect" + result.index);
				target.addMark("huaiyuan_effect" + result.index, 1, false);
				game.log(target, "的", "#g" + ["手牌上限", "攻击范围"][result.index], "+1");
				await game.delayx();
			}
		},
		group: ["huaiyuan_init", "huaiyuan_die"],
		subSkill: {
			init: {
				audio: "huaiyuan",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return (event.name != "phase" || game.phaseNumber == 0) && player.countCards("h") > 0;
				},
				async content(event, trigger, player) {
					const hs = player.getCards("h");
					if (hs.length) {
						player.addGaintag(hs, "huaiyuanx");
					}
				},
			},
			die: {
				audio: "huaiyuan",
				trigger: { player: "die" },
				forceDie: true,
				skillAnimation: true,
				animationColor: "water",
				filter(event, player) {
					if (!game.hasPlayer(current => player != current)) {
						return false;
					}
					return player.hasMark("huaiyuan_effect0") || player.hasMark("huaiyuan_effect1");
				},
				async cost(event, trigger, player) {
					let str = "令一名其他角色",
						num1 = player.countMark("huaiyuan_effect0"),
						num2 = player.countMark("huaiyuan_effect1");
					if (num1 > 0) {
						str += "手牌上限+";
						str += num1;
						if (num2 > 0) {
							str += "且";
						}
					}
					if (num2 > 0) {
						str += "攻击范围+";
						str += num2;
					}
					event.result = await player
						.chooseTarget(lib.filter.notMe, get.prompt(event.skill), str)
						.set("forceDie", true)
						.set("ai", target => {
							const player = get.player();
							return get.attitude(player, target) + 114514;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const effect = "huaiyuan_effect0",
						effect1 = "huaiyuan_effect1";
					const num1 = player.countMark(effect),
						num2 = player.countMark(effect1);
					if (num1 > 0) {
						target.addSkill(effect);
						target.addMark(effect, num1, false);
					}
					if (num2 > 0) {
						target.addSkill(effect1);
						target.addMark(effect1, num2, false);
					}
					await game.delayx();
				},
			},
			effect0: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("huaiyuan_effect0");
					},
				},
				marktext: "怀",
				intro: { content: "手牌上限+#" },
			},
			effect1: {
				charlotte: true,
				onremove: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("huaiyuan_effect1");
					},
				},
				marktext: "远",
				intro: { content: "攻击范围+#" },
			},
		},
	},
	chongxin: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(lib.filter.cardRecastable, "he") && game.hasPlayer(current => get.info("chongxin").filterTarget(null, player, current));
		},
		filterCard: lib.filter.cardRecastable,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h");
		},
		check(card) {
			return 6 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		position: "he",
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.recast(cards);
			if (!target.hasCard(lib.filter.cardRecastable, "he")) {
				return;
			}
			const result = await target.chooseCard("he", true, "请重铸一张牌", lib.filter.cardRecastable).forResult();
			if (result?.bool && result?.cards?.length) {
				await target.recast(result.cards);
			}
		},
		ai: {
			order: 6,
			result: {
				player: 1,
				target(player, target) {
					return 0.5 * Math.sqrt(Math.min(3, target.countCards("h")));
				},
			},
		},
	},
	dezhang: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		derivation: "weishu",
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return !player.hasCard(card => {
				return card.hasGaintag("huaiyuanx");
			}, "h");
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills("weishu");
		},
	},
	weishu: {
		audio: 2,
		trigger: { player: "gainAfter" },
		forced: true,
		filter(event, player) {
			const evt = event.getParent();
			const evt2 = event.getParent(2);
			const drawEvt = event.getParent("phaseDraw");
			if (evt == null || evt2 == null || drawEvt == null) {
				return false;
			}
			return evt.name === "draw" && evt2.name !== "weishu" && drawEvt.player !== player;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "请选择【卫戍】的目标",
					prompt2: "令一名角色摸一张牌",
					forced: true,
					ai(target) {
						return get.attitude(_status.event.player, target) * Math.sqrt(Math.max(1, 4 - target.countCards("h")));
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			await target.draw();
		},
		group: "weishu_discard",
		subSkill: {
			discard: {
				audio: "weishu",
				trigger: {
					player: "loseAfter",
					global: "loseAsyncAfter",
				},
				forced: true,
				filter(event, player) {
					const evt3 = event.getParent(3);
					const discardEvt = event.getParent("phaseDiscard");
					if (evt3 == null || discardEvt == null) {
						return false;
					}
					return event.type === "discard" && evt3.name !== "weishu_discard" && discardEvt.player !== player && event.getl(player).cards2.length > 0 && game.hasPlayer(target => target !== player && target.hasDiscardableCards(player, "he"));
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: "请选择【卫戍】的目标",
							prompt2: "弃置一名其他角色的一张牌",
							filterTarget(card, player, target) {
								return target !== player && target.hasDiscardableCards(player, "he");
							},
							forced: true,
							ai(target) {
								const player = get.player();
								return get.effect(target, { name: "guohe_copy2" }, player, player);
							},
						})
						.forResult();
					if (!result.bool || !result.targets?.length) {
						return;
					}
					const target = result.targets[0];
					player.line(target, "green");
					await player.discardPlayerCard({
						target,
						position: "he",
						forced: true,
					});
				},
			},
		},
	},
};

export const translate = {
	huaiyuan: "怀远",
	huaiyuan_info: "①游戏开始时，你将你的手牌标记为“绥”。②当你失去一张“绥”后，你令一名角色执行一项：⒈其的手牌上限+1。⒉其的攻击范围+1。⒊其摸一张牌。③当你死亡时，你可令一名其他角色的手牌上限+X，且攻击范围+Y（X和Y为你自己被执行过〖怀远②〗的选项一和选项二的次数）。",
	chongxin: "崇信",
	chongxin_info: "出牌阶段限一次，你可重铸一张牌，且令一名有手牌的其他角色也重铸一张牌。",
	dezhang: "德彰",
	dezhang_info: `觉醒技，准备阶段，若你没有“绥”，则你减1点体力上限并获得${get.poptip("weishu")}。`,
	weishu: "卫戍",
	weishu_info: "锁定技。①当你于摸牌阶段外不因〖卫戍①〗而摸牌后，你令一名角色摸一张牌。②当你于弃牌阶段外不因〖卫戍②〗而弃置牌后，你弃置一名其他角色的一张牌。",
	jin_jiachong: "晋贾充",
	jin_jiachong_prefix: "晋",
	xiongshu: "凶竖",
	xiongshu_info: "其他角色的出牌阶段开始时，你可弃置X张牌（X为你本轮内此前已发动过此技能的次数，为0则不弃）并展示其一张手牌，然后你预测“其本阶段内是否会使用与展示牌牌名相同的牌”。此阶段结束时，若你的预测正确，则你对其造成1点伤害；否则你获得展示牌。",
	jianhui: "奸回",
	jianhui_info: "锁定技。你记录上次对你造成伤害的其他角色。当你对其造成伤害后，你摸一张牌；当你受到其造成的伤害后，其弃置一张牌。",
	"#xiongshu1": "怀志拥权，谁敢不服？",
	"#xiongshu2": "天下凶凶，由我一人。",
	"#jianhui1": "一箭之仇，十年不忘！",
	"#jianhui2": "此仇不报，怨恨难消！",
	"#jin_jiachong:die": "任元褒，吾与汝势不两立！",
	"#weishu1": "水来土掩，兵来将挡。",
	"#weishu2": "吴人来犯，当用心戒备。",
};

export const characterTitle = {
	jin_jiachong: "鲁郡公",
};

export const rank = "bp";

export const rarity = "rare";
