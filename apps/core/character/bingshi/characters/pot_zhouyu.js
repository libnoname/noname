import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["potchiyun", "potyanhui", "potfentao", "potxiongzi"],
	},
};

export const skill = {
	//势周瑜
	potchiyun: {
		audio: 2,
		audioname2: {
			pot_zhouyu_shadow: "potchiyun_pot_zhouyu_shadow",
		},
		logAudio2: {
			pot_zhouyu_shadow: (event, player) => "potchiyun_pot_zhouyu_shadow" + (player.storage.potchiyun1 ? get.rand(3, 4) : get.rand(1, 2)) + ".mp3",
		},
		derivation: "potchiyun_append",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			if ((player.storage.potchiyun1 || player.storage.potchiyun2) && player != _status.currentPhase) {
				return false;
			}
			return (
				event.getg?.(player)?.length &&
				lib.phaseName.some(phase => {
					return (
						player
							.getHistory("gain", evt => evt.getParent(phase) === event.getParent(phase))
							.map(evt => (event.name == "gain" ? evt : evt.getParent()))
							.indexOf(event) === 0
					);
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "炽沄：交给一名其他角色任意张手牌",
					filterCard: true,
					selectCard: [1, Infinity],
					filterTarget: lib.filter.notMe,
					position: "h",
					allowChooseAll: true,
					ai1(card) {
						if (ui.selected.cards?.length) {
							return 0;
						}
						return 8 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						if (player.storage.potchiyun1 && game.hasPlayer(current => get.attitude(player, current) > 0 && player != current)) {
							return get.attitude(player, target);
						} else {
							return -get.attitude(player, target);
						}
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			const colors = cards.map(card => get.color(card)).unique();
			await player.give(cards, target);
			const list = [],
				choiceList = ["展示所有" + get.translation(colors) + "手牌并受到来自" + get.translation(player) + "的1点火焰伤害", "令" + get.translation(player) + "摸两张牌，然后你进入连环状态"];
			if (target.hasCards("h", card => colors.includes(get.color(card))) && !player.storage[event.name + "1"]) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">` + choiceList[0] + "</span>";
			}
			if (!player.storage[event.name + "2"]) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">` + choiceList[1] + "</span>";
			}
			if (!list.length) {
				return;
			}
			const result =
				list.length > 1
					? await target
							.chooseControl(list)
							.set("choiceList", choiceList)
							.set("prompt", "请选择一项")
							.set("ai", () => {
								const { player, target } = get.event();
								if (get.damageEffect(player, target, target, "fire") > 0) {
									return "选项一";
								}
								return "选项二";
							})
							.set("target", player)
							.forResult()
					: { control: list[0] };
			if (typeof result?.control == "string") {
				if (result.control == "选项一") {
					await target.showCards(
						target.getCards("h", card => colors.includes(get.color(card))),
						`${get.translation(player)}发动了【${get.translation(event.name)}】`
					);
					await target.damage("fire");
				} else {
					target.line(player);
					await player.draw({ num: 2 });
					await target.link(true);
					player.addTempSkill(event.name + "_hand");
					player.addMark(event.name + "_hand", 1, false);
				}
			}
		},
		subSkill: {
			pot_zhouyu_shadow: { audio: 4 },
			hand: {
				intro: { content: "本回合手牌上限+#" },
				marktext: "沄",
				onremove: true,
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("potchiyun_hand");
					},
				},
			},
		},
	},
	potyanhui: {
		audio: 6,
		audioname: ["pot_zhouyu_shadow"],
		logAudio: (player, indexedData) => "potyanhui" + (lib.skill.potyanhui.audioname.includes(player.skin.name) ? "_pot_zhouyu_shadow" : "") + (indexedData ? indexedData : get.rand(1, 2)) + ".mp3",
		popup: false,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if ((player.storage.potyanhui1 || player.storage.potyanhui2) && player != _status.currentPhase) {
				return false;
			}
			return event.targets?.some(target => target.hasCards("h")) && event.isFirstTarget;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "焰洄：展示一名目标角色的一张手牌",
					filterTarget(card, player, target) {
						return get.event().targets?.includes(target);
					},
					ai(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.set(
					"targets",
					trigger.targets.filter(target => target.hasCards("h"))
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("h")) {
				return;
			}
			player.logSkill(event.name, [target], null, null, [player]);
			const result = await player
				.choosePlayerCard({
					forced: true,
					position: "h",
					prompt: `展示${get.translation(target)}的一张手牌`,
					target,
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				const cards = result.links;
				const shown = game
					.getGlobalHistory("everything", evt => {
						return evt.name == "showCards" && evt.cards?.length > 0;
					})
					.map(evt => evt.cards)
					.flat();
				await target.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
				if (shown.includes(cards[0])) {
					await target.modedDiscard({ cards, discarder: player });
				}
			}
			if (!player.hasSkill(event.name + "_used")) {
				player.addTempSkill("potyanhui_used", "phaseAnyAfter");
				player.when({ global: "phaseAnyEnd" }).step(async (event, trigger, player) => {
					const bool1 =
							game.hasPlayer(current => {
								return current.hasHistory("lose", evt => evt.type == "discard" && evt.getParent(2).name == "potyanhui" && evt.getParent(trigger.name) == event.getParent(trigger.name));
							}) && !player.storage.potyanhui1,
						bool2 =
							game.hasPlayer2(current => {
								return game.hasGlobalHistory("everything", evt => {
									return evt.name == "showCards" && evt.cards?.length > 0 && evt.player == current;
								});
							}) && !player.storage.potyanhui2;
					if (!bool1 && !bool2) {
						return;
					}
					const num = game.countPlayer2(current => {
						return game.hasGlobalHistory("everything", evt => {
							return evt.name == "showCards" && evt.cards?.length > 0 && evt.player == current;
						});
					});
					const targets = game.filterPlayer(current => {
						return current.hasHistory("lose", evt => evt.type == "discard" && evt.getParent(2).name == "potyanhui" && evt.getParent(trigger.name) == event.getParent(trigger.name));
					});
					const result = await player
						.chooseButtonTarget({
							createDialog: [
								"焰洄：请选择一项",
								[
									[
										["damage", "对一名本阶段因此弃置过牌的角色造成1点火焰伤害（" + get.translation(targets) + ")"],
										["draw", "摸" + num + "张牌"],
									],
									"textbutton",
								],
							],
							complexSelect: true,
							forced: true,
							filterButton(button) {
								const { player, targets, num } = get.event();
								if (button.link == "damage") {
									return targets.length > 0 && !player.storage.potyanhui1;
								}
								return num > 0 && !player.storage.potyanhui2;
							},
							filterTarget(card, player, target) {
								return get.event().targets?.includes(target);
							},
							selectTarget() {
								if (ui.selected.buttons?.[0]?.link == "damage") {
									return 1;
								}
								return -1;
							},
							ai1(button) {
								const { player, targets, num } = get.event();
								if (button.link == "draw") {
									if (player.isPhaseUsing() && player.needsToDiscard()) {
										return 0;
									}
									return num * get.effect(player, { name: "draw" }, player, player);
								}
								return Math.max(
									...targets.map(current => {
										return get.damageEffect(current, player, player, "fire");
									})
								);
							},
							ai2(target) {
								const player = get.player();
								return get.damageEffect(target, player, player, "fire");
							},
						})
						.set("num", num)
						.set("targets", targets)
						.forResult();
					if (result?.bool && result.links?.length) {
						const {
							links: [link],
							targets: [target],
						} = result;
						if (link == "damage") {
							if (target?.isIn()) {
								player.line(target);
								player.logSkill("potyanhui", [target], null, null, [player, get.rand(5, 6)]);
								await target.damage("fire");
							}
						} else {
							player.logSkill("potyanhui", null, null, null, [player, get.rand(3, 4)]);
							await player.draw({ num });
						}
					}
				});
			}
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
			game.countPlayer(current => {
				const cards = current.getCards("h", card => {
					const shown = game
						.getGlobalHistory("everything", evt => {
							return evt.name == "showCards" && evt.cards?.length > 0;
						})
						.map(evt => evt.cards)
						.flat();
					return shown.includes(card);
				});
				if (cards.length) {
					current.addGaintag(cards, skill);
				}
			});
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
			game.countPlayer(current => current.removeGaintag(skill));
		},
		subSkill: {
			used: { charlotte: true },
			mark: {
				popup: false,
				forced: true,
				silent: true,
				charlotte: true,
				trigger: {
					global: ["showCardsAfter", "gainAfter", "loseAsyncAfter", "phaseAfter"],
				},
				filter(event, player) {
					return player == _status.currentPhase || (!player.storage.potyanhui1 && !player.storage.potyanhui2);
				},
				getIndex(event, player) {
					if (event.name == "phase") {
						return game.filterPlayer();
					}
					if (event.name == "showCards") {
						return [event.player];
					}
					return game.filterPlayer(current => {
						if (!event.getg?.(current)?.length) {
							return false;
						}
						return current.hasCards("h", card => {
							const shown = game
								.getGlobalHistory("everything", evt => {
									return evt.name == "showCards" && evt.cards?.length > 0;
								})
								.map(evt => evt.cards)
								.flat();
							return shown.includes(card);
						});
					});
				},
				async content(event, trigger, player) {
					const target = event.indexedData;
					if (trigger.name == "phase") {
						target.removeGaintag("potyanhui");
					} else if (trigger.name == "showCards") {
						const cards = trigger.cards;
						game.broadcastAll(cards => {
							cards.forEach(card => card.addGaintag("potyanhui"));
						}, cards);
					} else {
						const cards = target.getCards("h", card => {
							const shown = game
								.getGlobalHistory("everything", evt => {
									return evt.name == "showCards" && evt.cards?.length > 0;
								})
								.map(evt => evt.cards)
								.flat();
							return shown.includes(card);
						});
						if (cards.length) {
							target.addGaintag(cards, "potyanhui");
						}
					}
				},
			},
		},
	},
	potfentao: {
		audio: 2,
		forced: true,
		audioname2: {
			pot_zhouyu_shadow: "potfentao_pot_zhouyu_shadow",
		},
		logAudio2: {
			pot_zhouyu_shadow: (event, player) => "potfentao_pot_zhouyu_shadow" + (player.storage.potfentao2 ? get.rand(3, 4) : get.rand(1, 2)) + ".mp3",
		},
		trigger: { global: ["damageBegin4", "damageBegin3"] },
		filter(event, player, name) {
			if ((player.storage.potfentao1 || player.storage.potfentao2) && player != _status.currentPhase) {
				return false;
			}
			if (name == "damageBegin3") {
				if (!event.hasNature("fire")) return false;
				return (
					game
						.getGlobalHistory(
							"everything",
							evt => {
								return evt.name == "damage" && evt.hasNature("fire");
							},
							event
						)
						.indexOf(event) == 0
				);
			}
			return event.hasNature("fire") && event.player.isLinked() && player != event.player;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin3") {
				await player.draw();
				return;
			}
			const target = event.targets[0],
				bool1 = player.storage[event.name + "1"],
				bool2 = player.storage[event.name + "2"];
			if (bool1 && bool2) {
				return;
			}
			if (target?.isIn()) {
				let result;
				if (bool2) {
					result = { bool: false };
				} else {
					const forced = bool1 ? true : false;
					if (bool1 && !target.hasDiscardableCards(target, "he")) {
						return;
					}
					result = target.hasDiscardableCards(target, "he")
						? await target
								.chooseToDiscard({
									forced,
									prompt: `${get.translation(player)}对你发动了焚涛：请选择弃置一半牌` + (bool1 ? "" : "或点击“取消”令本次传导伤害+1"),
									position: "he",
									selectCard: Math.ceil(target.countCards("he") / 2),
									ai(card) {
										const { player, num } = get.event();
										if (num + 1 >= player.getHp() + player.hujia) {
											return 114514 - get.value(card);
										}
										return 7 - get.value(card);
									},
								})
								.set("num", trigger.num)
								.forResult()
						: { bool: false };
				}
				if (!result?.bool || !result.cards?.length) {
					//购卡的新巧思-2-3-4-5-6
					if (trigger.notLink()) {
						trigger.num++;
						player.removeSkill(event.name + "_dam");
					} else {
						player.addTempSkill(event.name + "_dam");
						player.addMark(event.name + "_dam", 1, false);
						trigger.num += player.countMark(event.name + "_dam");
					}
				} else {
					target
						.when({ player: "damageAfter" })
						.filter(evt => evt === trigger)
						.step(async (event, trigger, player2) => {
							player.logSkill("potfentao", target, null, null, [event, player]);
							await player2.link(true);
						});
				}
			}
		},
		subSkill: {
			dam: { charlotte: true, onremove: true },
			pot_zhouyu_shadow: { audio: 4 },
		},
	},
	potxiongzi: {
		audio: 4,
		logAudio(event, player, triggername, _, costResult) {
			if (costResult.cost_data == "保留选项二") {
				return ["potxiongzi3.mp3", "potxiongzi4.mp3"];
			}
			return 2;
		},
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return ["potchiyun", "potyanhui", "potfentao"].some(skill => player.hasSkill(skill, null, null, false));
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["保留选项一", "保留选项二", "cancel2"],
					prompt: get.prompt2(event.skill),
					ai() {
						return ["保留选项一", "保留选项二"].randomGet();
					},
				})
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			player.awakenSkill(event.name);
			player.changeSkin({ characterName: "pot_zhouyu" }, "pot_zhouyu_shadow");
			for (const skill of ["potchiyun", "potyanhui", "potfentao"]) {
				player.setStorage(skill + (link === "保留选项一" ? "2" : "1"), true, true);
			}
			await player.draw({ num: 2 });
			await player.recover();
		},
	},
};

