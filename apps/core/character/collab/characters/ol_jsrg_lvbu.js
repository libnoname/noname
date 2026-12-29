import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_lvbu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olfengzhu", "olyuyu", "ollbzhiji", "oljiejiu"],
		img: "image/character/jsrg_lvbu.jpg",
		names: "吕|布",
	},
};

export const skill = {
	//战神吕布
	olfengzhu: {
		audio: 1,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => player != current && current.hasSex("male") && !player.getStorage("olfengzhu").includes(current));
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					(card, player, target) => {
						return player != target && target.hasSex("male") && !player.getStorage("olfengzhu").includes(target);
					},
					"逢主：义父你在哪儿？",
					lib.translate.olfengzhu_info,
					true
				)
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target),
						num = target.getHp();
					return (-att + 0.1) * get.effect(player, { name: "draw" }, player, player) * num;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				num = target.getHp();
			player.markAuto(event.name, [target]);
			await player.draw(num);
			const [surname] = get.characterSurname(target.name)[0];
			if (surname) {
				game.broadcastAll(
					(player, surname) => {
						if (player.name == "ol_jsrg_lvbu" || player.name1 == "ol_jsrg_lvbu") {
							player.node.name.innerHTML = `战神${surname}布`;
						}
						if (player.name2 == "ol_jsrg_lvbu") {
							player.node.name2.innerHTML = `战神${surname}布`;
						}
						lib.character.ol_jsrg_lvbu.names = lib.character.ol_jsrg_lvbu.names + `-${surname}|布`;
					},
					player,
					surname
				);
			} else {
				player.chat("不是，连姓也没有？什么罐头我说！");
			}
		},
		intro: { content: "当前的义父有：$" },
	},
	olyuyu: {
		audio: 1,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return game.hasPlayer(current => player.getStorage("olfengzhu").includes(current));
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					get.prompt(event.name.slice(0, -5)),
					(card, player, target) => {
						return player.getStorage("olfengzhu").includes(target);
					},
					"选择一名义父，令其饮恨",
					true
				)
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				name,
			} = event;
			target.addMark(name);
			player.addSkill(name + "_effect");
			player.markAuto(name + "_effect", [target]);
		},
		marktext: "恨",
		intro: {
			name: "恨(玉玉)",
			name2: "恨",
			content: "mark",
		},
		ai: { combo: "olfengzhu" },
		subSkill: {
			effect: {
				audio: "olyuyu",
				charlotte: true,
				onremove: true,
				intro: { content: "于$回合内受到1点伤害或失去一张牌后，其获得1枚“恨“标记" },
				trigger: {
					player: ["loseAfter", "damageEnd"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					const target = _status.currentPhase;
					if (!target || !player.getStorage("olfengzhu").includes(target) || !target.isIn()) {
						return false;
					}
					if (event.name == "damage") {
						return event.num > 0;
					}
					const evt = event.getl(player);
					return evt?.cards2?.length;
				},
				forced: true,
				logTarget: () => _status.currentPhase,
				async content(event, trigger, player) {
					const num = trigger.name == "damage" ? trigger.num : trigger.getl(player).cards2.length;
					_status.currentPhase.addMark("olyuyu", num);
				},
			},
		},
	},
	ollbzhiji: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return player.getStorage("olfengzhu").includes(event.target) && event.target.hasMark("olyuyu");
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const { card, target } = trigger;
			let num = target.countMark("olyuyu");
			if (get.is.damageCard(card)) {
				const evt = trigger.getParent();
				if (typeof evt.baseDamage != "number") {
					evt.baseDamage = 1;
				}
				evt.baseDamage += num;
				game.log(card, "伤害", `#g+${num}`);
				target.clearMark("olyuyu");
			} else {
				while (num--) {
					const judgeEvent = player.judge(card => {
						return get.type(card) == "equip" || ["sha", "juedou"].includes(get.name(card)) ? 1.5 : -1.5;
					});
					judgeEvent.judge2 = result => result.bool;
					judgeEvent.set("callback", async event => {
						const { card } = event;
						if (get.type(card) == "equip" && !player.hasSkill("shenji")) {
							await player.addSkills("shenji");
						}
						if (["sha", "juedou"].includes(get.name(card))) {
							if (!player.hasSkill("wushuang")) {
								await player.addSkills("wushuang");
							}
							if (get.position(card, true) == "o") {
								await player.gain(card, "gain2");
							}
						}
					});
					await judgeEvent;
				}
			}
		},
		derivation: ["shenji", "wushuang"],
		ai: { combo: "olfengzhu" },
	},
	oljiejiu: {
		audio: 1,
		mod: {
			cardEnabled(card, player) {
				if (card.name == "jiu") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (card.name == "jiu") {
					return false;
				}
			},
		},
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type == "wuxie") {
				return false;
			}
			if (
				!player.hasCard(card => {
					return _status.connectMode || get.name(card) == "jiu";
				}, "hes")
			) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] != "basic") {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[0] != "basic") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				return ui.create.dialog("戒酒", [vcards, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				return {
					audio: "oljiejiu",
					popname: true,
					viewAs: { name: links[0][2], nature: links[0][3] },
					filterCard(card, player) {
						return get.name(card) == "jiu";
					},
					check(card) {
						return 7 - get.value(card);
					},
					position: "hes",
				};
			},
			prompt(links, player) {
				return "将一张【酒】当" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			if (get.type(name) !== "basic") {
				return false;
			}
			return (
				lib.inpile.includes(name) &&
				player.hasCard(card => {
					return _status.connectMode || get.name(card) == "jiu";
				}, "hes")
			);
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (
					!player.hasCard(card => {
						return _status.connectMode || get.name(card) == "jiu";
					}, "hes")
				) {
					return false;
				}
			},
			order: 3,
			result: {
				player(player) {
					return get.event().dying ? get.attitude(player, get.event().dying) : 1;
				},
			},
		},
		derivation: "lijian",
		group: "oljiejiu_jiese",
		subSkill: {
			backup: {},
			jiese: {
				audio: "oljiejiu",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					if (!get.info("oljiejiu_jiese").logTarget(event, player).length) {
						return false;
					}
					return event.name != "phase" || game.phaseNumber == 0;
				},
				forced: true,
				logTarget: (event, player) =>
					game.filterPlayer(current => {
						if (!current.hasSex("female") || player == current) {
							return false;
						}
						return current.getStockSkills(true, true).length;
					}),
				async content(event, trigger, player) {
					for (const target of event.targets.sortBySeat()) {
						const skills = target.getStockSkills(true, true);
						if (!skills.length) {
							continue;
						}
						const skill = skills.randomRemove();
						await target.changeSkills(["lijian"], [skill]);
						game.broadcastAll(
							(target, skill) => {
								for (const name of get.nameList(target)) {
									if (get.character(name, 3).includes(skill)) {
										get.character(name, 3).add("lijian");
										get.character(name, 3).remove(skill);
									}
								}
							},
							target,
							skill
						);
					}
				},
			},
		},
	},
};

