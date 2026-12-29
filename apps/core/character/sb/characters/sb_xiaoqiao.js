import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["sbtianxiang", "xinhongyan"],
		names: "桥|null",
	},
};

export const skill = {
	//小乔
	sbtianxiang: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h", card => lib.skill.sbtianxiang.filterCard(card, player)) && game.hasPlayer(target => lib.skill.sbtianxiang.filterTarget(null, player, target));
		},
		filterCard(card, player) {
			return get.color(card, player) === "red";
		},
		filterTarget(card, player, target) {
			return target !== player && !target.getSkills().some(skill => skill.indexOf("sbtianxiang_") === 0);
		},
		position: "h",
		discard: false,
		lose: false,
		delay: 0,
		usable: 3,
		prompt: "将一张红色手牌交给一名角色并令其获得此花色的“天香”标记",
		async content(event, trigger, player) {
			const { cards, target } = event;
			const giveEvent = player.give(cards, target);
			const suit = get.suit(cards[0], player);
			target.addSkill(`sbtianxiang_${suit}`);
			await giveEvent;
		},
		ai: {
			order: 5,
			result: { target: -1 },
		},
		group: ["sbtianxiang_draw", "sbtianxiang_effect"],
		subSkill: {
			heart: {
				charlotte: true,
				mark: true,
				marktext: "♥︎",
				intro: { content: "伤害转移术" },
			},
			diamond: {
				charlotte: true,
				mark: true,
				marktext: "♦︎",
				intro: { content: "掳掠大法" },
			},
			draw: {
				audio: "sbtianxiang",
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					return game.hasPlayer(target => target.getSkills().some(skill => skill.indexOf("sbtianxiang_") === 0));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					let num = 0;
					game.countPlayer(target => {
						const skills = target.getSkills().filter(skill => skill.indexOf("sbtianxiang_") === 0);
						target.removeSkill(skills);
						num += skills.length;
					});
					if (get.mode() === "versus" && _status.mode === "two") {
						num += 2;
					}
					await player.draw(num);
				},
			},
			effect: {
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return game.hasPlayer(target => target.getSkills().some(skill => skill.indexOf("sbtianxiang_") === 0));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt("sbtianxiang"),
							prompt2: "移去一名角色的“天香”标记并执行相应效果",
							filterTarget: (card, player, target) => target.getSkills().some(skill => skill.indexOf("sbtianxiang_") === 0),
						})
						.set("ai", target => {
							const player = _status.event.player;
							return -get.attitude(player, target) * target.getSkills().filter(skill => skill.indexOf("sbtianxiang_") === 0).length;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const skills = target.getSkills().filter(skill => skill.indexOf("sbtianxiang_") === 0);
					target.removeSkill(skills);
					if (skills.includes("sbtianxiang_heart")) {
						target.damage(trigger.source ? trigger.source : "nosource");
						trigger.cancel();
					}
					if (skills.includes("sbtianxiang_diamond")) {
						const cards = target.getCards("he");
						if (!cards.length) {
							return;
						}
						await target.chooseToGive({ target: player, position: "he", selectCard: 2, prompt: `天香：交给${get.translation(player)}两张牌`, forced: true });
					} else {
						return;
					}
				},
			},
		},
	},
	//牢张郃
	old_sbqiaobian: {
		audio: 2,
		trigger: { player: ["phaseJudgeBefore", "phaseDrawBefore", "phaseUseBefore"] },
		usable: 1,
		async cost(event, trigger, player) {
			const skillName = event.name.slice(0, -5);
			switch (trigger.name) {
				case "phaseJudge":
					event.result = await player
						.chooseTarget({ prompt: get.prompt(skillName), prompt2: "失去1点体力并跳过判定阶段，将判定区里的牌移动给一名其他角色", filterTarget: lib.filter.notMe })
						.set("ai", target => {
							const player = get.player();
							if (
								player.hp +
									player.countCards("h", card => {
										const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
										if (mod2 !== "unchanged") {
											return mod2;
										}
										const mod = game.checkMod(card, player, player, "unchanged", "cardSavable", player);
										if (mod !== "unchanged") {
											return mod;
										}
										let savable = get.info(card).savable;
										if (typeof savable === "function") {
											savable = savable(card, player, player);
										}
										return savable;
									}) <=
								1
							) {
								return 0;
							}
							let eff = 0;
							for (const card of player.getCards("j")) {
								const cardx = card.viewAs ? get.autoViewAs({ name: card.viewAs }, [card]) : card;
								if (target.canAddJudge(cardx)) {
									eff += get.effect(target, cardx, player, player);
								} else {
									eff -= get.attitude(player, target) / 114514;
								}
							}
							return eff;
						})
						.setHiddenSkill(skillName)
						.forResult();
					break;
				case "phaseDraw":
					event.result = await player
						.chooseBool({ prompt: get.prompt(skillName), prompt2: "跳过摸牌阶段，于下个准备阶段摸五张牌并回复1点体力" })
						.setHiddenSkill(skillName)
						.forResult();
					break;
				case "phaseUse": {
					let next;
					const num = player.countCards("h") - 6;
					if (num <= 0) {
						next = player.chooseBool({ prompt: get.prompt(skillName), prompt2: "跳过出牌阶段和弃牌阶段，然后移动场上的一张牌", choice: player.canMoveCard(true) }).setHiddenSkill(skillName);
					} else {
						next = player
							.chooseToDiscard({
								prompt: get.prompt(skillName),
								prompt2: `弃置${get.cnNumber(num)}张手牌并跳过出牌阶段和弃牌阶段，然后移动场上的一张牌`,
								selectCard: num,
								allowChooseAll: true,
							})
							.set("ai", card => {
								const player = get.player();
								if (!player.canMoveCard(true) || player.countCards("hs", card => player.hasValueTarget(card)) >= 9) {
									return 0;
								}
								return 7 - get.value(card);
							})
							.setHiddenSkill(skillName);
					}
					event.result = await next.forResult();
					break;
				}
			}
		},
		async content(event, trigger, player) {
			trigger.cancel();
			switch (trigger.name) {
				case "phaseJudge": {
					const {
						targets: [target],
					} = event;
					await player.loseHp();
					game.log(player, "跳过了判定阶段");
					for (const card of player.getCards("j")) {
						if (target.canAddJudge(card)) {
							player.$give(card, target, false);
							if (card.viewAs) {
								await target.addJudge({ name: card.viewAs }, [card]);
							} else {
								await target.addJudge(card);
							}
						} else {
							await player.discard({ cards: [card] });
						}
					}
					break;
				}
				case "phaseDraw":
					game.log(player, "跳过了摸牌阶段");
					player.addSkill("old_sbqiaobian_draw");
					break;
				case "phaseUse":
					player.skip("phaseDiscard");
					game.log(player, "跳过了出牌阶段");
					game.log(player, "跳过了弃牌阶段");
					await player.moveCard();
					break;
			}
		},
		subSkill: {
			draw: {
				charlotte: true,
				mark: true,
				intro: { content: "准备阶段摸五张牌并回复1点体力" },
				audio: "old_sbqiaobian",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					const drawEvent = player.draw(5);
					const recoverEvent = player.recover();
					await drawEvent;
					await recoverEvent;
				},
			},
		},
	},
};