export const translate = {
	pot_zhouyu: "势周瑜",
	pot_zhouyu_prefix: "势",
	potchiyun: "炽沄",
	potchiyun_info: "你每阶段首次获得牌后，可交给一名其他角色任意张手牌，其选择一项：1.展示所有与这些牌颜色相同的手牌，你对其造成1点火焰伤害；2.你摸两张牌，其进入连环状态且你本回合手牌上限+1。",
	potchiyun_append: `<span style="font-family: yuanli"><li>海外加强版</span>`,
	potyanhui: "焰洄",
	potyanhui_info: "你使用牌指定目标后，可展示一名目标角色的一张手牌，若此牌本回合已被展示过，你弃置之。此阶段结束时（不可叠加），你选择一项：1.对一名本阶段因此被弃置过牌的角色造成1点火焰伤害；2，摸X张牌（X为本回合被展示过牌的角色数）。",
	potfentao: "焚涛",
	potfentao_info: "锁定技，每回合首次有角色受到火焰伤害时，你摸一张牌；有连环状态的其他角色受到火焰伤害时，其选择一项：1.此次传导中的伤害+1；2.弃置一半牌（向上取整），此伤害结算后其进入连环状态。",
	potxiongzi: "雄姿",
	potxiongzi_info: `限定技，准备阶段，你可令本局游戏的${get.poptip("potchiyun")}、${get.poptip("potyanhui")}和${get.poptip("potfentao")}只能在你的回合内发动，然后仅保留其中全部的一选项或二选项，摸两张牌并回复1点体力。`,
	"#potchiyun1": "孙郎既有凌霄壮魄，瑜当馈以展志青天。",
	"#potchiyun2": "但凭瑜之能器，成江东壁才之愿。",
	"#potyanhui1": "既有夺城之力，所图岂在一方！",
	"#potyanhui2": "你我同心共志，天下垂手可得！",
	"#potyanhui3": "引子敬而定宏图，振长策共吞天下！",
	"#potyanhui4": "闻弦而知雅意，抚瑶琴以会群英！",
	"#potyanhui5": "便趁此胜，作气连捷！",
	"#potyanhui6": "敌势已弱，进起胜焰！",
	"#potfentao1": "以你我长志雄才，席卷九州！",
	"#potfentao2": "江东星火，终要席卷天下！",
	"#potxiongzi1": "九州犹在，试问谁主沉浮？",
	"#potxiongzi2": "以吾一人薪火，焚没百万庸贼。",
	"#potxiongzi3": "纵有波汹浪涌，岂阻江海奔流？",
	"#potxiongzi4": "雄图尽展，坐清天下归吴。",
	"#pot_zhouyu:die": "大业终有成时，只恨未与伯符共见呐……",
	"#potchiyun_pot_zhouyu_shadow1": "以此剑锋，送雄兵随江而去！",
	"#potchiyun_pot_zhouyu_shadow2": "掌中星火，成燎原焚天之势。",
	"#potchiyun_pot_zhouyu_shadow3": "诸位雄心壮志，看我驱策领图。",
	"#potchiyun_pot_zhouyu_shadow4": "身后吴土灯火，当由吾来守护！",
	"#potyanhui_pot_zhouyu_shadow1": "你我皆图此计，定是万无一失。",
	"#potyanhui_pot_zhouyu_shadow2": "且看吾略，如何速定九州。",
	"#potyanhui_pot_zhouyu_shadow3": "孟德自持势众，亦难撼动江东！",
	"#potyanhui_pot_zhouyu_shadow4": "天下英雄尽出我辈，瑜自信独领风流！",
	"#potyanhui_pot_zhouyu_shadow5": "火雨齐落，焰吞三千舟楫。",
	"#potyanhui_pot_zhouyu_shadow6": "雄艟尽发，潮没百万曹军。",
	"#potfentao_pot_zhouyu_shadow1": "孟德无需忧败，你我许都再会。",
	"#potfentao_pot_zhouyu_shadow2": "曹公何须马革？三江亦可葬君！",
	"#potfentao_pot_zhouyu_shadow3": "长江千里，业火尽付东流！",
	"#potfentao_pot_zhouyu_shadow4": "北卒百万，今日当入大江！",
	"#pot_zhouyu_shadow:die": "恨瑜以有涯之生，终难尽无穷之志……",
};

