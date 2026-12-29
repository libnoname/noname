import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lizhaoyi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcmingjie", "dcxianfu"],
		names: "李|null",
	},
};

export const skill = {
	//李昭仪
	dcmingjie: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return (event.name !== "phase" || game.phaseNumber === 0) && game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("###明节：请选择一名其他角色###你与其获得对方弃牌阶段弃置的牌。当你/其的阶段被跳过时，你与其各摸两张牌，然后你/其可以令对方防止下次受到的伤害。当其死亡时，你死亡。", true, lib.filter.notMe)
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const effect = `${event.name}_effect`;
			player.addSkill(effect);
			target.addSkill(effect);
			player.markAuto(effect, [target]);
			target.markAuto(effect, [player]);
			player.addSkill(`${event.name}_death`);
		},
		subSkill: {
			effect: {
				audio: "dcmingjie",
				charlotte: true,
				onremove: true,
				intro: { content: "players" },
				trigger: {
					global: ["loseAfter", "loseAsyncAfter"],
					get player() {
						if (!Array.isArray(lib.phaseName)) {
							return [];
						}
						return lib.phaseName.map(i => [`${i}Skipped`, `${i}Cancelled`]).flat();
					},
				},
				getIndex(event, player) {
					const targets = player.getStorage("dcmingjie_effect");
					return game
						.filterPlayer(current => {
							if (!targets.includes(current)) {
								return false;
							}
							if (event.name.startsWith("lose")) {
								if (!event.getParent("phaseDiscard", true) || event.type !== "discard") {
									return false;
								}
								const evt = event.getl?.(current);
								return evt?.cards2?.someInD("d");
							}
							return true;
						})
						.sortBySeat();
				},
				filter(event, player, name, target) {
					if (!target?.isIn()) {
						return false;
					}
					if (event.name.startsWith("lose")) {
						if (!event.getParent("phaseDiscard", true) || event.type !== "discard") {
							return false;
						}
						const evt = event.getl?.(target);
						return evt?.cards2?.someInD("d");
					}
					return true;
				},
				forced: true,
				logTarget: (event, player, name, target) => target,
				async content(event, trigger, player) {
					const target = event.targets[0];
					if (trigger.name.startsWith("lose")) {
						await player.gain(trigger.getl(target).cards2.filterInD("d"), "gain2");
					} else {
						await game.asyncDraw([player, target], 2);
						if (target.isIn()) {
							const result = await player
								.chooseBool(`明节：是否令${get.translation(target)}防止下次受到的伤害？`)
								.set("choice", get.attitude(player, target) > 0)
								.forResult();
							if (result?.bool) {
								player.line(target);
								target.addSkill("dcmingjie_tally");
								//target.addMark("dcmingjie_tally", 1, false);
							}
						}
					}
				},
			},
			tally: {
				charlotte: true,
				onremove: true,
				marktext: "节",
				intro: { content: "防止下次受到的伤害" },
				trigger: { player: "damageBegin4" },
				//filter(event, player) {
				//return player.hasMark("dcmingjie_tally");
				//},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
					//player.removeMark(event.name, 1, false);
					//if (!player.hasMark(event.name)) {
					player.removeSkill(event.name);
					//}
				},
			},
			death: {
				audio: "dcmingjie",
				charlotte: true,
				trigger: { global: "die" },
				filter(event, player) {
					return player.getStorage("dcmingjie_effect").includes(event.player);
				},
				forced: true,
				skillAnimation: true,
				animationColor: "fire",
				async content(event, trigger, player) {
					await player.die();
				},
			},
		},
		ai: {
			threaten: 0.8,
			expose: 0.2,
		},
	},
	dcxianfu: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return (lib.phaseName || []).some(item => !["phaseZhunbei", "phaseJieshu"].includes(item) && !player.skipList.includes(item));
		},
		async cost(event, trigger, player) {
			const targets = player.getStorage("dcmingjie_effect");
			const phases = lib.phaseName.filter(item => !["phaseZhunbei", "phaseJieshu"].includes(item) && !player.skipList.includes(item));
			const result = await player
				.chooseControl(phases, "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", `你可以跳过一个阶段，令${get.translation(trigger.card)}对你无效${targets.length ? `，然后你与${get.translation(targets)}互相观看对方手牌并可获得其中至多三张牌` : ""}`)
				.set("ai", () => {
					const { player, controls } = get.event();
					const trigger = get.event().getTrigger();
					if (get.effect(player, trigger.card, trigger.player, player) >= 0) {
						return "cancel2";
					}
					return ["phaseDiscard", "phaseJudge", "phaseUse", "phaseDraw"].find(phase => controls.includes(phase)) || controls.randomGet();
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		usable: 1,
		async content(event, trigger, player) {
			const phase = event.cost_data;
			player.skip(phase);
			game.log(player, "跳过了", `#y${get.translation(phase)}`);
			trigger.getParent().excluded.add(player);
			game.log(trigger.card, "对", player, "无效");
			const targets = player.getStorage("dcmingjie_effect");
			for (const target of targets.sortBySeat()) {
				if (!target.isIn()) {
					continue;
				}
				const list = [player, target];
				const map = await game.chooseAnyOL(list, get.info(event.name).choosePlayerCard, [list]).forResult();
				const cards1 = [];
				const cards2 = [];
				for (const current of list) {
					const result = map.get(current);
					if (result?.links?.length) {
						if (player === current) {
							cards2.addArray(result.links);
						} else {
							cards1.addArray(result.links);
						}
					}
				}
				if (cards1.length || cards2.length) {
					await player.swapHandcards(target, cards1, cards2);
				}
			}
		},
		choosePlayerCard(player, targets, eventId) {
			const target = targets[0] === player ? targets[1] : targets[0];
			const str = get.translation(target);
			return player
				.choosePlayerCard({
					prompt: `娴辅：你可以获得${str}的至多三张手牌`,
					target,
					position: "h",
					visible: true,
					allowChooseAll: true,
					selectButton: [1, 3],
					chooseonly: true,
				})
				.set("ai", button => {
					const { player, target } = get.event();
					const att = get.attitude(player, target);
					if (att > 0) {
						if (player === _status.currentPhase) {
							return player.getUseValue(button.link);
						}
						if (target === _status.currentPhase) {
							return -get.value(button.link);
						}
						return 6 - get.value(button.link);
					}
					return 1;
				})
				.set("id", eventId)
				.set("_global_waiting", true);
		},
		ai: {
			threaten: 0.8,
			expose: 0.2,
			effect: {
				target(card, player, target) {
					if (_status._dcxianfu_check || target.getStat().triggerSkill?.dcxianfu) {
						return;
					}
					const targets = target.getStorage("dcmingjie_effect");
					if (!targets.some(current => current.isIn()) || !Array.isArray(lib.phaseName)) {
						return;
					}
					if (!lib.phaseName.some(item => !["phaseZhunbei", "phaseJieshu"].includes(item) && !target.skipList.includes(item))) {
						return;
					}
					_status._dcxianfu_check = true;
					const eff = get.effect(target, card, player, target);
					delete _status._dcxianfu_check;
					if (eff < 0) {
						return 0.5;
					}
				},
			},
		},
	},
};

export const translate = {
	lizhaoyi: "李昭仪",
	dcmingjie: "明节",
	dcmingjie_info: "游戏开始时，你选择一名其他角色，称为“明节”角色。你与其获得对方弃牌阶段弃置的牌。当你/其的阶段被跳过时，你与其各摸两张牌，然后你/其可以令对方防止下次受到的伤害。当其死亡时，你死亡。",
	dcxianfu: "娴辅",
	dcxianfu_info: "每回合限一次，当你成为牌的目标时，你可以跳过你下个除准备阶段和结束阶段外的一个阶段，令此牌对你无效。然后你与“明节”角色互相观看对方的手牌并可选择其中至多三张牌与对方交换。",
	"#dcmingjie1": "今国破家亡，妾岂牵此羊！",
	"#dcmingjie2": "锦官花谢，当以颈血溅之。",
	"#dcxianfu1": "愿陛下揽镜，察尽天下秋毫。",
	"#dcxianfu2": "治世如棋，急则生乱，缓则失机。",
	"#lizhaoyi:die": "清白虽死不可辱！",
};

export const characterTitle = {
	lizhaoyi: "贞骨陨玉",
};

export const characterIntro = {
	lizhaoyi: "李昭仪，三国时期蜀汉后主刘禅的妃嫔。景耀六年，魏将邓艾攻破成都，刘禅投降后宫女子尽数被分派给魏国未婚将领，李昭仪不甘屡遭折辱直言 “我不能二三屈辱”以此明志最终自尽保全自身名节。",
};

export const rank = "ap";

export const rarity = "legend";