export const translate = {
	ol_jsrg_lvbu: "吕布",
	ol_jsrg_lvbu_ab: "战神吕布",
	olfengzhu: "逢主",
	olfengzhu_info: "锁定技，准备阶段，你选择一名未记录的其他男性角色，记录其为“义父”。然后摸其体力值张牌。",
	olyuyu: "郁郁",
	olyuyu_info: "锁定技，回合结束时，你令一名“义父”角色获得1枚“恨”标记。你于其回合内受到1点伤害或失去一张牌后，其获得1枚“恨“标记。",
	ollbzhiji: "掷戟",
	ollbzhiji_info: `锁定技，当你使用牌指定“义父”角色为目标时，若此牌为非伤害牌，你进行X次判定，若判定结果为：装备牌，你获得${get.poptip("shenji")}；【杀】或【决斗】，你获得${get.poptip("wushuang")}和判定牌。否则，此牌伤害+X并移除其所有“恨”标记（X为其“恨”标记数）。`,
	oljiejiu: "戒酒",
	oljiejiu_info: `锁定技。①你不能使用【酒】。②你可以将【酒】当作除【酒】外的任意基本牌使用。③游戏开始时，你令所有其他女性角色将其武将牌上随机一个技能替换为${get.poptip("lijian")}。`,
	"#olfengzhu1": "吕布飘零半生，只恨未逢明主，公若不弃，布愿拜为义父。",
	"#olyuyu1": "大丈夫生居天地之间，岂能郁郁久居人下！",
	"#ollbzhiji1": "老贼，我与你势不两立！",
	"#ollbzhiji2": "我堂堂大丈夫，安肯为汝之义子！",
	"#oljiejiu1": "我被酒色所伤，竟然如此憔悴。自今日始，戒酒！",
	"#ol_jsrg_lvbu:die": "刘备！奸贼！汝乃天下最无信义之人！",
};

export const characterTitle = {
	ol_jsrg_lvbu: "双戟镇斗",
};

export const rank = "am";

export const rarity = "epic";
