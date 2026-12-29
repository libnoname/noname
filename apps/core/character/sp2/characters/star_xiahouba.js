import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["starweigu", "starjuefa"],
		names: "夏侯|霸",
	},
};

export const skill = {
	// 星夏侯霸
	starweigu: {
		audio: 2,
		trigger: {
			player: "useCardToPlayer",
			target: "useCardToTarget",
		},
		filter(event, player) {
			if (!get.is.damageCard(event.card)) {
				return false;
			}
			if (event.targets?.length !== 1) {
				return false;
			}
			if (!player.hasCards("he", card => get.info("starweigu").isSelf(card, player) && lib.filter.cardDiscardable(card, player, "starweigu"))) {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			let prompt = "弃置一张可指定自己为目标的牌，然后选择一项:";
			if (player.getStorage("starweigu", false)) {
				prompt += "<span class=text center>1、对一名角色造成2点伤害；</span>";
			} else {
				prompt += "<span class=text center>1、移动场上一张牌；</span>";
			}
			prompt += "2、令你攻击范围内的所有角色也成为此牌目标（不包括此牌使用者）。此牌结算后若牌未造成伤害，你失去1点体力并摸两张牌。";
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt("starweigu"),
					prompt2: prompt,
					filterCard: get.info("starweigu").isSelf,
					position: "he",
					ai(card) {
						return get.value(card);
					},
					chooseonly: true,
				})
				.forResult();
		},
		getTargets(card, player, source) {
			return game.filterPlayer(current => {
				if (player === current || source == current) {
					return false;
				}
				if (!player.inRange(current)) {
					return false;
				}
				return lib.filter.targetEnabled2(card, source, current);
			});
		},
		isSelf(card, player, evt = get.event()) {
			const info = get.info(card);
			if (info.toself) {
				return true;
			}
			return lib.filter.targetEnabled3(card, player, player);
		},
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			const choiceList = [];
			if (!player.getStorage("starweigu", false)) {
				if (player.canMoveCard()) {
					choiceList.push(["move", "移动场上的一张牌"]);
				}
			} else {
				choiceList.push(["damage", "对一名角色造成2点伤害"]);
			}
			const source = trigger.player == player ? player : trigger.player;
			const targets = get.info("starweigu").getTargets(trigger.card, player, source);
			choiceList.push(["addtarget", `令攻击范围内的所有角色（${targets.length ? get.translation(targets) : "滚木"}）成为${get.translation(trigger.card)}的额外目标`]);
			if (choiceList.length) {
				let choice;
				if (choiceList.length == 2) {
					const result = await player
						.chooseButton({
							createDialog: ["选择一项：", [choiceList, "textbutton"]],
							selectButton: 1,
							forced: true,
							ai(button) {
								const player2 = get.player();
								const { card, targets } = get.event();
								if (button.link === "move") {
									return 1;
								} else if (button.link === "damage") {
									for (const current of game.filterPlayer(current => current !== player2)) {
										if (get.damageEffect(current, player2, player2) > 0) {
											return 666;
										}
									}
								} else if (button.link === "addtarget") {
									let num = 0;
									targets.forEach(target => (num += get.effect(target, { name: card.name }, player2, player2)));
									return num;
								}
								return 0;
							},
						})
						.set("choiceList", choiceList)
						.set("targets", targets)
						.set("card", trigger.card)
						.forResult();
					choice = result?.links?.[0];
				} else {
					choice = choiceList[0][0];
				}
				if (choice === "move") {
					await player.moveCard({
						prompt: "移动场上的一张牌",
						forced: true,
					});
				} else if (choice === "damage") {
					const result = await player
						.chooseTarget({
							prompt: "对一名角色造成2点伤害",
							ai(target) {
								return -get.attitude(get.player(), target);
							},
						})
						.forResult();
					if (result.bool && result.targets?.length) {
						await result.targets[0].damage({
							num: 2,
							source: player,
						});
					}
				} else if (choice === "addtarget") {
					trigger.targets.addArray(targets.filter(target => target.isIn()));
				}
			}
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt.card === trigger.card)
				.then(async (event, trigger, player) => {
					if (!game.hasGlobalHistory("everything", evt => evt.name === "damage" && evt.card === trigger.card)) {
						await player.loseHp();
						await player.draw(2);
					}
				});
		},
	},
	starjuefa: {
		//批量改名前记得这里有starweigu
		audio: 2,
		enable: "phaseUse",
		skillAnimation: true,
		limited: true,
		animationColor: "red",
		manualConfirm: true,
		filter(event, player) {
			return !player.getStorage("starweigu", false);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill("starjuefa_effect");
		},
		subSkill: {
			effect: {
				audio: "starjuefa",
				charlotte: true,
				forced: true,
				init(player, skill) {
					player.setStorage("starweigu", true);
					player.addSkill("starjuefa_remove");
					player.markAuto("starjuefa_remove", "die");
				},
				trigger: {
					source: "dieAfter",
				},
				async content(event, trigger, player) {
					player.unmarkAuto("starjuefa_remove", "die");
					if (trigger.reason?.getParent("starweigu")) {
						const num1 = player.countCards("h");
						const num2 = player.maxHp;
						const num3 = player.hp;
						if (num1 > num2) {
							await player.chooseToDiscard({
								selectCard: num1 - num2,
							});
						} else if (num1 < num2) {
							await player.drawTo(num2);
						}
						if (num3 != num2) {
							await player.recover({ num: num2 - num3 });
						}
					}
				},
			},
			remove: {
				audio: "starjuefa",
				charlotte: true,
				forced: true,
				trigger: {
					player: "phaseEnd",
				},
				async content(event, trigger, player) {
					if (!player.getStorage("starjuefa_remove").includes("remove")) {
						player.markAuto("starjuefa_remove", "remove");
					} else {
						player.setStorage("starweigu", false);
						player.removeSkill("starjuefa_effect");
						player.removeSkill("starjuefa_remove");
						if (player.getStorage("starjuefa_remove").includes("die")) {
							if (player.hp > 0) {
								await player.loseHp(player.getHp());
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	star_xiahouba: "星夏侯霸",
	star_xiahouba_prefix: "星",
	starweigu: "维谷",
	starweigu_info: "你使用伤害牌指定唯一目标或成为伤害牌唯一目标时，你可以弃置一张可指定自己为目标（toself为true或牌面目标合法）的牌，然后选择一项：1、移动场上一张牌；2、令你攻击范围内的所有角色也成为此牌目标（不包括此牌使用者）。此牌结算后若牌未造成伤害，你失去1点体力并摸两张牌。",
	starjuefa: "绝伐",
	starjuefa_info: "限定技，出牌阶段，你可以将“维谷”中“移动场上一张牌”改为“对一名角色造成2点伤害”直到你的下个回合结束。若如此做，当你于此期间通过“维谷”杀死角色后，你将手牌数和体力值调整至体力上限；若于此期间你未杀死过角色，效果结束时你失去所有体力。",
	"#starweigu1": "进退皆死路，唯有一战尔！",
	"#starweigu2": "前有狼虎，后无归乡，唯以命相搏！",
	"#starjuefa1": "天意高难问，人事尽可为！",
	"#starjuefa2": "我本无根客，更何惜此头！",
	"#star_xiahouba:die": "我如无根之萍，不知埋骨何处。",
};

export const characterTitle = {
	star_xiahouba: "箍围抗尽",
};

export const rank = "am";

export const rarity = "epic";