export const dynamicTranslate = {
	potchiyun(player, skill) {
		let s1 = player.storage[skill + "1"],
			s2 = player.storage[skill + "2"],
			t1 = "1.展示所有与这些牌颜色相同的手牌，你对其造成1点火焰伤害；",
			t2 = "2.你摸两张牌，其进入连环状态且你本回合手牌上限+1";
		if (s1) {
			t1 = `<span style="text-decoration: line-through;">${t1}</span>`;
		}
		if (s2) {
			t2 = `<span style="text-decoration: line-through;">${t2}</span>`;
		}
		return `你每阶段首次获得牌后，可交给一名其他角色任意张手牌，其选择一项：${t1}${t2}。`;
	},
	potyanhui(player, skill) {
		let s1 = player.storage[skill + "1"],
			s2 = player.storage[skill + "2"],
			t1 = "1.对一名因此弃置过牌的角色造成1点火焰伤害；",
			t2 = "2.摸X张牌（X为本回合展示过牌的角色数）";
		if (s1) {
			t1 = `<span style="text-decoration: line-through;">${t1}</span>`;
		}
		if (s2) {
			t2 = `<span style="text-decoration: line-through;">${t2}</span>`;
		}
		return `你使用牌指定目标后，可展示一名目标角色的一张手牌，若此牌本回合已被展示过，你弃置之。此阶段结束时，你选择一项：${t1}${t2}。`;
	},
	potfentao(player, skill) {
		let s1 = player.storage[skill + "1"],
			s2 = player.storage[skill + "2"],
			t1 = "1.此次传导中的伤害+1；",
			t2 = "2.弃置一半牌（向上取整），此伤害结算后其进入连环状态";
		if (s1) {
			t1 = `<span style="text-decoration: line-through;">${t1}</span>`;
		}
		if (s2) {
			t2 = `<span style="text-decoration: line-through;">${t2}</span>`;
		}
		return `锁定技，每回合首次有角色受到火焰伤害时，你摸一张牌；有连环状态的其他角色受到火焰伤害时，其选择一项：${t1}${t2}。`;
	},
};

export const characterTitle = {
	pot_zhouyu: "燎琰涤浪",
};

export const rank = "am";

export const rarity = "epic";
