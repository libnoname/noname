import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_sunjian: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 5,
		skills: ["starruijun", "stargangyi"],
	},
};

export const skill = {
	//星孙坚
	starruijun: {
		audio: 2,
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || !player.isPhaseUsing()) {
					return num;
				}
				if (get.tag(card, "recover")) {
					if (player.needsToDiscard()) {
						return num / 3;
					}
					return 0;
				}
				if (player.hasSkill("starruijun_effect")) {
					return num;
				}
				const info = get.info(card);
				if (info?.toself) {
					return num;
				}
				if (
					game.hasPlayer(cur => {
						return (
							player.canUse(card, cur, true, true) &&
							get.attitude(player, cur) < 0 &&
							get.effect(cur, card, player, player) > 0 &&
							get.damageEffect(cur, player, player) > 0 &&
							!cur.hasSkillTag("filterDamage", null, {
								player,
								card,
							})
						);
					})
				) {
					return num + 2;
				}
				return num / 10;
			},
		},
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (
				!player.isPhaseUsing() ||
				player.hasHistory("useCard", evt => {
					if (evt === event.getParent()) {
						return false;
					}
					const targets = evt.targets;
					return evt.isPhaseUsing() && targets.some(target => target !== player);
				})
			) {
				return false;
			}
			return event.isFirstTarget && (event.targets || []).some(target => target !== player && target.isIn());
		},
		locked: false,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), `选择其中一名目标角色，摸${get.cnNumber(player.getDamagedHp() + 1)}张牌，令所有除其外的其他角色不在你的攻击范围内，且你对其造成的伤害逐次增加。`, (card, player, target) => {
					return target != player && get.event().getTrigger().targets.includes(target) && target.isIn();
				})
				.set("ai", target => {
					const player = get.player(),
						original = get.event().original,
						draw = 1 + player.getDamagedHp();
					if (Array.isArray(original)) {
						if (original.includes(target)) {
							return -get.attitude(player, target);
						}
						return 0;
					}
					if (get.attitude(player, target) >= 0) {
						return draw * get.effect(player, { name: "draw" }, player, player) - original;
					}
					let shas = player.getCardUsable("sha"),
						filterDamage = target.hasSkillTag("filterDamage", null, {
							player,
						}),
						idx = filterDamage ? 1 : 0;
					return (
						player.countCards("hs", card => {
							if (get.info(card).toself || !player.canUse(card, target, false, true)) {
								return 0;
							}
							let eff = get.effect(target, card, player, player);
							if (eff <= 0) {
								return 0;
							}
							if (card.name === "sha" && shas-- <= 0) {
								return 0;
							}
							if (!get.tag(card, "damage") || get.type(card, null, player) === "delay") {
								return eff;
							}
							if (!filterDamage && idx < 3) {
								idx += 0.65;
							}
							return eff * idx;
						}) +
						draw * get.effect(player, { name: "draw" }, player, player) -
						original
					);
				})
				.set(
					"original",
					(function () {
						const cards = player.getCards("hs");
						let shas = player.getCardUsable("sha"), //【杀】的剩余使用次数
							damage = trigger.targets
								.filter(tar => {
									//筛选目标中可狙敌人
									return (
										get.attitude(player, tar) < 0 &&
										get.damageEffect(tar, player, player) > 0 &&
										!tar.hasSkillTag("filterDamage", null, {
											player,
										})
									);
								})
								.map(i => [i, 0]),
							eff = 0;
						for (let card of cards) {
							if (card.name === "sha" && shas-- <= 0) {
								continue;
							} //【杀】只能用次数上限张
							if (get.info(card).toself) {
								continue;
							}
							if (get.tag(card, "damage") && get.type(card, null, player) !== "delay") {
								for (let arr of damage) {
									if (player.canUse(card, arr[0], false, true) && get.effect(arr[0], card, player, player) > 0) {
										arr[1]++; //统计每个可狙敌人可以用的伤害牌数
										if (arr[1] > 4) {
											return damage
												.filter(cur => {
													return cur[1] > 3;
												})
												.map(i => i[0]);
										} //针对目标中敌方角色的伤害牌已经足够多，为降低计算开销直接狙他
									}
								}
							}
							let val = player.getUseValue(card, true, true);
							if (val <= 0) {
								continue;
							}
							eff += val; //正常对其他人用牌的总收益
						}
						return eff;
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.draw(player.getDamagedHp() + 1);
			player.addTempSkill("starruijun_effect", "phaseChange");
			player.markAuto("starruijun_effect", event.targets[0]);
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (!target || target === player || player._starruijun_effect_use || !player.isPhaseUsing() || player.countSkill("starruijun")) {
						return;
					}
					player._starruijun_effect_use = true;
					if (
						get.attitude(player, target) < 0 &&
						get.damageEffect(target, player, player) > 0 &&
						!target.hasSkillTag("filterDamage", null, {
							player,
							card,
						})
					) {
						delete player._starruijun_effect_use;
						return [1, 1 + player.getDamagedHp(), 1, -1.8 * player.countCards("hs", i => get.tag(i, "damage") && get.type(i) != "delay")];
					}
					delete player._starruijun_effect_use;
				},
			},
			threaten(player, target) {
				if (target.hp < 3) {
					return 9 / (1 + target.getHp());
				}
				return 1 + 0.3 * target.getDamagedHp();
			},
		},
		subSkill: {
			effect: {
				audio: "starruijun",
				trigger: {
					source: "damageBegin2",
				},
				filter(event, player) {
					if (!player.getStorage("starruijun_effect").includes(event.player)) {
						return false;
					}
					let evt = event.getParent("phaseUse");
					return (
						evt &&
						player.hasHistory("sourceDamage", evt2 => {
							return evt2.source === player && evt2.player === event.player && evt2.getParent("phaseUse") === evt;
						})
					);
				},
				charlotte: true,
				forced: true,
				onremove: true,
				async content(event, trigger, player) {
					let num = 1;
					const evts = player.getHistory("sourceDamage", evt => {
						return evt.source === player && evt.player === trigger.player && evt.getParent("phaseUse") === trigger.getParent("phaseUse");
					});
					if (evts.length) {
						num += evts.lastItem.num;
					}
					trigger.num = Math.min(5, num);
				},
				ai: {
					damageBonus: true,
					skillTagFilter(player, tag, arg) {
						if (tag !== "damageBonus") {
							return false;
						}
						return (
							arg &&
							arg.target &&
							player.hasHistory("sourceDamage", evt => {
								return evt.source === player && evt.player === arg.target && evt.getParent("phaseUse") === _status.event.getParent("phaseUse");
							})
						);
					},
					effect: {
						player(card, player, target) {
							if (!target || !player.getStorage("starruijun_effect").includes(target) || !get.tag(card, "damage")) {
								return;
							}
							return [2.5, 0, 2.5, 0];
						},
					},
				},
				mod: {
					inRange(from, to) {
						if (!from.getStorage("starruijun_effect").includes(to)) {
							return false;
						}
					},
					targetInRange(card, player, target) {
						if (player.getStorage("starruijun_effect").includes(target)) {
							return true;
						}
					},
				},
			},
		},
	},
	stargangyi: {
		audio: 2,
		trigger: {
			source: "damage",
		},
		silent: true,
		forced: true,
		group: "stargangyi_recover",
		async content(event, trigger, player) {
			player.addTempSkill("stargangyi_access");
		},
		ai: {
			halfneg: true,
		},
		subSkill: {
			recover: {
				audio: "stargangyi",
				trigger: {
					player: "recoverBegin",
				},
				filter(event, player) {
					const evt = event.getParent(3);
					if (!player.isDying() || evt.type !== "dying") {
						return false;
					}
					return ["tao", "jiu"].includes(event.getParent().name);
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.num++;
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (target.hp <= 0 && get.tag(card, "recover")) {
								return 2;
							}
						},
					},
				},
			},
			access: {
				charlotte: true,
			},
		},
		mod: {
			cardEnabled(card, player) {
				if (player.hasSkill("stargangyi_access")) {
					return;
				}
				if (player === _status.currentPhase && card.name === "tao") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.hasSkill("stargangyi_access")) {
					return;
				}
				if (player === _status.currentPhase && card.name === "tao") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	star_sunjian: "星孙坚",
	star_sunjian_prefix: "星",
	starruijun: "锐军",
	starruijun_info: "当你于出牌阶段首次使用牌指定其他角色为目标后，你可以选择其中一名目标角色并摸X张牌（X为你已损失的体力值+1）。直到此阶段结束，除其外的其他角色均不在你的攻击范围内，你对其使用牌无距离限制，且当你对其造成非首次伤害时，此伤害值改为Y（Y为你此阶段上次对其造成的伤害值+1，至多为5）。",
	stargangyi: "刚毅",
	stargangyi_info: "锁定技。①你的回合内，若你本回合没有造成过伤害，你不能使用【桃】。②当你处于濒死状态时，以你为目标的【桃】或【酒】的回复值+1。",
	"#starruijun1": "三军夺锐，势不可挡。",
	"#starruijun2": "士如钢锋，可破三属之甲。",
	"#stargangyi1": "不见狼居胥，何妨马革裹尸。",
	"#stargangyi2": "既无功，不受禄。",
	"#star_sunjian:die": "身怀宝器，必受群狼觊觎……",
};

export const characterTitle = {
	star_sunjian: "破虏将军",
};

export const rank = "bp";

export const rarity = "epic";
