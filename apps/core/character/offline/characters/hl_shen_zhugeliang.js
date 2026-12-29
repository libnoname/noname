import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hl_shen_zhugeliang: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["qixing", "pekuangfeng", "petianlin"],
		groupInGuozhan: "shu",
		dieAudio: ["shen_zhugeliang"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//虎牢神诸葛亮
	pekuangfeng: {
		audio: "kuangfeng",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getExpansions("qixing").length;
		},
		async cost(event, trigger, player) {
			const {
				bool,
				targets,
				links: cost_data,
			} = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), player.getExpansions("qixing")],
					selectButton: [1, game.countPlayer()],
					filterTarget: true,
					selectTarget() {
						return ui.selected.buttons.length;
					},
					complexSelect: true,
					ai1(button) {
						if (game.hasPlayer(target => get.attitude(get.player(), target) < 0)) {
							return 1;
						}
						return 0;
					},
					ai2(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.forResult();
			event.result = {
				bool: bool,
				targets: targets?.sortBySeat(),
				cost_data: cost_data,
			};
		},
		async content(event, trigger, player) {
			const { targets, cost_data: cards } = event;
			targets.forEach(target => {
				target.addAdditionalSkill(`${event.name}_${player.playerid}`, `${event.name}_mark`);
				target.markAuto(`${event.name}_mark`, [player]);
			});
			player.addTempSkill(`${event.name}_effect`, { player: "phaseBeginStart" });
			await player.loseToDiscardpile(cards);
			await game.doAsyncInOrder(game.filterPlayer(), async target => {
				const card = get.autoViewAs({ name: "sha", nature: "fire", isCard: true });
				if (target.hasUseTarget(card, false, false)) {
					await target.chooseUseTarget({ card, addCount: false, nodistance: true, forced: true });
				}
			});
		},
		subSkill: {
			mark: {
				charlotte: true,
				intro: {
					content(storage) {
						return `共有${storage.length}枚标记`;
					},
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "fireDamage") && current < 0) {
								return 1.5;
							}
						},
					},
				},
			},
			effect: {
				audio: "pekuangfeng",
				trigger: { global: "damageBegin3" },
				filter(event, player) {
					return event.hasNature("fire") && event.player.getStorage("pekuangfeng_mark").includes(player);
				},
				charlotte: true,
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.num++;
				},
				onremove(player) {
					game.countPlayer2(current => {
						if (current.getStorage("pekuangfeng_mark").includes(player)) {
							current.unmarkAuto("pekuangfeng_mark", player);
							current.removeAdditionalSkill(`pekuangfeng_${player.playerid}`);
						}
					}, true);
				},
			},
		},
		ai: {
			combo: "qixing",
		},
	},
	petianlin: {
		audio: "dawu",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getExpansions("qixing").length;
		},
		async cost(event, trigger, player) {
			const {
				bool,
				targets,
				links: cost_data,
			} = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), player.getExpansions("qixing")],
					selectButton: [1, game.countPlayer()],
					filterTarget: true,
					selectTarget() {
						return ui.selected.buttons.length;
					},
					complexSelect: true,
					ai1(button) {
						const { player, allUse } = get.event();
						const targets = game.filterPlayer(target => {
							if (target.isMin() || target.hasSkill("biantian2") || target.hasSkill("petianlin_mark")) {
								return false;
							}
							const att = get.attitude(player, target);
							if (att >= 4) {
								if (target.hp > 2 && (target.isHealthy() || target.hasSkillTag("maixie"))) {
									return false;
								}
								if (allUse || target.hp === 1) {
									return true;
								}
								if (target.hp === 2 && target.countCards("he") <= 2) {
									return true;
								}
							}
							return false;
						});
						if (ui.selected.buttons.length < targets.length) {
							return 1;
						}
						return 0;
					},
					ai2(target) {
						const { player, allUse } = get.event();
						if (target.isMin() || target.hasSkill("biantian2") || target.hasSkill("petianlin_mark")) {
							return 0;
						}
						const att = get.attitude(player, target);
						if (att >= 4) {
							if (target.hp > 2 && (target.isHealthy() || target.hasSkillTag("maixie"))) {
								return 0;
							}
							if (allUse || target.hp === 1) {
								return att;
							}
							if (target.hp === 2 && target.countCards("he") <= 2) {
								return att * 0.7;
							}
							return 0;
						}
						return -1;
					},
				})
				.set("allUse", player.getExpansions("qixing").length >= game.countPlayer(current => get.attitude(player, current) > 4) * 2)
				.forResult();
			event.result = {
				bool: bool,
				targets: targets?.sortBySeat(),
				cost_data: cost_data,
			};
		},
		async content(event, trigger, player) {
			const { targets, cost_data: cards } = event;
			targets.forEach(target => {
				target.addAdditionalSkill(`${event.name}_${player.playerid}`, `${event.name}_mark`);
				target.markAuto(`${event.name}_mark`, [player]);
			});
			player.addTempSkill(`${event.name}_effect`, { player: "phaseBeginStart" });
			await player.loseToDiscardpile(cards);
		},
		ai: {
			combo: "qixing",
		},
		subSkill: {
			effect: {
				audio: "dawu",
				trigger: { global: "damageBegin4" },
				filter(event, player) {
					return !event.hasNature("thunder") && event.player.getStorage("petianlin_mark").includes(player);
				},
				forced: true,
				charlotte: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.cancel();
					await player.draw({ num: player.countExpansions("qixing") });
				},
				onremove(player) {
					game.countPlayer2(current => {
						if (current.getStorage("petianlin_mark").includes(player)) {
							current.unmarkAuto("petianlin_mark", [player]);
							current.removeAdditionalSkill(`petianlin_${player.playerid}`);
						}
					}, true);
				},
			},
			mark: {
				charlotte: true,
				ai: {
					nofire: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage") && !get.tag(card, "thunderDamage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
				intro: {
					content(storage) {
						return `共有${storage.length}枚标记`;
					},
				},
			},
		},
	},
};

export const translate = {
	hl_shen_zhugeliang: "虎牢神诸葛亮",
	hl_shen_zhugeliang_prefix: "虎牢|神",
	pekuangfeng: "狂风",
	pekuangfeng_info: "回合结束时，你可移去任意张“星”并选择等量名角色，直到你的下回合开始前，这些角色受到火焰伤害时，此伤害+1。若如此做，你可令所有角色依次视为使用一张无距离限制的火【杀】 。",
	petianlin: "天霖",
	petianlin_info: "回合结束时，你可移去任意张“星”并选择等量名角色，直到你的下回合开始前，这些角色受到非雷电伤害时，你防止此伤害并摸X张牌（X为你武将牌上“星”牌的数量）。",
};

export const characterTitle = {
	hl_shen_zhugeliang: "赤壁唤风",
};

export const rank = "am";

export const rarity = "epic";
