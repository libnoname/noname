import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_huoyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_zhongjue", "zj_qingming"],
	},
};

export const skill = {
	//霍弋
	zj_zhongjue: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (!game.hasPlayer(current => current !== player)) {
				return false;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(current => current !== player);
			event.result =
				targets.length > 1
					? await player
							.chooseTarget("###忠绝###令一名其他角色使用牌无次数限制并获得其武将牌上的主公技", true, lib.filter.notMe)
							.set("ai", target => get.attitude(get.player(), target) + 0.1)
							.forResult()
					: {
							bool: true,
							targets: targets,
						};
		},
		onremove(player, skill) {
			player.getStorage(skill).forEach(target => {
				player.removeTip(`${skill}_${target.playerid}`);
			});
			player.setStorage(skill, []);
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			target.addSkill("zj_zhongjue_effect");
			target.markSkillCharacter("zj_zhongjue_effect", player, "忠绝", "使用牌无次数限制");
			player.markAuto(event.name, target);
			player.addTip(`${event.name}_${target.playerid}`, `忠绝 ${get.translation(target)}`);
			const skills = target.getStockSkills(true, true).filter(skill => {
				if (target.hasSkill(skill, null, null, false)) {
					return false;
				}
				const info = get.info(skill);
				return info && info.zhuSkill;
			});
			if (skills.length) {
				await target.addSkills(skills);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
	zj_qingming: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			const history = game.getAllGlobalHistory("useCard");
			if (!history?.length) {
				return false;
			}
			return player.getStorage("zj_zhongjue")?.some(target => target.isIn() && target.countCards("h"));
		},
		async cost(event, trigger, player) {
			const targets = player.getStorage("zj_zhongjue").filter(target => target?.isIn() && target.countCards("h"));
			const card = game.getAllGlobalHistory("useCard").slice(-1)[0].card;
			const prompt = `与一名“忠绝”角色进行议事，且你的议事牌改为${get.translation(card)}`;
			if (targets.length > 1) {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), prompt, (card, player, target) => get.event().targets.includes(target))
					.set("targets", targets)
					.set("ai", target => get.attitude(get.player(), target) * target.countCards("h"))
					.forResult();
			} else {
				event.result = await player.chooseBool(get.prompt(event.skill, targets), prompt).forResult();
				event.result.targets = targets;
			}
			event.result.cost_data = card;
		},
		async content(event, trigger, player) {
			const { targets, cost_data: card } = event;
			const next = player
				.chooseToDebate([player, ...targets])
				.set("callback", async (event, trigger, player) => {
					const result = event.debateResult;
					if (result.opinions?.filter(color => result[color]?.length)?.length === 1) {
						await player.draw(2);
						await player.addSkills("zj_liefa");
						const evt = event.getParent("phase", true);
						if (evt?.player === player) {
							for (const [index, phase] of evt.phaseList.entries()) {
								if (index < evt.num) {
									continue;
								}
								if (phase.startsWith("phaseDiscard")) {
									evt.phaseList[index] = phase.replace("phaseDiscard", "skipDiscard-zj_qingming");
								}
							}
						}
					}
				})
				.set("card", card)
				.set("ai", card => {
					const evt = get.event().getParent(2);
					if (evt.card && get.color(card) === get.color(evt.card)) {
						return Math.random() + get.sgnAttitude(get.player(), evt.player);
					}
					return Math.random();
				});
			next.fixedResult ??= [];
			next.fixedResult.add([player, card]);
			await next;
		},
		derivation: "zj_liefa",
	},
	zj_liefa: {
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { liefa: true } }, "unsure");
				return event.filterCard(card, player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { liefa: true } }, "unsure");
					return event.filterCard(card, player, event);
				});
				return ui.create.dialog("烈伐", [vcards, "vcard"]);
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3], storage: { liefa: true } });
			},
			backup(links, player) {
				return {
					audio: "zj_liefa",
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: {
							liefa: true,
						},
						isCard: true,
					},
					filterCard: () => false,
					selectCard: -1,
					async precontent(event, trigger, player) {
						player
							.when({
								player: "useCardAfter",
							})
							.filter(evt => evt.getParent() === event.getParent())
							.step(async (event, trigger, player) => {
								const list = ["选项一"];
								const choiceList = ["失去1点体力", "弃置两张牌", "失去【烈伐】"];
								if (player.countDiscardableCards(player, "he") > 1) {
									list.push("选项二");
								} else {
									choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
								}
								if (player.hasSkill("zj_liefa", null, null, false)) {
									list.push("选项三");
								} else {
									choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
								}
								const result =
									list.length > 1
										? await player
												.chooseControl(list)
												.set("choiceList", choiceList)
												.set("ai", () => 1)
												.forResult()
										: {
												control: list[0],
											};
								switch (result.control) {
									case "选项一": {
										await player.loseHp();
										break;
									}
									case "选项二": {
										await player.chooseToDiscard("he", 2, true);
										break;
									}
									case "选项三": {
										await player.removeSkills("zj_liefa");
										break;
									}
								}
							});
					},
				};
			},
			prompt(links, player) {
				return `视为使用一张${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}`;
			},
		},
		hiddenCard(player, name) {
			return get.type(name) === "basic";
		},
		ai: {
			order: 6,
			save: true,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		locked: false,
		mod: {
			playerEnabled(card, player, target) {
				if (card?.storage?.liefa && player === target) {
					return false;
				}
			},
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	zj_huoyi: "霍弋",
	zj_zhongjue: "忠绝",
	zj_zhongjue_info: "锁定技，游戏开始时，你令一名其他角色使用牌无次数限制，获得其武将牌上一个的主公技。",
	zj_qingming: "请命",
	zj_qingming_info: `出牌阶段开始时，你可与“忠绝”角色议事，且你改为将上一张被使用或打出的牌作为议事牌。若你与其意见相同，你摸两张牌并获得${get.poptip("zj_liefa")}，跳过本回合弃牌阶段。`,
	zj_liefa: "烈伐",
	zj_liefa_info: `你可以视为使用一张不能指定你为目标的基本牌，然后选择一项：1.失去1点体力；2.弃置两张牌；3.失去此技能。`,
};

export const characterTitle = {
	zj_huoyi: "三世忠烈",
};

export const rank = "am";

export const rarity = "epic";
