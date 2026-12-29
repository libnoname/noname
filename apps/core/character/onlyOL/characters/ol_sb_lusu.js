import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olsbduduan", "olsbyinglve", "olsbmengshi"],
	},
};

export const skill = {
	//谋鲁肃
	olsbduduan: {
		audio: 2,
		phasename: ["phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard"],
		trigger: {
			player: "phaseBegin",
		},
		//frequent: true,
		check: () => true,
		async content(event, trigger, player) {
			await player.draw();
			const phasename = get.info(event.name).phasename,
				isPhase = name => phasename.includes(name.split("|")[0]);
			const list = trigger.phaseList.map((name, index) => [index + 1, "", name.split("|")[0]]);
			if (list?.some(info => isPhase(info[2]) && !player.getStorage(event.name + "_used").includes(info[2]))) {
				const result = await player
					.chooseButton(
						[
							"独断：请选择一个阶段于本回合跳过",
							[
								list.filter(info => {
									return isPhase(info[2]) && !player.getStorage(event.name + "_used").includes(info[2]);
								}),
								(item, type, position, noclick, node) => {
									let showCard = [item[0], item[1], `lusu_${item[2]}`];
									node = ui.create.buttonPresets.vcard(showCard, type, position, noclick);
									node.node.info.innerHTML = `<span style = "color:#ffffff">${item[0]}</span>`;
									node.node.info.style["font-size"] = "20px";
									node._link = node.link = item;
									node._customintro = uiintro => {
										uiintro.add(get.translation(node._link[2]));
										uiintro.addText(`此阶段为本回合第${get.cnNumber(node._link[0], true)}个阶段`);
										return uiintro;
									};
									return node;
								},
							],
						],
						true
					)
					.set("forceAuto", true)
					.forResult();
				let choice = result?.links[0];
				player.addSkill(event.name + "_used");
				player.markAuto(event.name + "_used", choice[2]);
				let phase = trigger.phaseList[choice[0] - 1].replace(choice[2], `skip${choice[2].slice(5)}-${event.name}`);
				trigger.phaseList[choice[0] - 1] = phase;
				const list2 = trigger.phaseList.filter((name, index) => isPhase(name) && index != choice[0] - 1);
				if (list2.length > 1) {
					if (list2.length == 2) {
						const indexList = list2.map(name => trigger.phaseList.indexOf(name));
						[trigger.phaseList[indexList[0]], trigger.phaseList[indexList[1]]] = [trigger.phaseList[indexList[1]], trigger.phaseList[indexList[0]]];
						return;
					}
					const choices = trigger.phaseList.reduce((list, name, index) => (index != choice[0] - 1 && isPhase(name) ? [...list, [index + 1, "", name.split("|")[0]]] : list), []);
					const indexList = choices.map(i => i[0] - 1);
					const result2 = await player
						.chooseToMove("独断：交换另外两个阶段", true)
						.set("checkMove", moved => {
							const { choices } = get.event();
							const list = moved[0].reduce((list, i, index) => (choices[index][0] != i[0] ? [...list, i[0]] : list), []).sort();
							return list;
						})
						.set("choices", choices)
						.set("list", [
							[
								"剩余阶段",
								[
									choices,
									(item, type, position, noclick, node) => {
										let showCard = [item[0], item[1], `lusu_${item[2]}`];
										node = ui.create.buttonPresets.vcard(showCard, type, position, noclick);
										node.node.info.innerHTML = `<span style = "color:#ffffff">${item[0]}</span>`;
										node.node.info.style["font-size"] = "20px";
										node._link = node.link = item;
										node._customintro = uiintro => {
											uiintro.add(get.translation(node._link[2]));
											uiintro.addText(`此阶段为本回合第${get.cnNumber(node._link[0], true)}个阶段`);
											return uiintro;
										};
										return node;
									},
								],
							],
						])
						.set("filterOk", moved => {
							return get.event().checkMove(moved).length == 2;
						})
						.set("filterMove", (from, to, moved) => {
							if (!to?.link || !from?.link) {
								return false;
							}
							const list = get.event().checkMove(moved);
							if (list.length < 2) {
								return true;
							}
							if (list.length == 2) {
								if ([from.link[0], to.link[0]].sort().every((num, i) => num == list[i])) {
									return true;
								}
							}
							return false;
						})
						.set("processAI", list => {
							let moved = list[0][1][0].slice(0);
							return [[moved.at(-1), ...moved.slice(1, -1), moved.at(0)]];
						})
						.forResult();
					if (!result2?.bool) {
						return;
					}
					indexList.forEach((i, index) => {
						trigger.phaseList[i] = result2.moved[0][index][2];
					});
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已跳过 $",
				},
			},
			skip: {
				trigger: {
					player: ["phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard"].map(i => i + "Before"),
				},
				charlotte: true,
				popup: false,
				forced: true,
				onremove: true,
				filter(event, player) {
					if (!player.getStorage("olsbduduan_skip").includes(event.name)) {
						return false;
					}
					return !event._extraPhaseReason;
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
		},
	},
	olsbyinglve: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getStorage("olsbyinglve_used").length < 2;
		},
		position: "he",
		chooseButton: {
			dialog(_, player) {
				const dialog = ui.create.dialog("英略：请选择一项", "hidden");
				const list = [];
				if (!player.getStorage("olsbyinglve_used").includes(0)) {
					list.push([0, "令一名角色失去1点体力，其下个摸牌阶段摸牌数+2"]);
				}
				if (!player.getStorage("olsbyinglve_used").includes(1)) {
					list.push([1, "令一名角色摸两张牌，其下个弃牌阶段内手牌上限-2"]);
				}
				dialog.add([list, "textbutton"]);
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				return 1;
			},
			backup(links, player) {
				return {
					audio: "olsbyinglve",
					choice: links[0],
					filterTarget: true,
					async content(event, trigger, player) {
						const choice = get.info(event.name).choice;
						const target = event.targets[0];
						player.addTempSkill("olsbyinglve_used", "phaseUseAfter");
						player.markAuto("olsbyinglve_used", [choice]);
						if (choice == 0) {
							await target.loseHp();
							target
								.when({ player: "phaseDrawBegin2" })
								.filter(evt => !evt.numFixed)
								.step(async (event, trigger, player) => {
									trigger.num += 2;
								});
						} else {
							await target.draw(2);
							target.when({ player: "phaseDiscardBegin" }).step(async (event, trigger, player) => {
								player.addTempSkill("olsbyinglve_debuff", ["phaseBeforeStart", "phaseChange", "phaseAfter"]);
								player.addMark("olsbyinglve_debuff", 2, false);
							});
						}
					},
					ai: {
						result: {
							target(player, target) {
								const choice = get.info("olsbyinglve_backup");
								if (choice === 0) {
									return get.effect(target, { name: "losehp" }, player, player);
								} else {
									return get.effect(target, { name: "draw" }, player, player);
								}
							},
						},
					},
				};
			},
			prompt(links, player) {
				const choice = links[0];
				let str;
				if (choice == 0) {
					str = "令一名角色失去1点体力，下个摸牌阶段摸牌数+2";
				} else {
					str = "令一名角色摸两张牌，其下个弃牌阶段内手牌上限-2";
				}
				return `###英略###<div class="text center">${str}</div>`;
			},
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
			used: {
				onremove: true,
				charlotte: true,
			},
			debuff: {
				onremove: true,
				charlotte: true,
				markimage: "image/card/handcard.png",
				intro: {
					content: "手牌上限-#",
				},
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("olsbyinglve_debuff");
					},
				},
			},
		},
	},
	olsbmengshi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		skillAnimation: true,
		limited: true,
		animationColor: "wood",
		filter(event, player) {
			return (
				game
					.filterPlayer(target => target !== player)
					.map(current => {
						return current.getHp();
					})
					.toUniqued().length >= 2
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (target == player) {
						return false;
					}
					return ui.selected.targets.every(current => current.getHp() != target.getHp());
				})
				.set("selectTarget", 2)
				.set("multitarget", true)
				.set("ai", target => {
					const player = get.player();
					const trigger = _status.event.getTrigger();
					const getCache = (trigger, player) => {
						let cache = trigger.getTempCache("olsbmengshi", player.playerid);
						if (Array.isArray(cache)) {
							return cache;
						}
						// 角色体力值
						const hp = player.getHp();
						// 可以自救的牌数
						const save = player.countCards("hs", card => player.canSaveCard(card, player));
						// 获取所有其他角色
						const others = game.filterPlayer(current => current !== player);
						const list = [];
						for (let i = 0; i < others.length; i++) {
							for (let j = i + 1; j < others.length; j++) {
								const target1 = others[i];
								const target2 = others[j];
								// 相同体力值，pass
								if (target1.getHp() == target2.getHp()) {
									continue;
								}
								// 体力值的差值
								const diff = target1.getHp() - target2.getHp();
								// 差值的绝对值
								const num = Math.abs(diff);
								// 自救不回来，pass
								if (num >= save + hp) {
									continue;
								}
								// 按体力值排序组合，体力值低的在前
								const targets = diff > 0 ? [target2, target1] : [target1, target2];
								// 对低体力值角色的态度值
								const att1 = get.attitude(player, targets[0]);
								// 对高体力值角色的态度值
								const att2 = get.attitude(player, targets[1]);
								// 类别
								let type = "";
								// 敌敌
								if (att1 < 0 && att2 < 0) {
									type = "敌敌";
								}
								// 敌友，必须是低血队友换高血敌人
								else if (att1 > 0 && att2 < 0) {
									type = "敌友";
								}
								// 敌中，必须是低血中立换高血敌人
								else if (att1 == 0 && att2 < 0) {
									type = "敌中";
								}
								// 友友
								else if (att1 > 0 && att2 > 0) {
									type = "友友";
								}
								// 友中，必须是低血队友换高血中立
								else if (att1 == 0 && att2 > 0) {
									type = "友中";
								}
								// 中中
								else if (att1 == 0 && att2 == 0) {
									type = "中中";
								}
								// 其他的情况不管
								if (!type) {
									continue;
								}
								list.push({
									targets,
									type,
									diff: num,
								});
							}
						}
						const scoredList = list.map((item, index, array) => {
							const { targets, type, diff } = item;
							let score = 0;
							switch (type) {
								case "敌敌":
									if (["友", "中"].every(str => !array.some(item => item.type.startsWith(str)))) {
										if (diff <= 2) {
											score = 2 + Math.random() - diff;
										} else {
											score = 0;
										}
									}
									break;
								case "敌友":
									score = (diff + 1) * 20 + get.recoverEffect(targets[0], player, player) + get.effect(targets[1], { name: "losehp" }, player, player);
									break;
								case "敌中":
									score = diff * 20 + get.recoverEffect(targets[0], player, player) + get.effect(targets[1], { name: "losehp" }, player, player);
									break;
								case "友友":
									if (!array.some(item => item.type.startsWith("敌"))) {
										if (diff <= 2) {
											score = 3 + Math.random() - diff + Math.max(0, get.effect(targets[1], { name: "losehp" }, targets[1], targets[1])) / 2;
										} else {
											score = 0;
										}
									}
									break;
								case "友中":
									if (!array.some(item => item.type.startsWith("敌"))) {
										if (diff <= 2) {
											score = 4 + Math.random() - diff;
										} else {
											score = 0;
										}
									}
									break;
								case "中中":
									if (["敌", "友"].every(str => !array.some(item => item.type.startsWith(str)))) {
										if (diff <= 2) {
											score = 2 + Math.random() - diff;
										} else {
											score = 0;
										}
									}
									break;
							}
							return { ...item, score };
						});
						scoredList.sort((a, b) => b.score - a.score);
						trigger.putTempCache("olsbmengshi", player.playerid, scoredList);
						return scoredList;
					};
					const cache = getCache(trigger, player);
					if (!cache?.length || !cache[0].targets.includes(target)) {
						return 0;
					}
					return 1;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const [target1, target2] = event.targets.sortBySeat();
			if ([target1, target2].some(target => !target.isIn())) {
				player.chat("怎么肘了");
				return;
			}
			const num = Math.abs(target1.getHp() - target2.getHp());
			if (num) {
				await player.loseHp(num);
				const num1 = target1.getHp();
				const num2 = target2.getHp();
				if (num1 > num2) {
					await target1.loseHp(Math.abs(num1 - num2));
					await target2.recoverTo(num1);
				} else if (num2 > num1) {
					await target1.recoverTo(num2);
					await target2.loseHp(Math.abs(num1 - num2));
				}
			}
			player.addTempSkill("olsbmengshi_effect", { player: "dieAfter" });
			player.markAuto("olsbmengshi_effect", event.targets);
		},
		subSkill: {
			effect: {
				audio: "olsbmengshi",
				trigger: { global: ["dieAfter", "phaseEnd"] },
				charlotte: true,
				popup: false,
				forced: true,
				filter(event, player) {
					const storage = player.getStorage("olsbmengshi_effect");
					if (event.name == "die") {
						return storage.includes(event.player);
					}
					return storage.length;
				},
				async content(event, trigger, player) {
					if (trigger.name == "die") {
						player.removeSkill(event.name);
					} else {
						await player.draw();
						await player.recover();
					}
				},
				onremove: true,
				intro: { content: "每个回合结束时，摸一张牌并回复1点体力，直到$中的一名角色死亡" },
			},
		},
	},
};