export const translate = {
	old_sbqiaobian: "巧变",
	old_sbqiaobian_info: "每回合限一次。①你可以失去1点体力并跳过判定阶段，将判定区的所有牌移动给一名其他角色（无法置入其判定区的牌改为弃置之）。②你可以跳过摸牌阶段，于下个准备阶段摸五张牌并回复1点体力。③你可以将手牌数弃置至六张（若手牌数少于六张则跳过之）并跳过出牌阶段和弃牌阶段，然后移动场上的一张牌。",
	sb_xiaoqiao: "谋小乔",
	sb_xiaoqiao_prefix: "谋",
	sbtianxiang: "天香",
	sbtianxiang_info: "①出牌阶段限三次，你可以交给一名没有“天香”标记的其他角色一张红色手牌，然后令其获得此牌花色的“天香”标记。②当你受到伤害时，你可以移去一名角色的“天香”标记，若此“天香”标记为：红桃，你防止此伤害，其受到伤害来源对其造成的1点伤害（若没有伤害来源则改为无来源伤害）；方片，其交给你两张牌。③准备阶段，你移去场上所有的“天香”标记，然后摸等量的牌。",
	sbtianxiang_info_versus_two: "①出牌阶段限三次，你可以交给一名没有“天香”标记的其他角色一张红色手牌，然后令其获得此牌花色的“天香”标记。②当你受到伤害时，你可以移去一名角色的“天香”标记，若此“天香”标记为：红桃，你防止此伤害，其受到伤害来源对其造成的1点伤害（若没有伤害来源则改为无来源伤害）；方片，其交给你两张牌。③准备阶段，你移去场上所有的“天香”标记，然后摸X张牌（X为移去的“天香”标记数+2）。",
	"#sbtianxiang1": "凤眸流盼，美目含情。",
	"#sbtianxiang2": "灿如春华，皎如秋月。",
	"#sb_xiaoqiao:die": "朱颜易改，初心永在……",
};

export const characterTitle = {
	sb_xiaoqiao: "矫情之花",
};

export const rank = "c";

export const rarity = "junk";
