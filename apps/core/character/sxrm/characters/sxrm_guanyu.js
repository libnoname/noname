import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//慢
	sxrm_guanyu: {
		sex: "male",
		group: "devil",
		hp: 5,
		skills: ["sxrmhanguo", "sxrmweiwo"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//曼巴
	//关羽
	sxrmhanguo: {
		audio: 3,
		logAudio: () => 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			const targets = get.info("sxrmhanguo").getSelected(player);
			return game.hasPlayer(current => !targets.includes(current));
		},
		async cost(event, trigger, player) {
			const targets = get.info(event.skill).getSelected(player);
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target != player && !get.event().usedTarget.includes(target);
				})
				.set("usedTarget", targets)
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				skill = "sxrmhanguo_hujia";
			target.markAuto(skill, player);
			target.getStorage(skill).forEach(current => {
				target.addTip(`${skill}_${current.playerid}`, `撼国 ${get.translation(current)}`);
			});
			target.addTempSkill(skill, "roundEnd");
			const cards = target.getCards("he");
			if (!cards.length) {
				return;
			}
			const next = target.addToExpansion(cards, "giveAuto", target);
			next.gaintag.add(skill);
			await next;
		},
		getSelected(player) {
			const historys = game.getRoundHistory(
				"everything",
				evt => {
					return evt.player == player && evt.name == "sxrmhanguo";
				},
				void 0,
				1
			);
			if (!historys.length) {
				return [];
			}
			return historys.map(evt => evt.targets || []).flat();
		},
		init(player, skill) {
			player.addSkill("sxrmhanguo_effect");
		},
		derivation: "hujia",
		subSkill: {
			effect: {
				charlotte: true,
				audio: "sxrmhanguo",
				logAudio: () => ["sxrmhanguo3.mp3"],
				trigger: { source: "damageSource" },
				filter(event, player) {
					if (event.card?.name != "sha" || !event.player?.isIn()) {
						return false;
					}
					return event.player.getStorage("sxrmhanguo_hujia")?.includes(player);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await trigger.player.die({ source: player });
				},
				ai: {
					jueqing: true,
					skillTagFilter(player, tag, arg) {
						return arg?.getStorage("sxrmhanguo_hujia")?.includes(player);
					},
				},
			},
			hujia: {
				inherit: "hujia",
				charlotte: true,
				sourceSkill: "hujia",
				name: "护驾",
				nopop: true,
				audio: "hujia",
				filter(event, player) {
					if (event.responded) {
						return false;
					}
					if (player.storage.hujiaing) {
						return false;
					}
					if (!event.filterCard(get.autoViewAs({ name: "shan", isCard: true }), player, event)) {
						return false;
					}
					return game.hasPlayer(current => current != player);
				},
				async content(event, trigger, player) {
					const start = _status.currentPhase == player ? _status.currentPhase.getNext() : _status.currentPhase || player;
					while (true) {
						let bool;
						if (!event.current) {
							event.current = start;
						} else if (event.current == start) {
							return;
						}
						if (event.current == player) {
							event.current = event.current.getNext();
							continue;
						}
						if ((event.current == game.me && !_status.auto) || get.attitude(event.current, player) > 2 || event.current.isOnline()) {
							player.storage.hujiaing = true;
							const next = event.current.chooseToRespond("是否替" + get.translation(player) + "打出一张闪？", { name: "shan" });
							next.set("ai", () => {
								const event = _status.event;
								return get.attitude(event.player, event.source) - 2;
							});
							next.set("skillwarn", "替" + get.translation(player) + "打出一张闪");
							next.autochoose = lib.filter.autoRespondShan;
							next.set("source", player);
							bool = (await next.forResult()).bool;
						}
						player.storage.hujiaing = false;
						if (bool) {
							trigger.result = { bool: true, card: { name: "shan", isCard: true } };
							trigger.responded = true;
							trigger.animate = false;
							if (typeof event.current.ai.shown == "number" && event.current.ai.shown < 0.95) {
								event.current.ai.shown += 0.3;
								if (event.current.ai.shown > 0.95) {
									event.current.ai.shown = 0.95;
								}
							}
							const targets = player.getStorage(event.name).filter(current => current.countGainableCards(event.current, "he"));
							if (!targets.length) {
								return;
							}
							const result =
								targets.length > 1
									? await event.current
											.chooseTarget(`撼国：获得${get.translation(targets)}中的一名角色一张牌`, true, (card, player, target) => {
												return get.event().selectTargets.includes(target);
											})
											.set("selectTargets", targets)
											.set("ai", target => {
												const player = get.player();
												return get.effect(target, { name: "shunshou_copy2" }, player, player);
											})
											.forResult()
									: {
											bool: true,
											targets: targets,
										};
							if (result?.bool) {
								const target = result.targets[0];
								await event.current.gainPlayerCard(target, "he", true);
							}
							return;
						} else {
							event.current = event.current.getNext();
						}
					}
				},
				ai: {
					respondShan: true,
					skillTagFilter(player) {
						if (player.storage.hujiaing) {
							return false;
						}
						return game.hasPlayer(current => current != player);
					},
				},
				marktext: "标",
				intro: {
					name: "撼国",
					markcount: "expansion",
					mark(dialog, storage, player) {
						const cards = player.getExpansions("sxrmhanguo_hujia");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return "共有" + get.cnNumber(cards.length) + "张牌";
						}
					},
				},
				onremove(player, skill) {
					const targets = player.getStorage(skill);
					if (targets.length) {
						targets.forEach(current => {
							player.removeTip(`${skill}_${current.playerid}`);
						});
					}
					const cards = player.getExpansions(skill);
					if (cards.length) {
						if (_status.event.name == "die") {
							player.loseToDiscardpile(cards);
						} else {
							player.gain(cards, "draw");
							game.log(player, "收回了" + get.cnNumber(cards.length) + "张“撼国”牌");
						}
					}
					player.setStorage(skill, null);
				},
			},
		},
	},
	sxrmweiwo: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		async cost(event, trigger, player) {
			const result = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), [["rende", "qingnang", "longyin"], "skill"]],
					selectButton: [1, 3],
					filterTarget: lib.filter.notMe,
					selectTarget() {
						return ui.selected?.buttons?.length;
					},
					complexSelect: true,
					complexTarget: true,
					targetprompt(target) {
						const index = ui.selected.targets?.indexOf(target);
						if (index >= 0) {
							return get.translation(ui.selected.buttons[index]);
						}
						return "";
					},
					ai1: () => Math.random(),
					ai2(target) {
						return Math.max(0.1, get.attitude(get.player(), target));
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length && result.links?.length) {
				event.result = {
					bool: true,
					targets: result.targets,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { targets, cost_data: skills } = event;
			for (let i = 0; i < targets.length; i++) {
				const skill = `${event.name}_${skills[i]}`;
				targets[i].markAuto(skill, player);
				await targets[i].addSkills(skill);
				get.info(skill).init(targets[i], skill);
			}
			await player.addSkills("old_wushen");
		},
		derivation: ["rende", "qingnang", "longyin", "old_wushen"],
		subSkill: {
			rende: {
				inherit: "rende",
				sourceSkill: "rende",
				duplicatePrefix(player, skill) {
					const targets = player.getStorage(skill);
					if (targets.length == 1) {
						return `${get.translation(targets)}·`;
					}
					return "魔";
				},
				name: "仁德",
				audio: "rende",
				init(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.addTip(`${skill}_${current.playerid}`, `${get.translation(skill)} ${get.translation(current)}`);
					});
				},
				onremove(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.removeTip(`${skill}_${current.playerid}`);
					});
					player.setStorage(skill, null);
				},
				filterTarget(card, player, target) {
					if (!player.getStorage("sxrmweiwo_rende").length) {
						return player != target;
					}
					return player != target && player.getStorage("sxrmweiwo_rende").includes(target);
				},
				check(card) {
					if (ui.selected.cards.length > 1) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
						return 0;
					}
					if (!ui.selected.cards.length && card.name == "du") {
						return 20;
					}
					const player = get.owner(card);
					let num = 0;
					const evt2 = _status.event.getParent();
					player.getHistory("lose", evt => {
						if (evt.getParent().skill == "sxrmweiwo_rende" && evt.getParent(3) == evt2) {
							num += evt.cards.length;
						}
					});
					if (player.hp == player.maxHp || num > 1 || player.countCards("h") <= 1) {
						if (ui.selected.cards.length) {
							return -1;
						}
						const players = game.filterPlayer();
						for (let i = 0; i < players.length; i++) {
							if (players[i].hasSkill("haoshi") && !players[i].isTurnedOver() && !players[i].hasJudge("lebu") && get.attitude(player, players[i]) >= 3 && get.attitude(players[i], player) >= 3) {
								return 11 - get.value(card);
							}
						}
						if (player.countCards("h") > player.hp) {
							return 10 - get.value(card);
						}
						if (player.countCards("h") > 2) {
							return 6 - get.value(card);
						}
						return -1;
					}
					return 10 - get.value(card);
				},
				async content(event, trigger, player) {
					const evt2 = event.getParent(3);
					let num = 0;
					player.getHistory("lose", evt => {
						if (evt.getParent(2).name == "sxrmweiwo_rende" && evt.getParent(5) == evt2) {
							num += evt.cards.length;
						}
					});
					await player.give(event.cards, event.target);
					if (num < 2 && num + event.cards.length > 1) {
						await player.recover();
					}
				},
				ai: {
					order(skill, player) {
						if (player.hp < player.maxHp && player.storage.rende < 2 && player.countCards("h") > 1) {
							return 10;
						}
						return 1;
					},
					result: {
						target(player, target) {
							if (target.hasSkillTag("nogain")) {
								return 0;
							}
							if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
								return target.hasSkillTag("nodu") ? 0 : -10;
							}
							if (target.hasJudge("lebu")) {
								return 0;
							}
							const nh = target.countCards("h");
							const np = player.countCards("h");
							if (player.hp == player.maxHp || player.storage.rende < 0 || player.countCards("h") <= 1) {
								if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) {
									return 0;
								}
							}
							return Math.max(1, 5 - nh);
						},
					},
					effect: {
						target_use(card, player, target) {
							if (player == target && get.type(card) == "equip") {
								if (player.countCards("e", { subtype: get.subtype(card) })) {
									const players = game.filterPlayer();
									for (let i = 0; i < players.length; i++) {
										if (players[i] != player && get.attitude(player, players[i]) > 0) {
											return 0;
										}
									}
								}
							}
						},
					},
					threaten: 0.8,
				},
			},
			qingnang: {
				inherit: "qingnang",
				sourceSkill: "qingnang",
				duplicatePrefix(player, skill) {
					const targets = player.getStorage(skill);
					if (targets.length == 1) {
						return `${get.translation(targets)}·`;
					}
					return "魔";
				},
				name: "青囊",
				audio: "qingnang",
				init(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.addTip(`${skill}_${current.playerid}`, `${get.translation(skill)} ${get.translation(current)}`);
					});
				},
				onremove(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.removeTip(`${skill}_${current.playerid}`);
					});
					player.setStorage(skill, null);
				},
				filterTarget(card, player, target) {
					if (target.hp >= target.maxHp) {
						return false;
					}
					if (!player.getStorage("sxrmweiwo_qingnang").length) {
						return true;
					}
					return player.getStorage("sxrmweiwo_qingnang").includes(target);
				},
			},
			longyin: {
				inherit: "longyin",
				sourceSkill: "longyin",
				duplicatePrefix(player, skill) {
					const targets = player.getStorage(skill);
					if (targets.length == 1) {
						return `${get.translation(targets)}·`;
					}
					return "魔";
				},
				name: "龙吟",
				audio: "longyin",
				init(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.addTip(`${skill}_${current.playerid}`, `${get.translation(skill)} ${get.translation(current)}`);
					});
				},
				onremove(player, skill) {
					player.getStorage(skill).forEach(current => {
						player.removeTip(`${skill}_${current.playerid}`);
					});
					player.setStorage(skill, null);
				},
				filter(event, player) {
					if (player.getStorage("sxrmweiwo_longyin").length && !player.getStorage("sxrmweiwo_longyin").includes(event.player)) {
						return false;
					}
					return event.card.name == "sha" && player.countCards("he") > 0 && event.player.isPhaseUsing();
				},
			},
		},
	},
	old_wushen: {
		mod: {
			cardname(card, player, name) {
				if (get.suit(card) == "heart") {
					return "sha";
				}
			},
			cardnature(card, player) {
				if (get.suit(card) == "heart") {
					return false;
				}
			},
			targetInRange(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") {
						return true;
					}
				}
			},
		},
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return !event.audioed && event.card.name == "sha" && get.suit(event.card) == "heart";
		},
		async content(event, trigger, player) {
			trigger.audioed = true;
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondSha") && current < 0) {
						return 0.6;
					}
				},
			},
		},
	},
};

