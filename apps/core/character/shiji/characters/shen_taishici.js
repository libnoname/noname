import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_taishici: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["dulie", "tspowei"],
		groupInGuozhan: "wu",
		names: "太史|慈",
	},
};

export const skill = {
	dulie: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.card.name === "sha" && event.player.hp > player.hp;
		},
		async content(event, trigger, player) {
			const next = player.judge(result => (get.suit(result) === "heart" ? 2 : -1));
			next.set("judge2", result => result.bool);

			const result = await next.forResult();
			if (result.bool) {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				trigger.untrigger();
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current, isLink) {
					if (card.name === "sha" && !isLink && player.hp > target.hp) {
						return 0.5;
					}
				},
			},
		},
		marktext: "围",
		intro: {
			name: "破围(围)",
			name2: "围",
			content: "mark",
		},
	},
	tspowei: {
		audio: 3,
		dutySkill: true,
		derivation: "shenzhu",
		group: ["tspowei_init", "tspowei_move", "tspowei_achieve", "tspowei_fail", "tspowei_use", "tspowei_remove"],
		subSkill: {
			remove: {
				audio: "tspowei3.mp3",
				trigger: { global: "damageEnd" },
				filter(event, player) {
					return event.player && event.player.isIn() && event.player.hasMark("dulie");
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.player.removeMark("dulie", trigger.player.countMark("dulie"));
				},
			},
			use: {
				audio: "tspowei3.mp3",
				trigger: { global: "phaseBegin" },
				direct: true,
				filter(event, player) {
					return event.player !== player && event.player.hasMark("dulie") && (player.countCards("h") > 0 || (player.hp >= event.player.hp && event.player.countCards("h") > 0));
				},
				async content(event, trigger, player) {
					let list = [];
					let target = trigger.player;
					let choiceList = ["弃置一张牌并对其造成1点伤害", "获得其一张手牌"];
					event.target = target;
					if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "tspowei_use"), "h")) {
						list.push("选项一");
					} else {
						choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
					}
					if (player.hp >= target.hp && target.countCards("h") > 0) {
						list.push("选项二");
					} else {
						choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
					}
					let result = await player
						.chooseControl(list, "cancel2")
						.set("prompt", get.prompt("tspowei", target))
						.set("choiceList", choiceList)
						.set("ai", () => {
							let evt = _status.event.getParent();
							if (evt.player.hasCard(card => lib.filter.cardDiscardable(card, evt.player, "tspowei_use") && get.value(card, evt.player) < 7, "h") && get.damageEffect(evt.target, evt.player, evt.player) > 0) {
								return "选项一";
							}
							if (evt.player.hp >= evt.target.hp && evt.target.countCards("h") > 0 && get.attitude(evt.player, evt.target) <= 0 && !evt.target.hasSkillTag("noh")) {
								return "选项二";
							}
							return "cancel2";
						})
						.forResult();
					if (result.control !== "cancel2") {
						if (result.control === "选项二") {
							player.logSkill("tspowei_use", target);
							await player.gainPlayerCard(target, "h", true);
						} else if (result.control === "选项一") {
							await player.chooseToDiscard("h", true).set("logSkill", ["tspowei_use", target]);
							if (get.mode() !== "identity" || player.identity !== "nei") {
								player.addExpose(0.2);
							}
							await target.damage();
						}
						player.addTempSkill("tspowei_inRange");
					} else {
						return;
					}
				},
				ai: { expose: 0.2 },
			},
			inRange: {
				charlotte: true,
				mod: {
					inRangeOf(from, to) {
						if (from === _status.currentPhase) {
							return true;
						}
					},
				},
			},
			init: {
				audio: "tspowei3.mp3",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				logTarget(event, player) {
					return game.filterPlayer(current => current !== player && !current.hasMark("dulie"));
				},
				async content(event, trigger, player) {
					const list = game.filterPlayer(current => current !== player && !current.hasMark("dulie")).sortBySeat();
					for (const current of list) {
						current.addMark("dulie", 1, false);
					}
				},
			},
			move: {
				audio: "tspowei3.mp3",
				trigger: { player: "phaseBegin" },
				forced: true,
				filter(event, player) {
					return game.hasPlayer(current => current !== player && current.hasMark("dulie"));
				},
				async content(event, trigger, player) {
					const list = game.filterPlayer(current => current !== player && current.hasMark("dulie")).sortBySeat();
					const map = {};
					for (const current of list) {
						const num = current.countMark("dulie");
						current.removeMark("dulie", num);
						map[current.playerid] = num;
					}
					for (const current of list) {
						let next = current.next;
						if (next === player) {
							next = next.next;
						}
						next.addMark("dulie", map[current.playerid]);
					}
				},
			},
			achieve: {
				audio: "tspowei1.mp3",
				trigger: { player: "phaseBegin" },
				forced: true,
				skillAnimation: true,
				animationColor: "metal",
				filter(event, player) {
					return !game.hasPlayer(current => current.hasMark("dulie"));
				},
				async content(event, trigger, player) {
					game.log(player, "成功完成使命");
					player.awakenSkill("tspowei");
					player.addSkills("shenzhu");
				},
			},
			fail: {
				audio: "tspowei2.mp3",
				trigger: { player: "dying" },
				forced: true,
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					player.awakenSkill("tspowei");
					if (player.hp < 1) {
						await player.recover(1 - player.hp);
					}
					const num = player.countCards("e");
					if (num > 0) {
						await player.chooseToDiscard("e", true, num);
					}
				},
			},
		},
	},
	shenzhu: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			return event.card.name === "sha" && event.card.isCard && event.cards.length === 1;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl()
				.set("choiceList", ["摸一张牌，且本回合使用【杀】的次数上限+1", "摸三张牌，且本回合不能再使用【杀】"])
				.set("ai", () => (_status.event.player.hasSha() ? 0 : 1))
				.forResult();
			if (result.index === 0) {
				await player.draw();
				player.addTempSkill("shenzhu_more");
				player.addMark("shenzhu_more", 1, false);
			} else {
				await player.draw(3);
				player.addTempSkill("shenzhu_less");
			}
		},
		subSkill: {
			more: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("shenzhu_more");
						}
					},
				},
			},
			less: {
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (card.name === "sha") {
							return false;
						}
					},
				},
			},
		},
	},
	dangmo: {
		audio: 2,
		trigger: { player: "useCard2" },
		direct: true,
		filter(event, player) {
			if (event.card.name !== "sha" || player.hp <= 1) {
				return false;
			}
			let evt = event.getParent("phaseUse");
			return evt && evt.player === player && player.getHistory("useCard", evtx => evtx.card.name === "sha" && evtx.getParent("phaseUse") === evt)[0] === event && game.hasPlayer(current => !event.targets.includes(current) && lib.filter.filterTarget(event.card, player, current));
		},
		async content(event, trigger, player) {
			let num = Math.min(
				player.hp - 1,
				game.countPlayer(current => !trigger.targets.includes(current) && lib.filter.filterTarget(trigger.card, player, current))
			);
			let result = await player
				.chooseTarget(get.prompt("dangmo"), `为${get.translation(trigger.card)}增加至多${get.translation(num)}个目标`, [1, num], (card, player, target) => {
					let evt = _status.event.getTrigger();
					return !evt.targets.includes(target) && lib.filter.filterTarget(evt.card, player, target);
				})
				.set("ai", target => {
					let evt = _status.event.getTrigger();
					let eff = get.effect(target, evt.card, evt.player, evt.player);
					if (player.hasSkill("tspowei") && target.hasMark("dulie")) {
						return 4 * eff;
					}
					return eff;
				})
				.forResult();
			if (result.bool) {
				if (player !== game.me && !player.isOnline()) {
					game.delayx();
				}
				event.targets = result.targets;
			} else {
				return;
			}
			player.logSkill("dangmo", event.targets);
			trigger.targets.addArray(event.targets);
		},
	},
};

