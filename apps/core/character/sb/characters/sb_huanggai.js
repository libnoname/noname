import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbkurou", "sbzhaxiang"],
	},
};

export const skill = {
	//黄盖
	sbkurou: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "交给其他角色一张牌，若此牌为【桃】或【酒】，你失去2点体力，否则你失去1点体力",
					filterCard: true,
					position: "he",
					filterTarget: lib.filter.notMe,
					ai1(card) {
						const player = get.player();
						if ((player.hp <= 1 && !player.canSave(player)) || player.hujia >= 5) {
							return 0;
						}
						if (
							get.value(card, player) > 6 &&
							!game.hasPlayer(current => {
								return current !== player && get.attitude(current, player) > 0 && !current.hasSkillTag("nogain");
							})
						) {
							return 0;
						}
						if (
							player.hp >= 2 &&
							(card.name === "tao" ||
								(card.name === "jiu" &&
									player.countCards("hs", cardx => {
										return cardx !== card && get.tag(cardx, "save");
									}))) &&
							player.hujia <= 1
						) {
							return 10;
						}
						if (player.hp <= 1 && !player.canSave(player)) {
							return 0;
						}
						return 1 / Math.max(0.1, get.value(card));
					},
					ai2(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (ui.selected.cards.length) {
							const val = get.value(ui.selected.cards[0]);
							att *= val >= 0 ? 1 : -1;
						}
						if (target.hasSkillTag("nogain")) {
							att /= 9;
						}
						return 15 + att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.15);
			}
			await player.give(cards, target);
			await player.loseHp(["tao", "jiu"].includes(get.name(cards[0], false)) ? 2 : 1);
		},
		group: "sbkurou_gain",
		ai: {
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg.card && get.name(arg.card) === "tao")) && player.hp <= 0 && player.isPhaseUsing();
				}
			},
		},
		subSkill: {
			gain: {
				audio: "sbkurou",
				trigger: { player: "loseHpEnd" },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.isIn() && player.hujia < 5 && event.num > 0;
				},
				getIndex: event => event.num,
				async content(event, trigger, player) {
					await player.changeHujia(2, null, true);
				},
				ai: {
					maihp: true,
					effect: {
						target(card, player, target) {
							if (get.tag(card, "damage")) {
								if (player.hasSkillTag("jueqing", false, target)) {
									return [1, 1];
								}
								return 1.2;
							}
							if (get.tag(card, "loseHp")) {
								if (target.hp <= 1 || target.hujia >= 5) {
									return;
								}
								return [1, 1];
							}
						},
					},
				},
			},
		},
	},
	sbzhaxiang: {
		audio: 2,
		trigger: { player: "useCard1" },
		forced: true,
		group: ["sbzhaxiang_draw", "sbzhaxiang_mark"],
		filter(event, player) {
			return player.getHistory("useCard").length <= player.getDamagedHp() && player === _status.currentPhase;
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.filterPlayer());
			game.log(trigger.card, "不可被响应");
		},
		ai: {
			threaten: 1.5,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return player.countUsed() < player.getDamagedHp();
			},
		},
		mod: {
			targetInRange(card, player) {
				if (player.countUsed() < player.getDamagedHp()) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (player.countUsed() < player.getDamagedHp()) {
					return Infinity;
				}
			},
			aiOrder(player, card, num) {
				if (player.countUsed() >= player.getDamagedHp()) {
					return;
				}
				const numx = get.info(card).usable;
				if (typeof numx === "function") {
					return numx(card, player) + 10;
				}
				if (typeof numx === "number") {
					return num + 10;
				}
			},
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				firstDo: true,
				trigger: {
					player: ["changeHp", "useCard"],
					global: ["phaseBegin", "phaseAfter"],
				},
				filter(event, player) {
					return player === _status.currentPhase;
				},
				async content(event, trigger, player) {
					const skill = event.name;
					if (event.triggername !== "phaseAfter") {
						const num = Math.max(0, player.getDamagedHp() - player.getHistory("useCard").length);
						if (player.countMark(skill) !== num) {
							player.setMark(skill, num, false);
						}
						player.addTip(skill, `${get.translation(skill)}剩余${num}`);
					} else {
						player.clearMark(skill, false);
						player.removeTip(skill);
					}
				},
				intro: {
					content: "还剩 # 张牌无距离次数限制且不可被响应",
				},
			},
			draw: {
				audio: "sbzhaxiang",
				mod: {
					aiOrder(player, card, num) {
						if (num > 0 && _status.event && _status.event.type === "phase" && get.tag(card, "recover")) {
							return num / 5;
						}
					},
				},
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					return !event.numFixed && player.getDamagedHp() > 0;
				},
				async content(event, trigger, player) {
					trigger.num += player.getDamagedHp();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "recover") && target.hp > 0 && target.needsToDiscard() < 1) {
								return [0, 0];
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	sb_huanggai_prefix: "谋",
	sb_huanggai: "谋黄盖",
	sbkurou: "苦肉",
	sbkurou_info: "①出牌阶段开始时，你可以交给其他角色一张牌，若此牌为【桃】或【酒】，你失去2点体力，否则你失去1点体力。②当你失去1点体力后，你获得2点护甲。",
	sbzhaxiang: "诈降",
	sbzhaxiang_info: "锁定技。①摸牌阶段，你多摸X张牌。②你于回合内使用的前X张牌无距离与次数限制且不能被响应（X为你已损失的体力值）。",
	"#sbkurou1": "既不能破，不如依张子布之言，投降便罢！",
	"#sbkurou2": "周瑜小儿！破曹不得，便欺吾三世老臣乎？",
	"#sbzhaxiang1": "江东六郡之卒，怎敌丞相百万雄师！",
	"#sbzhaxiang2": "闻丞相虚心纳士，盖愿率众归降！",
	"#sb_huanggai:die": "哈哈哈哈，公瑾计成，老夫死也无憾了……",
};

export const characterTitle = {
	sb_huanggai: "轻身为国",
};

export const rank = "bm";

export const rarity = "junk";
