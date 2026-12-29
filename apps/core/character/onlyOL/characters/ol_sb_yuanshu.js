import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_yuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsbjinming", "olsbxiaoshi", "olsbyanliang"],
		isZhugong: true,
	},
};

export const skill = {
	//谋袁术
	olsbjinming: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		init(player, skill) {
			player.storage[skill] = [1, 2, 3, 4];
		},
		onremove: true,
		locked: true,
		filter(event, player) {
			return player.getStorage("olsbjinming").length;
		},
		async cost(event, trigger, player) {
			let choiceList = ["1.回复过1点体力", "2.弃置过两张牌", "3.使用过三种类型的牌", "4.造成过4点伤害"];
			for (let i = 0; i < choiceList.length; i++) {
				if (!player.getStorage("olsbjinming").includes(i + 1)) {
					choiceList[i] = `<span style="text-decoration: line-through;">${choiceList[i]}</span>`;
				}
			}
			const result = (event.result = await player
				.chooseButton([`###矜名：请选择一项###<div class='text center'>本回合结束时你摸X张牌，若未满足选择的条件，则删除此选项（X为你最后一次发动〖矜名〗选择的选项序号）</div>`, [choiceList.slice(0, 2), "tdnodes"], [choiceList.slice(2, 4), "tdnodes"]])
				.set(
					"filterButton",
					button => {
						const player = get.player();
						return player.getStorage("olsbjinming").includes(parseInt(button.link.slice(0, 1)));
					},
					true
				)
				.set("ai", button => parseInt(button.link.slice(0, 1)))
				.forResult());
			if (result?.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const choice = event.cost_data;
			player.addSkill("olsbjinming_used");
			player.addTempSkill("olsbjinming_target");
			player.storage.olsbjinming_used = player.storage.olsbjinming_target = choice;
			player.markSkill("olsbjinming_used");
			player.markSkill("olsbjinming_target");
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeSkill("olsbjinming_target");
				},
				marktext: "玺",
				intro: {
					name: "玉玺",
					markcount(storage, player) {
						if (!storage) {
							return null;
						}
						return parseInt(storage.slice(0, 1));
					},
					content(storage, player) {
						if (!storage) {
							return "当前未发动过〖矜名〗";
						}
						return `最后一次发动〖矜名〗所选选项为${storage.slice(0, 1)}`;
					},
				},
			},
			target: {
				charlotte: true,
				onremove: true,
				audio: "olsbjinming",
				trigger: { player: "phaseEnd" },
				forced: true,
				async content(event, trigger, player) {
					const choice = player.storage[event.name],
						num = parseInt(choice.slice(0, 1));
					await player.draw(num);
					if (lib.skill.olsbjinming_target.checkTarget(player, num)) {
						player.popup("成功", "wood");
						return;
					}
					player.popup("失败", "fire");
					player.storage.olsbjinming?.remove(num);
					game.log(player, "删除了", "#g【矜名】", "的选项", `#y${choice.slice(2)}`);
				},
				intro: {
					markcount: () => null,
					content(storage) {
						if (!storage) {
							return "本回合没有〖矜名〗目标";
						}
						return `本回合需要${storage.slice(2)}`;
					},
				},
				checkTarget(player, key) {
					let num = 0;
					switch (key) {
						case 1: {
							game.getGlobalHistory("everything", evt => {
								if (evt.name == "recover" && evt.player == player && evt.num > 0) {
									num += evt.num;
								}
							});
							break;
						}
						case 2: {
							player.getHistory("lose", evt => {
								if (evt.type == "discard" && evt.cards2?.length) {
									num += evt.cards2.length;
								}
							});
							break;
						}
						case 3: {
							let types = [];
							player.getHistory("useCard", evt => {
								let type = get.type2(evt.card);
								if (!types.includes(type)) {
									types.add(type);
								}
							});
							num = types.length;
							break;
						}
						case 4: {
							player.getHistory("sourceDamage", evt => {
								if (evt.num > 0) {
									num += evt.num;
								}
							});
							break;
						}
					}
					return num >= key;
				},
			},
		},
	},
	olsbxiaoshi: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (!player.isPhaseUsing() || player.getStorage("olsbxiaoshi_used").includes(event.getParent("phaseUse"))) {
				return false;
			}
			if (!["trick", "basic"].includes(get.type(event.card))) {
				return false;
			}
			return game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current));
		},
		async cost(event, trigger, player) {
			const num = player.storage.olsbjinming_used ? parseInt(player.storage.olsbjinming_used.slice(0, 1)) : 0;
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					const trigger = get.event().getTrigger();
					if (trigger.targets.includes(target)) {
						return false;
					}
					return lib.filter.targetEnabled2(trigger.card, get.player(), target);
				})
				.set("num", num)
				.set("ai", target => {
					const trigger = get.event().getTrigger();
					const eff1 = get.effect(target, trigger.card, trigger.player, get.player());
					const eff2 = get.effect(target, { name: "draw" }, get.player(), get.player());
					return eff1 + eff2 * get.event().num;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("olsbxiaoshi_used");
			player.markAuto("olsbxiaoshi_used", [trigger.getParent("phaseUse")]);
			player.addTempSkill("olsbxiaoshi_effect");
			player.markAuto("olsbxiaoshi_effect", [trigger]);
			trigger.targets.addArray(event.targets);
			game.log(event.targets, "成为了", trigger.card, "的额外目标");
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return player.getStorage("olsbxiaoshi_effect").includes(event) && !player.hasHistory("sourceDamage", evt => evt.card === event.card);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const num = player.storage.olsbjinming_used ? parseInt(player.storage.olsbjinming_used.slice(0, 1)) : 0;
					const result = !num
						? { bool: false }
						: await player
								.chooseTarget(
									get.translation("olsbxiaoshi") + "：请选择一项",
									(card, player, target) => {
										const trigger = get.event().getTrigger();
										return trigger.targets?.includes(target);
									},
									"令其中一个目标摸" + get.cnNumber(num) + "张牌，或失去1点体力"
								)
								.set("ai", target => {
									const { finalTarget } = get.event();
									return finalTarget == target;
								})
								.set(
									"finalTarget",
									(function () {
										const [finalTarget, drawEff] = trigger.targets.reduce(([targetx, effx = 0], target) => {
											if (!targetx?.isIn()) {
												return [target, 0];
											}
											const eff = get.effect(target, { name: "draw" }, player, player);
											return eff > effx ? [target, eff] : [targetx, effx];
										}, []);
										if (drawEff <= 0) {
											const losehpEff = get.effect(player, { name: "losehp" }, player, player);
											if (losehpEff >= 0) {
												return 0;
											}
											return drawEff * num - losehpEff > 0 ? finalTarget : 0;
										}
										return finalTarget;
									})()
								)
								.set("num", num)
								.forResult();
					if (result?.targets?.length) {
						await result.targets[0].draw(parseInt(player.storage.olsbjinming_used.slice(0, 1)));
					} else {
						await player.loseHp();
					}
				},
			},
		},
		derivation: ["olsbjinming"],
	},
	olsbyanliang: {
		audio: 2,
		zhuSkill: true,
		global: "olsbyanliang_give",
		subSkill: {
			used: {
				charlotte: true,
			},
			give: {
				audio: "olsbyanliang",
				enable: "phaseUse",
				discard: false,
				lose: false,
				delay: false,
				line: true,
				prepare(cards, player, targets) {
					targets[0].logSkill("olsbyanliang");
				},
				prompt() {
					let player = _status.event.player;
					let list = game.filterPlayer(target => {
						return target != player && target.hasZhuSkill("olsbyanliang", player) && !target.hasSkill("olsbyanliang_used");
					});
					let str = "将一张装备牌交给" + get.translation(list);
					if (list.length > 1) {
						str += "中的一人";
					}
					str += "，然后视为使用一张【酒】";
					return str;
				},
				filter(event, player) {
					if (player.group != "qun") {
						return false;
					}
					if (
						!game.hasPlayer(target => {
							return target != player && target.hasZhuSkill("olsbyanliang", player) && !target.hasSkill("olsbyanliang_used");
						})
					) {
						return false;
					}
					if (!player.canUse({ name: "jiu", isCard: true }, player, true, true)) {
						return false;
					}
					return player.hasCard(card => {
						return lib.skill.olsbyanliang_give.filterCard(card, player);
					}, "he");
				},
				filterCard(card, player) {
					return get.type(card) == "equip";
				},
				position: "he",
				log: false,
				visible: true,
				filterTarget(card, player, target) {
					return target != player && target.hasZhuSkill("olsbyanliang", player) && !target.hasSkill("olsbyanliang_used");
				},
				async content(event, trigger, player) {
					player.give(event.cards, event.target);
					await player.useCard({ name: "jiu", isCard: true }, player);
					event.target.addTempSkill("olsbyanliang_used", "phaseUseEnd");
				},
				ai: {
					expose: 0.3,
					order() {
						return get.order({ name: "jiu" }) + 0.2;
					},
					result: {
						target: 5,
					},
				},
			},
		},
	},
};

