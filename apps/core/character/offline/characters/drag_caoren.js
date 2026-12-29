import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["draglizhong", "dragjuesui"],
	},
};

export const skill = {
	//龙曹仁
	draglizhong: {
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			const choiceList = ["将任意张装备牌至于任意名角色的装备区", "令你或任意名装备区里有牌的角色摸一张牌"];
			const choices = ["置入装备", "团体摸牌", "cancel2"];
			if (
				!player.countCards("he", card => {
					if (get.type(card) !== "equip") {
						return false;
					}
					return game.hasPlayer(target => target.canEquip(card));
				})
			) {
				choices.shift();
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			const { control } = await player
				.chooseControl(choices)
				.set("prompt", `###${get.prompt(event.skill)}###选择首先执行的一项`)
				.set("choiceList", choiceList)
				.set("ai", () => get.event().controls[0])
				.forResult();
			event.result = { bool: control !== "cancel2", cost_data: control };
		},
		async content(event, trigger, player) {
			let choices = ["置入装备", "团体摸牌"];
			let used = false;
			if (event.cost_data === "团体摸牌") {
				choices.reverse();
			}
			choices.push(event.cost_data);
			for (let i = 1; i <= 3; i++) {
				if (i === 3 && used) {
					break;
				}
				switch (choices[i - 1]) {
					case "置入装备": {
						while (
							player.hasCard(card => {
								if (get.type(card) !== "equip") {
									return false;
								}
								return game.hasPlayer(target => target.canEquip(card));
							}, "he")
						) {
							const { bool, cards, targets } = await player
								.chooseCardTarget({
									prompt: "厉战：将一张装备牌置于一名角色的装备区",
									filterCard(card) {
										return get.type(card) === "equip";
									},
									position: "he",
									filterTarget(card, player, target) {
										return target.canEquip(card);
									},
									ai1(card) {
										return 6 - get.value(card);
									},
									ai2(target) {
										const player = get.event().player;
										const att = get.attitude(player, target);
										if (att <= 0 || target.countCards("e")) {
											return 0;
										}
										return att * (target === player ? 1 : 3);
									},
								})
								.forResult();
							if (bool) {
								if (i === 1 && !used) {
									used = true;
								}
								const card = cards[0];
								const target = targets[0];
								player.line(target);
								if (target !== player) {
									player.$give(card, target, false);
								}
								await game.delay(0.5);
								await target.equip(card);
							} else {
								break;
							}
						}
						break;
					}
					case "团体摸牌": {
						const result = await player
							.chooseTarget(
								"厉战：令你或任意名装备区有牌的角色摸一张牌",
								(card, player, target) => {
									if (target !== player && !target.countCards("e")) {
										return false;
									}
									if (ui.selected.targets.length) {
										const choose = ui.selected.targets[0];
										if (choose === player && !player.countCards("e")) {
											return false;
										}
									}
									return true;
								},
								[1, Infinity]
							)
							.set("multitarget", true)
							.set("complexTarget", true)
							.set("ai", target => {
								const player = get.event().player;
								if (!player.countCards("e")) {
									if (game.countPlayer(choose => choose.countCards("e") && get.attitude(player, choose) > 0) > 1 && target === player) {
										return 0;
									}
								}
								return get.attitude(player, target);
							})
							.forResult();
						if (result.bool) {
							if (i === 1 && !used) {
								used = true;
							}
							const targets = result.targets.sortBySeat();
							player.line(targets);
							choices.addArray(targets);
							for (const target of targets) {
								await target.draw("nodelay");
							}
							await game.delayx();
						}
						break;
					}
				}
			}
			choices = choices.slice(3);
			if (choices.length) {
				choices.sortBySeat();
				player.line(choices);
				for (const target of choices) {
					target.addTempSkill("draglizhong_effect", "roundStart");
				}
				await game.delayx();
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + 2;
					},
				},
				enable: "chooseToUse",
				filterCard: true,
				position: "e",
				viewAs: { name: "wuxie" },
				filter(event, player) {
					return player.countCards("e") > 0;
				},
				viewAsFilter(player) {
					return player.countCards("e") > 0;
				},
				prompt: "将一张装备区的牌当作【无懈可击】使用",
				check(card) {
					return 8 - get.equipValue(card);
				},
				mark: true,
				marktext: "守",
				intro: { content: "手牌上限+2，可将装备区的牌当作【无懈可击】使用" },
			},
		},
	},
	//撅碎（难视
	dragjuesui: {
		trigger: { global: "dying" },
		filter(event, player) {
			return !player.getStorage("dragjuesui").includes(event.player) && event.player.hasEnabledSlot();
		},
		check(event, player) {
			const target = event.player;
			if (get.attitude(player, target) <= 0) {
				return false;
			}
			return player.countCards("hs", card => player.canSaveCard(card, target)) + target.countCards("hs", card => target.canSaveCard(card, target)) < 1 - target.hp;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			player.markAuto("dragjuesui", [target]);
			const { bool } = await target.chooseBool("是否将体力值回复至1点并废除装备栏？").forResult();
			if (bool) {
				await target.recoverTo(1);
				const disables = [];
				for (let i = 1; i <= 5; i++) {
					for (let j = 0; j < target.countEnabledSlot(i); j++) {
						disables.push(i);
					}
				}
				if (disables.length) {
					await target.disableEquip(disables);
				}
				target.addSkill("dragjuesui_wusheng");
			} else {
				target.chat("拒绝！");
			}
		},
		init(player) {
			if (player.getStorage("dragjuesui").length) {
				player.markSkill("dragjuesui");
			}
		},
		intro: { content: "已对$发动过此技能" },
		subSkill: {
			wusheng: {
				charlotte: true,
				mark: true,
				marktext: "碎",
				intro: { content: "殊死一搏！可将黑色非基本牌当作无次数限制的【杀】使用" },
				mod: {
					cardUsable(card, player, num) {
						if (card.storage && card.storage.dragjuesui) {
							return Infinity;
						}
					},
				},
				enable: ["chooseToUse", "chooseToRespond"],
				filterCard(card, player) {
					return get.color(card) === "black" && get.type(card) !== "basic";
				},
				position: "hse",
				viewAs: { name: "sha", storage: { dragjuesui: true } },
				viewAsFilter(player) {
					if (!player.countCards("hes", card => get.color(card) === "black" && get.type(card) !== "basic")) {
						return false;
					}
				},
				prompt: "将一张黑色非基本牌当作无次数限制的【杀】使用或打出",
				check(card) {
					return 7 - get.value(card);
				},
				ai: {
					order(item, player) {
						if (!player || !_status.event.type || _status.event.type !== "phase") {
							return 0.1;
						}
						return get.order({ name: "sha" }, player) * 0.99;
					},
					respondSha: true,
					skillTagFilter(player) {
						if (!player.countCards("hes", card => get.color(card) === "black" && get.type(card) !== "basic")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	drag_caoren: "龙曹仁",
	drag_caoren_prefix: "龙",
	draglizhong: "厉众",
	draglizhong_info: "结束阶段，你可以以任意顺序选择执行任意项：①将任意张装备牌置入任意名角色的装备区；②令你或任意名装备区里有牌的角色各摸一张牌。然后本次成为〖厉众②〗的角色于本轮手牌上限+2且可以将装备区的牌当作【无懈可击】使用。",
	dragjuesui: "玦碎",
	dragjuesui_info: "每名角色限一次，一名角色进入濒死状态时，你可以令其选择是否将体力值回复至1点并废除装备栏。若其选择是，则其本局游戏获得以下效果：你可以将一张黑色非基本牌当作无次数限制的【杀】使用或打出。",
};

export const characterTitle = {
	drag_caoren: "玉钤奉国",
};

export const rank = "a";

export const rarity = "epic";
