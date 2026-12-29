import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["sbtiaoxin", "sbzhiji"],
	},
};

export const skill = {
	//姜维
	sbtiaoxin: {
		audio: 4,
		enable: "phaseUse",
		usable: 1,
		logAudio: index => (typeof index === "number" ? `sbtiaoxin${index}.mp3` : 2),
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		chooseButton: {
			dialog(event, player) {
				const choiceList = [
					["juedou", "将一张手牌当作【决斗】对你使用，否则本回合不能使用或打出牌"],
					["sha", "对你使用一张【杀】，否则你弃置其一张牌"],
					["all", "背水：本回合你与其受到的伤害+1"],
				];
				return ui.create.dialog("挑衅：选择一项令一名其他角色执行", [choiceList, "textbutton"], "hidden");
			},
			check(button) {
				const event = get.event();
				const player = get.player();
				const effect = get.info("sbtiaoxin").getEffect(event, player);
				return effect.indexOf(button.link);
			},
			backup(links, player) {
				return {
					audio: "sbtiaoxin",
					control: links[0],
					filterTarget: lib.filter.notMe,
					logAudio: (event, player) => {
						const control = get.info("sbtiaoxin_backup")?.control;
						return control === "all" ? ["sbtiaoxin3.mp3", "sbtiaoxin4.mp3"] : 2;
					},
					async content(event, trigger, player) {
						const { control } = get.info(event.name);
						const { target } = event;
						if (control === "all") {
							player.popup("背水", "fire");
							player.addTempSkill("sbtiaoxin_damage");
							player.addMark("sbtiaoxin_damage", 1, false);
							target.addTempSkill("sbtiaoxin_damage");
							target.addMark("sbtiaoxin_damage", 1, false);
						}
						if (control !== "sha") {
							const next = target.chooseToUse();
							next.set("openskilldialog", `挑衅：是否将一张手牌当做决斗对${get.translation(player)}使用？`);
							next.set("norestore", true);
							next.set("_backupevent", "sbtiaoxin_backupx");
							next.set("targetRequired", true);
							next.set("complexTarget", true);
							next.set("sourcex", player);
							next.set("custom", {
								add: {},
								replace: { window() {} },
							});
							next.set("filterTarget", (card, player, target) => {
								const { sourcex } = get.event();
								if (target !== sourcex && !ui.selected.targets.includes(sourcex)) {
									return false;
								}
								return lib.filter.targetEnabled(card, player, target);
							});
							next.backup("sbtiaoxin_backupx");
							const result = await next.forResult();
							if (!result?.bool) {
								target.addTempSkill("sbtiaoxin_xiongluan");
							}
						}
						if (control !== "juedou") {
							const result = await target
								.chooseToUse({
									filterCard: (card, player, event) => {
										if (get.name(card) !== "sha") {
											return false;
										}
										return lib.filter.filterCard(card, player, event);
									},
									prompt: `挑衅：对${get.translation(player)}使用一张杀，或被其弃置一张牌`,
								})
								.set("targetRequired", true)
								.set("complexTarget", true)
								.set("filterTarget", (card, player, target) => {
									const { sourcex } = get.event();
									if (target !== sourcex && !ui.selected.targets.includes(sourcex)) {
										return false;
									}
									return lib.filter.targetEnabled(card, player, target);
								})
								.set("sourcex", player)
								.forResult();
							if (!result?.bool) {
								await player.discardPlayerCard({ target, position: "he", forced: true });
							}
						}
					},
					ai1: () => 1,
					ai2(target) {
						const player = get.player();
						const { control } = get.info("sbtiaoxin_backup");
						const val = get.info("sbtiaoxin").ai.result.player(player, target) + 1;
						let eff = get.effect(target, { name: "juedou" }, player, player) - target.countCards("h") / 4;
						if (control === "sha") {
							eff = 0;
						}
						if (control !== "juedou") {
							eff += val;
						}
						return eff;
					},
				};
			},
			prompt(links, player) {
				const list = ["1.其需将一张手牌当作【决斗】对你使用，否则本回合不能使用或打出牌", "2.其需对你使用一张【杀】，否则你弃置其一张牌", "3.本回合你与其受到的伤害+1"];
				const control = links[0];
				return `###挑衅：选择一名其他角色###${control === "all" ? list.join("<br>") : list[control === "sha" ? 1 : 0].slice(2)}`;
			},
		},
		getEffect(event, player) {
			if (!event.tiaoxinEffect) {
				const targets1 = game.filterPlayer(current => {
					if (get.attitude(player, current) >= 0) {
						return false;
					}
					return get.effect(current, { name: "juedou" }, player, player) > 0 || current.countCards("h") <= player.countCards("hs", "sha");
				});
				const targets2 = game.filterPlayer(current => {
					return get.info("sbtiaoxin").ai.result.player(player, current) > -1;
				});
				const result = ["sha"];
				result[targets1.length > targets2.length ? "push" : "unshift"]("juedou");
				const bool = targets1.length && targets2.length && targets1.containsSome(...targets2);
				result[bool ? "push" : "unshift"]("all");
				event.tiaoxinEffect = result;
				return result;
			}
			return event.tiaoxinEffect;
		},
		ai: {
			threaten: 1.2,
			order: 4,
			expose: 0.2,
			result: {
				player(player, target) {
					if (!target) {
						return game.countPlayer(current => {
							if (get.attitude(player, current) >= 0) {
								return false;
							}
							if (!current.countCards("h")) {
								return true;
							}
							return get.info("sbtiaoxin").ai.result.player(player, current) > -1;
						});
					}
					if (!target.canUse("sha", player)) {
						return 0;
					}
					if (target.countCards("h") === 0) {
						return 0;
					}
					if (target.countCards("h") === 1) {
						return -0.1;
					}
					if (player.hp <= 2) {
						return -2;
					}
					if (player.countCards("h", "shan") === 0) {
						return -1;
					}
					return -0.5;
				},
			},
		},
		subSkill: {
			backup: {},
			damage: {
				trigger: {
					player: "damageBegin3",
				},
				charlotte: true,
				filter(event, player) {
					return player.countMark("sbtiaoxin_damage");
				},
				async cost(event) {
					event.result = {
						bool: true,
						skill_popup: false,
					};
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				mark: true,
				onremove: true,
				intro: {
					content: "本回合受到的伤害+$",
				},
			},
			backupx: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				viewAs: {
					name: "juedou",
				},
				selectCard: 1,
				position: "hs",
				ai1(card) {
					return 7 - get.value(card);
				},
				log: false,
			},
			xiongluan: {
				charlotte: true,
				mark: true,
				marktext: "衅",
				mod: {
					cardEnabled2(card) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
				intro: {
					content: "不能使用或打出手牌",
				},
			},
		},
	},
	sbzhiji: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return player.countCards("h") <= player.hp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.recover();
			await player.draw(2);
			await player.addSkills("sbbeifa");
		},
		derivation: "sbbeifa",
	},
	sbbeifa: {
		audio: 5,
		chargeSkill: 9,
		logAudio: index => (typeof index === "number" ? `sbbeifa${index}.mp3` : 2),
		init(player, skill) {
			player.addCharge(3, false);
		},
		onremove: true,
		intro: {
			content: "已记录牌名：$",
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const cards = event.sbbeifa;
			return cards?.length > 0 && player.countCards("hs") > 0;
		},
		onChooseToUse(event) {
			if (game.online || event.sbbeifa) {
				return;
			}
			const player = event.player;
			const list = get.inpileVCardList(list => {
				if (!["basic", "trick", "delay"].includes(list[0])) {
					return false;
				}
				if (player.getStorage("sbbeifa").includes(list[2])) {
					return false;
				}
				const info = lib.card[list[2]];
				if (!info || info.notarget) {
					return false;
				}
				if (get.cardNameLength(list[2]) > player.countCharge()) {
					return false;
				}
				return (
					!player.canUse(list[2], player, null, event) &&
					game.hasPlayer(current => {
						return player.canUse(list[2], current, null, event);
					})
				);
			});
			event.set("sbbeifa", list);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("北伐", [event.sbbeifa, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				const card = { name: button.link[2] };
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					audio: "sbbeifa",
					logAudio: () => "sbbeifa",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					ai1: card => 7 - get.value(card),
					async precontent(event, trigger, player) {
						const name = event.result.card.name;
						player.logSkill("sbbeifa", null, null, null, [get.rand(3, 4)]);
						player.addSkill("sbbeifa_used");
						player.markAuto("sbbeifa", name);
						player.removeCharge(get.cardNameLength(name));
						await event.trigger("sbbeifaRecord");
					},
					filterCard: true,
					position: "hs",
					popname: true,
					log: false,
				};
			},
			prompt(links, player) {
				return `将一张手牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		ai: {
			order: 6,
			result: { player: 1 },
		},
		group: ["sbbeifa_backflow", "sbbeifa_benghuai"],
		subSkill: {
			used: {
				charlotte: true,
				onremove(player, skill) {
					player.setStorage("sbbeifa", [], true);
				},
			},
			backup: {},
			benghuai: {
				audio: ["sbbeifa5.mp3"],
				trigger: {
					player: ["damageEnd", "sbbeifaRecord"],
				},
				forced: true,
				locked: false,
				filter(event, player) {
					if (event.name === "damage") {
						return player === _status.currentPhase;
					}
					return player.getStorage("sbbeifa")?.length === 9 - player.countMark("sbbeifa_benghuai");
				},
				async content(event, trigger, player) {
					player.removeSkill("sbbeifa_used");
					if (player.countMark(event.name) < 8) {
						player.addMark(event.name, 1, false);
						game.log(player, "因", "#g【北伐】", "提供的蓄力值上限-1");
						if (player.countCharge(true) < 0) {
							player.removeCharge(-player.countCharge(true));
						}
					}
				},
				mod: {
					maxCharge(player, max) {
						return max - player.countMark("sbbeifa_benghuai");
					},
				},
			},
			backflow: {
				audio: ["sbbeifa1.mp3", "sbbeifa2.mp3"],
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "useCard", "respond"],
				},
				forced: true,
				locked: false,
				filter(event, player) {
					if (player !== _status.currentPhase) {
						return false;
					}
					if (event.name.indexOf("lose") === 0) {
						return (
							event.type === "discard" &&
							game.hasPlayer2(current => {
								return event.getl(current)?.cards2?.length;
							})
						);
					}
					return get.is.convertedCard(event.card) && event.cards?.length;
				},
				async content(event, trigger, player) {
					let num = 0;
					if (trigger.name.indexOf("lose") === 0) {
						game.filterPlayer2(
							current => {
								num += trigger.getl(current).cards2.length;
							},
							null,
							true
						);
					} else {
						num += trigger.cards.length;
					}
					player.addCharge(num);
				},
			},
		},
	},
};

export const translate = {
	sb_jiangwei_prefix: "谋",
	sb_jiangwei: "谋姜维",
	sbtiaoxin: "挑衅",
	sbtiaoxin_info: `出牌阶段限一次，你可以选择一项并令一名其他角色执行：1.将一张手牌当作【决斗】对你使用，否则本回合不能使用或打出牌；2.对你使用一张【杀】，否则你弃置其一张牌。${get.poptip("rule_beishui")}：本回合你与其受到的伤害+1。`,
	sbzhiji: "志继",
	sbzhiji_info: `觉醒技，准备阶段，若你的手牌数不大于体力值，你减少1点体力上限，回复1点体力并摸两张牌，获得${get.poptip("sbbeifa")}。`,
	sbbeifa: "北伐",
	sbbeifa_info: `蓄力技（3/9）。①出牌阶段限一次，你可以消耗任意点蓄力值，将一张手牌当做等字数且未被记录的仅能对其他角色使用的牌使用或打出，然后记录之。②你于回合内受到伤害或〖北伐①〗记录牌名数达到X时，清除所有记录，然后若X大于1，蓄力值上限-1（X为此技能提供的蓄力值上限）。③你的回合内，有转化牌被使用或打出时或有牌被弃置时，你获得对应实体牌数点蓄力值。`,
	"#sbtiaoxin1": "汝等小儿，还不快跨马来战！",
	"#sbtiaoxin2": "哼！既匹夫不战，不如归耕陇亩！",
	"#sbtiaoxin3": "未想汝短智则已，还是一介鼠辈。",
	"#sbtiaoxin4": "主将尚怯而不战，竖子何来送死？",
	"#sbzhiji1": "丞相之志，维岂敢忘之！",
	"#sbzhiji2": "北定中原终有日！",
	"#sbbeifa1": "维受丞相厚恩，必以北伐为已任。",
	"#sbbeifa2": "永相之志，即为维之志也。",
	"#sbbeifa3": "诸位将军，可愿随我建功？",
	"#sbbeifa4": "讨贼兴汉，誓还旧都！",
	"#sbbeifa5": "而今讨贼未已，安可北望空坐。",
	"#sb_jiangwei:die": "市井鱼龙易一统，护国麒麟难擎天……",
};

export const characterTitle = {
	sb_jiangwei: "见危授命",
};

export const rank = "d";

export const rarity = "junk";
