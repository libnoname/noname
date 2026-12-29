import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_liubei: {
		sex: "male",
		group: "shen",
		hp: 6,
		skills: ["nzry_longnu", "nzry_jieying"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//神刘备
	nzry_longnu: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				if (storage) {
					return "锁定技，出牌阶段开始时，你减1点体力上限并摸体力值张牌，然后本阶段内你的锦囊牌均视为雷【杀】（无次数限制且不计入次数限制）";
				}
				return "锁定技，出牌阶段开始时，你失去1点体力并摸已损失体力值张牌，然后本阶段内你的红色手牌均视为火【杀】（无距离限制）";
			},
		},
		trigger: {
			player: "phaseUseBegin",
		},
		forced: true,
		async content(event, trigger, player) {
			const storage = player.getStorage(event.name, false);
			player.changeZhuanhuanji(event.name);
			let num;
			if (storage) {
				await player.loseMaxHp();
				num = player.getHp();
			} else {
				await player.loseHp();
				num = player.getDamagedHp();
			}
			if (num > 0) {
				await player.draw({ num });
			}
			if (storage) {
				player.addTempSkill("nzry_longnu_2", "phaseUseAfter");
			} else {
				player.addTempSkill("nzry_longnu_1", "phaseUseAfter");
			}
		},
		subSkill: {
			1: {
				charlotte: true,
				mod: {
					cardname(card, player) {
						if (get.color(card) === "red") {
							return "sha";
						}
					},
					cardnature(card, player) {
						if (get.color(card) === "red") {
							return "fire";
						}
					},
					targetInRange(card) {
						if (get.color(card) === "red") {
							return true;
						}
					},
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "respondSha") && current < 0) {
								return 0.6;
							}
						},
					},
					respondSha: true,
				},
			},
			2: {
				charlotte: true,
				mod: {
					cardname(card, player) {
						if (["trick", "delay"].includes(lib.card[card.name].type)) {
							return "sha";
						}
					},
					cardnature(card, player) {
						if (["trick", "delay"].includes(lib.card[card.name].type)) {
							return "thunder";
						}
					},
					cardUsable(card, player) {
						if (card.name == "sha" && game.hasNature(card, "thunder")) {
							return Infinity;
						}
					},
				},
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					return event.card.name === "sha" && game.hasNature(event.card, "thunder") && event.addCount !== false;
				},
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					if (player.stat[player.stat.length - 1].card.sha > 0) {
						player.stat[player.stat.length - 1].card.sha--;
					}
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "respondSha") && current < 0) {
								return 0.6;
							}
						},
					},
					respondSha: true,
				},
			},
		},
		ai: {
			fireAttack: true,
			halfneg: true,
			threaten: 1.05,
		},
	},
	nzry_jieying: {
		audio: 2,
		trigger: {
			player: ["linkBefore", "enterGame"],
			global: "phaseBefore",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "link") {
				return player.isLinked();
			}
			return (event.name != "phase" || game.phaseNumber === 0) && !player.isLinked();
		},
		async content(event, trigger, player) {
			if (trigger.name != "link") {
				await player.link(true);
			} else {
				trigger.cancel();
			}
		},
		group: "nzry_jieying_phaseJieshu",
		global: "nzry_jieying_global",
		subSkill: {
			phaseJieshu: {
				audio: "nzry_jieying",
				trigger: {
					player: "phaseJieshuBegin",
				},
				filter(event, player) {
					return game.hasPlayer(function (current) {
						return current != player && !current.isLinked();
					});
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: "结营：请选择横置的目标",
							forced: true,
							filterTarget(card, player, target) {
								return target != player && !target.isLinked();
							},
							ai(target) {
								return get.effect(target, { name: "tiesuo" }, player, player);
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					await targets[0].link(true);
					const result = await player
						.chooseTarget({
							prompt: "结营：请选择摸牌的目标",
							forced: true,
							selectTarget: [1, Infinity],
							filterTarget(card, player, target) {
								return target.isLinked();
							},
							ai(target) {
								return get.effect(target, { name: "draw" }, player, player);
							},
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						result.targets.sortBySeat(player);
						player.logSkill(event.name, result.targets);
						player.line(result.targets);
						await game.asyncDraw(result.targets);
					}
				},
			},
			global: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						if (
							game.hasPlayer(function (current) {
								return current.hasSkill("nzry_jieying");
							}) &&
							player.isLinked()
						) {
							return num + 2;
						}
					},
				},
			},
		},
		ai: {
			noLink: true,
			effect: {
				target(card) {
					if (card.name === "tiesuo") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	shen_liubei: "神刘备",
	shen_liubei_prefix: "神",
	nzry_longnu: "龙怒",
	nzry_longnu_info: "转换技，锁定技。出牌阶段开始时，阳：你失去1点体力并摸等同于你损失体力值张牌，然后本回合你的红色手牌均视为火【杀】（无距离限制）；阴：你减1点体力上限并摸等同于你体力值张牌，然后本回合你的锦囊牌均视为雷【杀】（无次数限制且不计入次数限制）。",
	nzry_jieying: "结营",
	nzry_jieying_info: "锁定技，你始终处于横置状态；已横置的角色手牌上限+2；结束阶段，你横置一名其他角色，然后令任意已横置的角色各摸一张牌。",
	"#nzry_longnu1": "龙怒降临，岂是尔等凡人可抗？",
	"#nzry_longnu2": "龙意怒火，汝皆不能逃脱。",
	"#nzry_jieying1": "桃园结义，营一世之交。",
	"#nzry_jieying2": "结草衔环，报兄弟大恩。",
	"#shen_liubei:die": "桃园依旧，来世再结……",
};

export const dynamicTranslate = {
	nzry_longnu(player) {
		const bool = player.hasSkill("nzry_longnu_2") || player.storage.nzry_longnu;
		let yang = "你失去1点体力并摸等同于你损失体力值张牌，然后本回合你的红色手牌均视为火【杀】（无距离限制）",
			yin = "你减1点体力上限并摸等同于你体力值张牌，然后本回合你的锦囊牌均视为雷【杀】（无次数限制且不计入次数限制）";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，锁定技。出牌阶段开始时，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	shen_liubei: "誓守桃园义",
};

export const rank = "bp";

export const rarity = "epic";
