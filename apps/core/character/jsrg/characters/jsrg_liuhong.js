import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//起
	jsrg_liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgchaozheng", "jsrgshenchong", "jsrgjulian"],
		isZhugong: true,
	},
};

export const skill = {
	jsrgchaozheng: {
		audio: 4,
		trigger: { player: "phaseZhunbeiBegin" },
		logTarget(event, player) {
			return game.filterPlayer(i => i != player);
		},
		prompt: "是否发动【朝争】？",
		logAudio: index => (typeof index === "number" ? "jsrgchaozheng" + index + ".mp3" : 2),
		async content(event, trigger, player) {
			await player.chooseToDebate(game.filterPlayer(current => current != player)).set("callback", async event => {
				const result = event.debateResult;
				const { bool, opinion, targets, opinions } = result;
				if (bool && opinion) {
					if (opinion && ["red", "black"].includes(opinion)) {
						player.logSkill("jsrgchaozheng", targets, null, null, [opinion == "red" ? 3 : 4]);
						for (const target of result.red.map(i => i[0]).sortBySeat()) {
							await target[opinion == "red" ? "recover" : "loseHp"]();
						}
					}
				}
				if (
					opinions.some(idea =>
						targets.every(target =>
							result[idea]
								.slice()
								.map(i => i[0])
								.includes(target)
						)
					)
				) {
					await player.draw(targets.length);
				}
			});
		},
	},
	jsrgshenchong: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		filterTarget: lib.filter.notMe,
		derivation: ["jsrgfeiyang", "jsrgbahu"],
		skillAnimation: true,
		animationColor: "soil",
		async content(event, trigger, player) {
			const { target, name: skillName } = event;
			player.awakenSkill(skillName);
			await target.addSkills(["jsrgfeiyang", "jsrgbahu"]);
			player.addSkill(skillName + "_die");
			player.markAuto(skillName + "_die", [target]);
		},
		ai: {
			order: 1,
			result: { target: 1 },
		},
		subSkill: {
			die: {
				audio: "jsrgshenchong",
				trigger: { player: "die" },
				charlotte: true,
				forced: true,
				forceDie: true,
				filter(event, player) {
					return player.getStorage("jsrgshenchong_die").length;
				},
				async content(event, trigger, player) {
					const targets = player.getStorage("jsrgshenchong_die");
					player.line(targets);
					targets.sortBySeat().forEach(current => {
						current.clearSkills();
						current.chooseToDiscard(current.countCards("h"), "h", true);
					});
				},
			},
		},
	},
	jsrgfeiyang: {
		trigger: { player: "phaseJudgeBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("j") && player.countCards("h") > 1;
		},
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseToDiscard("h", 2, get.prompt("jsrgfeiyang"), "弃置两张手牌并弃置判定区里的一张牌")
				.set("logSkill", "jsrgfeiyang")
				.set("ai", function (card) {
					if (_status.event.goon) {
						return 9 - get.value(card);
					}
					return 0;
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
			if (result.bool) {
				player.discardPlayerCard(player, "j", true);
			}
		},
	},
	jsrgbahu: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
	},
	jsrgjulian: {
		audio: 4,
		logAudio: () => ["jsrgjulian1.mp3", "jsrgjulian2.mp3"],
		trigger: { global: "gainAfter" },
		filter(event, player) {
			const { player: source } = event;
			const skill = "jsrgjulian";
			if (source == player || source.group != "qun" || source.countMark(`${skill}_count`) >= lib.skill[skill].maxNum) {
				return false;
			}
			const evt = event.getParent("phaseDraw");
			return (!evt || evt.player != source) && event.getParent().name == "draw" && event.getParent(2).name != skill && player.hasZhuSkill(skill, event.player);
		},
		popup: false,
		async cost(event, trigger, player) {
			event.result = await trigger.player.chooseBool(`是否响应${get.translation(player)}的【聚敛】摸一张牌？`).forResult();
		},
		async content(event, trigger, player) {
			const { player: source } = trigger;
			source.logSkill(event.name, player);
			source.addTempSkill(`${event.name}_count`);
			source.addMark(`${event.name}_count`, 1, false);
			await source.draw();
		},
		maxNum: 2,
		group: "jsrgjulian_gain",
		zhuSkill: true,
		subSkill: {
			gain: {
				audio: ["jsrgjulian3.mp3", "jsrgjulian4.mp3"],
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return lib.skill["jsrgjulian_gain"].logTarget(null, player).length;
				},
				prompt: "是否发动【聚敛】？",
				prompt2: "获得其他所有群势力角色的各一张牌",
				logTarget(event, player) {
					return game
						.filterPlayer(current => {
							return current.group == "qun" && current.countGainableCards(player, "he") > 0 && current != player;
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					for (const target of event.targets) {
						await player.gainPlayerCard(target, "he", true);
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
	//江山如故·起
	jsrg_liuhong: "起刘宏",
	jsrg_liuhong_prefix: "起",
	jsrgchaozheng: "朝争",
	jsrgchaozheng_info: "准备阶段，你可以令所有其他角色议事。若结果为：红色，意见为红色的角色各回复1点体力；黑色，意见为红色的角色各失去1点体力。然后若所有意见均相同，你摸X张牌（X为此次议事的角色数）。",
	jsrgshenchong: "甚宠",
	jsrgshenchong_info: `限定技，出牌阶段，你可以令一名其他角色获得获得${get.poptip("jsrgfeiyang")}和${get.poptip("jsrgbahu")}。若如此做，当你死亡时，其失去所有技能并弃置所有手牌。`,
	jsrgjulian: "聚敛",
	jsrgjulian_info: "主公技。①其他群势力角色每回合限两次。当其不于摸牌阶段且不因此技能摸牌后，其可以摸一张牌。②结束阶段，你可以获得所有其他群势力角色各一张牌。",
	jsrgfeiyang: "飞扬",
	jsrgfeiyang_info: "判定阶段开始时，若你的判定区里有牌，你可以弃置两张手牌并弃置你判定区里的一张牌。",
	jsrgbahu: "跋扈",
	jsrgbahu_info: "锁定技。①准备阶段，你摸一张牌。②你使用【杀】的次数上限+1。",
	"#jsrgchaozheng1": "何故争论无休？朝堂自有公论。",
	"#jsrgchaozheng2": "今日之言，无是无非，皆为我大汉社稷。",
	"#jsrgchaozheng3": "诸卿一心为公，大汉中兴可期！",
	"#jsrgchaozheng4": "朝野皆论朋党之私，欲置朕于何处！",
	"#jsrgshenchong1": "天子近前，岂曰无人？赏！",
	"#jsrgshenchong2": "诸臣皆为己利，唯汝独讨朕心。",
	"#jsrgjulian1": "朕聚天下之财，岂不为天下之事乎？",
	"#jsrgjulian2": "若为汉家中兴，朕又何惜此金银之物！",
	"#jsrgjulian3": "天下既无贤才，不知民有闲财否？哈哈哈！",
	"#jsrgjulian4": "府仓国库，皆归朕有！",
	"#jsrg_liuhong:die": "中兴无望，唯将大志托于此剑……",
};

export const characterTitle = {
	jsrg_liuhong: "轧庭焚礼",
};

export const rank = "bp";

export const rarity = "rare";