export const translate = {
	shen_taishici: "神太史慈",
	shen_taishici_prefix: "神",
	dulie: "笃烈",
	dulie_info: "锁定技，当你成为【杀】的目标时，若使用者的体力值大于你，则你进行判定。若结果为红桃，则取消此目标。",
	tspowei: "破围",
	tspowei_info: `使命技。①游戏开始时，你令所有其他角色获得一个“围”。②一名角色受到伤害后，若其有“围”，则其移去“围”。③回合开始时，你选择所有有“围”的角色。这些角色失去“围”，然后这些角色的第一个不为你的下家获得等量的“围”。④一名其他角色的回合开始时，若其有“围”，则你可以选择一项：⒈弃置一张手牌并对其造成1点伤害。⒉若其体力值不大于你，则你获得其一张手牌。选择完成后，你视为在其攻击范围内直到回合结束。⑤使命：回合开始时，若场上没有“围”，则你获得技能${get.poptip("shenzhu")}。⑥失败：当你进入濒死状态时，你将体力值回复至1点，然后弃置装备区的所有牌。`,
	shenzhu: "神著",
	shenzhu_info: "锁定技，当你使用有对应实体牌的非转化【杀】结算结束后，你选择一项：①摸一张牌，且本回合使用【杀】的次数上限+1。②摸三张牌，且本回合不能再使用【杀】。",
	dangmo: "荡魔",
	dangmo_info: "当你于出牌阶段内使用第一张【杀】选择目标后，你可以为此牌增加至多Y-1个目标（Y为你的体力值）。",
	"#dulie1": "素来言出必践，成吾信义昭彰！",
	"#dulie2": "小信如若不成，大信将以何立？",
	"#tspowei1": "弓马骑射洒热血，突破重围显英豪！",
	"#tspowei2": "敌军尚犹严防，有待明日再看！",
	"#tspowei3": "君且城中等候，待吾探敌虚实。",
	"#shenzhu1": "力引强弓百斤，矢除贯手著棼！",
	"#shenzhu2": "箭既已在弦上，吾又岂能不发！",
	"#shen_taishici:die": "魂归……天地……",
};

export const characterTitle = {
	shen_taishici: "义信天武",
};

export const rank = "am";

export const rarity = "legend";