export const translate = {
	ol_sb_yuanshu: "OL谋袁术",
	ol_sb_yuanshu_prefix: "OL谋",
	olsbjinming: "矜名",
	olsbjinming_info: `锁定技，回合开始时，你选择一项：1.回复过1点体力；2.弃置过两张牌；3.使用过三种类型的牌；4.造成过4点伤害。然后本回合结束时你摸X张牌，若未满足选择的条件，则删除此选项（X为你最后一次发动此技能选择的选项序号）。`,
	olsbxiaoshi: "枭噬",
	olsbxiaoshi_info: `出牌阶段限一次，你使用牌可以额外指定一个目标（无距离限制）。此牌结算完毕后，若此牌未造成过伤害，你失去1点体力或令其中一个目标摸X张牌（X为你最后一次发动${get.poptip("olsbjinming")}选择的选项序号）。`,
	olsbyanliang: "厌粱",
	olsbyanliang_info: "主公技，其他群势力角色的出牌阶段限一次，其可以交给你一张装备牌，视为使用一张【酒】。",
	"#olsbjinming1": "士举义或举利，吾，当举大名耳！",
	"#olsbjinming2": "人生百代，我欲垂名于青史。",
	"#olsbxiaoshi1": "胸有欲壑，泰山难填、息壤难掩。",
	"#olsbxiaoshi2": "子欲奉汝之骨肉为宴否？",
	"#olsbyanliang1": "此酒酸涩，快去取我的金浆酒来。",
	"#olsbyanliang2": "诸君且饮此杯，待明日沙场建功！",
	"#ol_sb_yuanshu:die": "谋事在人，奈何成事不在人。",
};

export const dynamicTranslate = {
	olsbjinming(player) {
		let str = "回合开始时，你可以选择一项：";
		for (let i of ["1.回复过1点体力；", "2.弃置过两张牌；", "3.使用过三种类型的牌；", "4.造成过4点伤害。"]) {
			if (!player.getStorage("olsbjinming").includes(parseInt(i.slice(0, 1)))) {
				i = `<span style="text-decoration: line-through;">${i}</span>`;
			}
			str += i;
		}
		str += `然后本回合结束时你摸X张牌，若未满足选择的条件，则删除此选项（X为你最后一次发动此技能选择的选项序号）。`;
		return str;
	},
};

export const characterTitle = {
	ol_sb_yuanshu: "画脂镂冰",
};

export const rank = "a";

export const rarity = "epic";