export const translate = {
	//蚀心入魔·慢
	sxrm_guanyu: "魔关羽",
	sxrm_guanyu_prefix: "魔",
	sxrmhanguo: "撼国",
	sxrmhanguo_info: `每轮开始时，你可以选择一名上轮未以此法选择过的其他角色，扣置其所有牌直到本轮结束，且本轮内：你对其使用【杀】造成伤害后，其死亡；其可以发动无势力限制的${get.poptip("hujia")}且响应其的角色获得你一张牌。`,
	sxrmweiwo: "唯我",
	sxrmweiwo_info: `限定技，结束阶段，你可以令至多三名其他角色各获得${get.poptip("rende")}${get.poptip("qingnang")}${get.poptip("longyin")}中的一个不同技能（仅能对你发动），然后你获得${get.poptip("old_wushen")}。`,
	old_wushen: "武神",
	old_wushen_info: "锁定技，你的♥手牌视为无距离限制的【杀】。",
	"#sxrmhanguo1": "魏鼎犹铭，奸胆已破；金城尚在，兵燹曷存！",
	"#sxrmhanguo2": "大江如带，群鼠何居？钟山蛇犬，匍匐待宽！",
	"#sxrmhanguo3": "九州劳吾九战而已，且问尔欲求何援？",
	"#sxrmweiwo1": "千军投命，犹堕江海，万骨之上，唯我独尊！",
	"#sxrmweiwo2": "吾气所呼，七军皆荡；吾唾所濡，泽国俱成！",
	"#old_wushen1": "威名当著于国，我武固命此世！",
	"#old_wushen2": "天地伏于我名，万世将颂我威！",
	"#sxrm_guanyu:die": "四海之敌皆欲斩我，然能灭我者，唯我也……",
	"#rende_sxrm_guanyu1": "小国何图大业？所仗唯我一人！",
	"#rende_sxrm_guanyu2": "关某何许人也？岂与老革俗子同列！",
	"#qingnang_sxrm_guanyu1": "我固天神也，凡子何故见怪？",
	"#qingnang_sxrm_guanyu2": "神人自决生死，不劳医叟费心！",
	"#longyin_sxrm_guanyu1": "尔甚无能，竟劳我斩此侪类！",
	"#longyin_sxrm_guanyu2": "蠢子自可返荆，休要误我战事！",
};

export const characterTitle = {
	sxrm_guanyu: "四海仰鼻息",
};

export const characterIntro = {
	sxrm_guanyu: "&ensp;“曹孟德，重逢之期指日可待。”&ensp;<br>“彼时当与君共话此途之宵小————君亦居此。”",
};

export const rank = "ap";

export const rarity = "legend";