export const translate = {
	ol_sb_lusu: "OL谋鲁肃",
	ol_sb_lusu_prefix: "OL谋",
	olsbduduan: "独断",
	olsbduduan_info: "回合开始时，你可以摸一张牌，跳过本回合判定、摸牌、出牌和弃牌阶段中的一个阶段（每阶段限一次），并交换其中另外两个阶段。",
	olsbyinglve: "英略",
	olsbyinglve_info: "出牌阶段各限一次，你可以令一名角色：1.失去1点体力，下个摸牌阶段摸牌数+2；2.摸两张牌，下个弃牌阶段手牌上限-2。",
	olsbmengshi: "盟势",
	olsbmengshi_info: "限定技，结束阶段，你可以选择两名其他角色并失去X点体力（X为这两名角色体力值之差且不能为0），令这两名角色交换体力值。然后直到其中一名角色死亡，每回合结束时，你摸一张牌并回复1点体力。",
	"#olsbduduan1": "图高帝之业，观曹操凶衅，不患贫而患不安。",
	"#olsbduduan2": "坐东南吴会，望九州离乱，不患寡而患不均。",
	"#olsbyinglve1": "商人趋利，察，虽万难必蹈。",
	"#olsbyinglve2": "商人择良，用，虽一布必慎。",
	"#olsbmengshi1": "盟堪市肆，近宅兴家，醉宾客而能贵东主。",
	"#olsbmengshi2": "势如明渠，决川拒海，活支流然尽注五湖。",
	"#ol_sb_lusu:die": "利来利往，黄泉路上熙攘…",
};

export const characterTitle = {
	ol_sb_lusu: "渊谟肇石城",
};

export const rank = "am";

export const rarity = "epic";
