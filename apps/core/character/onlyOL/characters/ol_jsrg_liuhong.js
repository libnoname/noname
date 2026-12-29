import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olchaozheng", "olshenchong", "oljulian"],
		isZhugong: true,
		img: "image/character/jsrg_liuhong.jpg",
		dieAudios: ["jsrg_liuhong"],
	},
};

export const skill = {
	//闪刘宏
	olchaozheng: {
		audio: "jsrgchaozheng",
		logAudio: index => (typeof index === "number" ? "jsrgchaozheng" + index + ".mp3" : ["jsrgchaozheng1.mp3", "jsrgchaozheng2.mp3"]),
		inherit: "jsrgchaozheng",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (!player.hasCards("h")) {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.hasCards("h"));
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player && current.hasCards("h"));
		},
		prompt2() {
			return lib.translate["olchaozheng_info"].split("②")[0].slice(1);
		},
		async content(event, trigger, player) {
			await player
				.chooseToDebate({
					list: game.filterPlayer(current => current.hasCards("h")),
					args: [],
				})
				.set("callback", async (event, trigger, player) => {
					const { debateResult: result } = event;
					const { bool, opinion, targets, opinions } = result;
					if (bool && opinion) {
						if (opinion && ["red", "black"].includes(opinion)) {
							player.logSkill("olchaozheng", targets, null, null, [opinion == "red" ? 3 : 4]);
							for (const target of result.red
								.map(i => i[0])
								.unique()
								.sortBySeat()) {
								if (target === player && opinion !== "red") {
									continue;
								}
								await target[opinion == "red" ? "recover" : "loseHp"]();
							}
						}
					}
					const ops = opinions.filter(i => result[i].flat().includes(player));
					if (ops) {
						await player.draw(
							Math.min(
								2,
								ops.reduce((sum, op) => sum + result[op].map(i => i[0]).unique().length, 0)
							)
						);
					}
				});
		},
		group: "olchaozheng_debate",
		subSkill: {
			debate: {
				audio: "olchaozheng",
				trigger: { global: "debateShowOpinion" },
				filter(event, player) {
					return event.targets.includes(player) && event.opinions.some(i => event[i].flat().includes(player));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const ops = trigger.opinions.filter(i => trigger[i].flat().includes(player));
					for (const op of ops) {
						for (const list of trigger[op]) {
							if (list[0] === player) {
								const color = typeof list[1] == "string" ? list[1] : get.color(list[1], list[0]);
								trigger[op].push([player, color]);
								game.log(player, "的", "#g" + get.translation(color) + "意见+1");
								break;
							}
						}
					}
				},
			},
		},
	},
	olshenchong: {
		limited: true,
		audio: "jsrgshenchong",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => {
				return target !== player && lib.skill.olshenchong.derivation.some(i => !target.hasSkill(i, null, false, false));
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target !== player && lib.skill.olshenchong.derivation.some(i => !target.hasSkill(i, null, false, false));
				})
				.set("ai", target => {
					if (player.hasUnknown()) {
						return 0;
					}
					return get.effect(target, "jsrgshenchong", player, player);
				})
				.forResult();
		},
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			const {
				targets: [target],
				name: skillName,
			} = event;
			player.awakenSkill(skillName);
			await target.addSkills(get.info(skillName).derivation);
			player.addSkill(skillName + "_die");
			player.markAuto(skillName + "_die", [target]);
		},
		derivation: ["olrefeiyang", "jsrgbahu"],
		subSkill: {
			die: {
				charlotte: true,
				audio: "jsrgshenchong",
				trigger: { player: "die" },
				filter(event, player) {
					return (event.source?.isIn() && event.source.countCards("h")) || player.getStorage("olshenchong_die").some(current => current.isIn());
				},
				forced: true,
				forceDie: true,
				async content(event, trigger, player) {
					const source = trigger.source;
					if (source?.isIn() && source.countCards("h")) {
						player.line(source);
						await source.chooseToDiscard(source.countCards("h"), "h", true);
						await game.delayx();
					}
					const targets = player
						.getStorage("olshenchong_die")
						.filter(current => current.isIn())
						.sortBySeat();
					if (targets.length > 0) {
						player.line(targets);
						for (const current of targets) {
							await current.removeSkills(current.getSkills(null, false, false));
						}
						await game.delayx();
					}
				},
			},
		},
	},
	olrefeiyang: {
		trigger: { player: "phaseJudgeBegin" },
		filter(event, player) {
			return (
				player.countCards("j") &&
				player.countCards("he", card => {
					if (get.position(card) === "h" && _status.connectMode) {
						return false;
					}
					return lib.filter.cardDiscardable(card, player);
				}) > 1
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("he", 2, get.prompt(event.skill), "弃置两张牌，然后弃置判定区里的所有牌")
				.set("logSkill", event.skill)
				.set("ai", card => {
					return _status.event.goon ? 9 - get.value(card) : 0;
				})
				.set(
					"goon",
					(() => {
						if (player.hasSkillTag("rejudge") && player.countCards("j") < 2) {
							return false;
						}
						if (player.hasSkill("dckanyu", null, false, false) && !player.hasCards("j", card => card.name == "lebu")) {
							return false;
						}
						return player.hasCard(function (card) {
							if (get.tag(card, "damage") && get.damageEffect(player, player, _status.event.player, get.natureList(card)) >= 0) {
								return false;
							}
							return (
								get.effect(
									player,
									{
										name: card.viewAs || card.name,
										cards: [card],
									},
									player,
									player
								) < 0
							);
						}, "j");
					})()
				)
				.forResult();
			event.result.skill_popup = false;
		},
		async content(event, trigger, player) {
			await player.discardPlayerCard(player, "j", true, player.countCards("j"));
		},
	},
	oljulian: {
		audio: "jsrgjulian",
		inherit: "jsrgjulian",
		filter(event, player) {
			const { player: source } = event;
			const skill = "oljulian";
			if (source == player || source.group != "qun" || source.countMark(`${skill}_count`) >= lib.skill[skill].maxNum) {
				return false;
			}
			const evt = event.getParent("phaseDraw");
			return (!evt || evt.player != source) && event.getParent().name == "draw" && event.getParent(2).name != skill && player.hasZhuSkill(skill, event.player);
		},
		maxNum: 1,
		group: "oljulian_gain",
		subSkill: {
			gain: {
				audio: ["jsrgjulian3.mp3", "jsrgjulian4.mp3"],
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return lib.skill["oljulian_gain"].logTarget(null, player).length;
				},
				prompt: "是否发动【聚敛】？",
				prompt2: "获得其他所有群势力角色的各一张手牌",
				logTarget(event, player) {
					return game
						.filterPlayer(current => {
							return current.group == "qun" && current.hasGainableCards(player, "h") && current != player;
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					for (const target of event.targets) {
						await player.gainPlayerCard({ target, position: "h", forced: true });
					}
				},
			},
			count: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	ol_jsrg_liuhong: "闪刘宏",
	ol_jsrg_liuhong_prefix: "闪",
	olchaozheng: "朝争",
	olchaozheng_info: "①出牌阶段开始时，你可以与所有其他角色议事。若结果为：红色，意见为红色的角色各回复1点体力；黑色，意见为红色的其他角色各失去1点体力。然后你摸X张牌（X为此次议事意见与你相同的角色数且至多为2）。②当你参与的议事展示意见时，你的意见权重+1。",
	olshenchong: "甚宠",
	olshenchong_info: `限定技，准备阶段，你可以令一名其他角色获得${get.poptip("olrefeiyang")}和${get.poptip("jsrgbahu")}。若如此做，当你死亡时，杀死你的角色弃置所有手牌，其失去所有技能。`,
	oljulian: "聚敛",
	oljulian_info: `主公技。①其他群势力角色每回合限一次。当其不于摸牌阶段且不因此技能摸牌后，其可以摸一张牌。②结束阶段，你可以获得所有其他群势力角色各一张手牌。`,
	olrefeiyang: "飞扬",
	olrefeiyang_info: "判定阶段开始时，若你的判定区有牌，则你可以弃置两张牌，然后弃置你判定区的所有牌。",
};

export const characterTitle = {
	ol_jsrg_liuhong: "轧庭焚礼",
};

export const rank = "am";

export const rarity = "epic";
