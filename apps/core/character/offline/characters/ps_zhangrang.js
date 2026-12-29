import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_zhangrang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pstaoluan", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 十常侍共用技能
	pschangshi: {
		initSkill(changshi, skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					charlotte: true,
					onremove: true,
					mark: true,
					intro: {
						name: `常侍（${get.translation(changshi)}）`,
						name2: "常侍",
						content: "mark",
					},
				};
				lib.translate[skill] = "常侍";
				lib.translate[skill + "_bg"] = "侍";
			}
		},
		changshi: ["ps_zhangrang", "ps_zhaozhong", "ps_sunzhang", "ps_bilan", "ps_xiayun", "ps_hankui", "ps_lisong", "ps_duangui", "ps_guosheng", "ps_gaowang"],
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const changshi = get.info(event.name).changshi.randomGet();
			const skill = `${changshi}_${player.playerid}`;
			game.broadcastAll(get.info(event.name).initSkill, changshi, skill);
			player.addSkill([skill, `${event.name}_effect`]);
			player.addMark(skill, 1);
			game.broadcastAll(
				(player, changshi, skill) => {
					if (player.marks[skill]) {
						player.marks[skill].setBackground(changshi, "character");
					}
				},
				player,
				changshi,
				skill
			);
		},
		group: "pschangshi_remove",
		subSkill: {
			remove: {
				trigger: { player: "removeMark" },
				forced: true,
				locked: false,
				filter(event, player) {
					return get.info("pschangshi").changshi.some(name => event.markName == `${name}_${player.playerid}`);
				},
				async content(event, trigger, player) {
					await player.loseMaxHp();
				},
			},
			effect: {
				charlotte: true,
				trigger: {
					player: "damageBegin4",
					global: "phaseDiscardBegin",
				},
				filter(event, player) {
					if (get.info("pschangshi").changshi.every(name => !player.hasMark(`${name}_${player.playerid}`))) {
						return false;
					}
					if (event.name == "phaseDiscard") {
						return get.info("jsrgzhenglve").isFirst(event.player);
					}
					if (event.player.hp + event.player.hujia > event.num) {
						return false;
					}
					return game.hasPlayer(current => {
						return current != player && get.info("pschangshi").changshi.some(name => current.hasMark(`${name}_${current.playerid}`));
					});
				},
				async cost(event, trigger, player) {
					if (trigger.name == "phaseDiscard") {
						const { player: target } = trigger;
						const result = await player
							.chooseBool(get.prompt(event.skill, target), `摸一张牌，令其本局游戏手牌上限+1`)
							.set("choice", get.attitude(player, target) > 0)
							.forResult();
						event.result = {
							bool: result?.bool,
							targets: [target],
						};
					} else {
						event.result = await player
							.chooseTarget(
								get.prompt(event.skill),
								(card, player, target) => {
									return target != player && get.info("pschangshi").changshi.some(name => target.hasMark(`${name}_${target.playerid}`));
								},
								`选择一名角色转移伤害`
							)
							.set("ai", target => {
								const player = get.player();
								return -get.attitude(player, target);
							})
							.forResult();
					}
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					if (trigger.name == "phaseDiscard") {
						await player.draw();
						target.addSkill("pschangshi_hand");
						target.addMark("pschangshi_hand", 1, false);
					} else {
						trigger.cancel();
						await game.delay(0.5);
						const marks = get.info("pschangshi").changshi.filter(name => player.hasMark(`${name}_${player.playerid}`));
						if (marks.length == 1) {
							const mark = `${marks[0]}_${player.playerid}`;
							player.removeMark(mark, 1);
							if (!player.hasMark(mark)) {
								player.removeSkill(mark);
							}
						} else if (marks.length) {
							const result = await player.chooseButton(["选择一个常侍标记移去", [marks, "character"]], true).forResult();
							if (result?.bool && result?.links?.length) {
								const mark = `${result.links[0]}_${player.playerid}`;
								player.removeMark(mark, 1);
								if (!player.hasMark(mark)) {
									player.removeSkill(mark);
								}
							}
						}
						if (get.info("pschangshi").changshi.every(name => !player.hasMark(`${name}_${player.playerid}`))) {
							player.removeSkill(event.name);
						}
						await target
							.damage(trigger.source ? trigger.source : "nosource", trigger.nature, trigger.num)
							.set("card", trigger.card)
							.set("cards", trigger.cards);
					}
				},
			},
			hand: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("pschangshi_hand");
					},
				},
			},
		},
	},
	// 张让
	pstaoluan: {
		audio: "scstaoluan",
		enable: "phaseUse",
		usable(skill, player) {
			return game.filterPlayer().reduce((num, current) => {
				const count = get.info("pschangshi").changshi.reduce((sum, name) => sum + current.countMark(`${name}_${current.playerid}`), 0);
				return num + count;
			}, 0);
		},
		filter(event, player) {
			if (!player.countCards("hes")) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0]) || player.getStorage("pstaoluan_record").includes(info[2])) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0]) || player.getStorage("pstaoluan_record").includes(info[2])) {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				return ui.create.dialog("滔乱", [vcards, "vcard"]);
			},
			check(button) {
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				return {
					audio: "pstaoluan",
					popname: true,
					viewAs: { name: links[0][2], nature: links[0][3] },
					filterCard: true,
					position: "hes",
					async precontent(event, trigger, player) {
						player.addTempSkill("pstaoluan_record");
						player.markAuto("pstaoluan_record", [event.result.card.name]);
					},
				};
			},
			prompt(links, player) {
				return "将一张牌当" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			combo: "pschangshi",
			order: 7,
			result: { player: 1 },
			threaten: 1.9,
		},
		subSkill: {
			record: {
				charlotte: true,
				onremove: true,
				intro: { content: "已记录牌名：$" },
			},
		},
	},
};

export const translate = {
	ps_zhangrang: "蛇张让",
	ps_zhangrang_prefix: "蛇",
	pstaoluan: "滔乱",
	pstaoluan_info: "出牌阶段限X次，你可以将一张牌当本回合你未以此法使用过的任意一种基本牌或普通锦囊牌使用（X为场上的“十常侍”标记数）。",
	pschangshi: "常侍",
	pschangshi_info: "①游戏开始时，你获得1枚“十常侍”标记并获得以下效果直到你失去所有“十常侍”标记：{1.一号位的弃牌阶段开始时，你可以摸一张牌，然后令其本局游戏的手牌上限+1；2.当你受到致命伤害时，你可以弃置1枚“十常侍”标记，将此伤害转移给一名拥有“十常侍”标记的其他角色}。②当你失去“十常侍”标记时，你减少1点体力上限。",
};

export const characterTitle = {
	ps_zhangrang: "玉翎琢雉",
};

export const rank = "c";

export const rarity = "rare";
