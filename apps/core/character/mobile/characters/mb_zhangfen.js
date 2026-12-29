import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zhangfen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["mbquchong", "mbxunjie"],
	},
};

export const skill = {
	//张奋
	mbquchong: {
		audio: 4,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (
				!game.hasPlayer(target => {
					return target.hasCards("e", card => card.name.startsWith("dagongche_"));
				})
			) {
				const num = player.getAllHistory("custom", evt => evt.name == "mbquchong").length;
				const list = /*get.mode() == "identity" ? [0, 5, 10, 10] : */ [0, 2, 5, 5];
				return num < 4 && player.countMark("mbquchong") >= list[num];
			}
			return game.hasPlayer(target => {
				return target.hasCards("e", card => card.name.startsWith("dagongche_")) && game.hasPlayer(current => current != target /* && !current.hasCards("e", card => card.name.startsWith("dagongche_")) */);
			});
		},
		mod: {
			aiValue(player, card, num) {
				if (!player.hasCards("e", cardx => cardx.name.startsWith("dagongche_"))) {
					return num;
				}
				if (card.name.startsWith("dagongche_")) {
					return num;
				}
				if (get.type(card) == "equip" && num > 0) {
					return 0.3;
				}
			},
		},
		locked: false,
		direct: true,
		logAudio: index => (typeof index === "number" ? "mbquchong" + index + ".mp3" : 4),
		async content(event, trigger, player) {
			if (
				game.hasPlayer(target => {
					return target.hasCards("e", card => card.name.startsWith("dagongche_"));
				})
			) {
				let result = await player
					.chooseTarget(2, (card, player, target) => {
						if (!ui.selected.targets.length) {
							return target.hasCards("e", card => card.name.startsWith("dagongche_"));
						} else {
							const from = ui.selected.targets[0];
							return target != from;
						}
					})
					.set("multitarget", true)
					.set("cards", event.cards)
					.set("targetprompt", ["被移走", "获得目标"])
					.set("prompt", get.prompt(event.name))
					.set("prompt2", `将场上的一张【大攻车】交给另一名角色并令其使用之`)
					.set("ai", target => {
						const player = get.player();
						const att = get.attitude(player, target);
						if (!ui.selected.targets.length) {
							if (att > 0) {
								return 0;
							}
							if (target.hasSkillTag("noe")) {
								att /= 4;
							}
							return -att;
						} else {
							const from = ui.selected.targets[0];
							if (from.hasCards("e", card => card.name.startsWith("dagongche_") && target.canEquip(card))) {
								return att * (2.5 - target.countCards("e"));
							}
							return att;
						}
					})
					.forResult();
				if (result?.bool) {
					const { targets } = result;
					const [target1, target2] = targets;
					player.logSkill(event.name, targets, null, null, [4]);
					const cards = target1.getCards("e", card => card.name.startsWith("dagongche_"));
					if (cards.length) {
						result = await target1
							.chooseButton([`###渠冲###<div class='text center'>请选择其中一张牌将之交给${get.translation(target2)}并令其使用</div>`, cards], true)
							.set("direct", true)
							.forResult();
						if (result?.bool) {
							const card = result.links[0];
							await target2.gain(card, target1, "giveAuto").set("giver", player);
							if (get.position(card) == "h" && get.owner(card) == target2 && target2.hasUseTarget(card)) {
								await target2.chooseUseTarget(card, "nopopup", false, true);
							}
						}
					}
				}
			} else {
				const numbers = Array.from({ length: 13 }).map((_, i) => get.strNumber(i + 1));
				const list = /*get.mode() == "identity" ? [0, 5, 10, 10] : */ [0, 2, 5, 5];
				const costMark = list[player.getAllHistory("custom", evt => evt.name == "mbquchong").length];
				const result = await player
					.chooseButton(
						[
							"###" + get.prompt("mbquchong") + '###<div class="text center">消耗' + parseFloat(costMark) + "点铸造值，制造任意花色和点数的【大攻车·攻】或【大攻车·守】</div>",
							[["dagongche_attack", "dagongche_defend"].map(i => [i, get.translation(i)]), "tdnodes"],
							[
								lib.suit
									.slice()
									.reverse()
									.map(i => [i, get.translation(i)]),
								"tdnodes",
							],
							[numbers, "tdnodes"],
						],
						3
					)
					.set("filterButton", button => {
						return !ui.selected.buttons.some(but => {
							return [["dagongche_attack", "dagongche_defend"], lib.suit, get.event().numbers].some(list => list.includes(but.link) && list.includes(button.link));
						});
					})
					.set("numbers", numbers)
					.set("ai", () => 1 + Math.random())
					.forResult(); //插眼，PZ157
				if (result.bool) {
					const equips = result.links.sort((a, b) => {
						return lib.suit.includes(a) + (numbers.includes(a) ? 2 : 0) - (lib.suit.includes(b) + (numbers.includes(b) ? 2 : 0));
					});
					const card = game.createCard(equips[0], equips[1], get.numString(equips[2]));
					if (!card.storage) {
						card.storage = {};
					}
					if (typeof card.storage.mbquchong != "number") {
						card.storage.mbquchong = card.name == "dagongche_attack" ? 2 : 3;
					}
					lib.skill.mbquchong.broadcast(card);
					const resultx = await player
						.chooseTarget("令一名角色获得" + get.translation(card) + "并使用之", true)
						.set("ai", target => {
							const player = get.event().player,
								att = get.attitude(player, target);
							if (!target.canEquip(get.event().card)) {
								return att;
							}
							return att * (2.5 - target.countCards("e"));
						})
						.set("card", card)
						.forResult();
					if (resultx?.bool) {
						const target = resultx.targets[0];
						player.logSkill("mbquchong", target, null, null, [card.name == "dagongche_attack" ? 3 : 2]);
						if (costMark > 0) {
							player.removeMark("mbquchong", costMark);
						}
						player.getHistory("custom").push({ name: "mbquchong" });
						await target.gain(card, "gain2");
						if (get.position(card) == "h" && get.owner(card) == target && target.hasUseTarget(card)) {
							await target.chooseUseTarget(card, "nopopup", false, true);
						}
					}
				}
			}
		},
		broadcast(card) {
			game.broadcast(
				(card, storage) => {
					card.storage = storage;
				},
				card,
				card.storage
			);
		},
		marktext: "铸",
		intro: {
			name: "铸造点",
			content: "当前拥有#铸造点",
		},
		group: ["mbquchong_recast", "mbquchong_remove"],
		derivation: ["dagongche_attack", "dagongche_defend"],
		subSkill: {
			recast: {
				audio: "mbquchong1.mp3",
				inherit: "drlt_huairou",
			},
			remove: {
				audio: "mbquchong1.mp3",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return get.discardPile(card => get.type(card, false) == "equip");
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = Array.from(ui.discardPile.childNodes).filter(card => get.type(card, false) == "equip");
					await game.cardsGotoSpecial(cards);
					await player.showCards(cards, get.translation(player) + "发动了【渠冲】");
					game.log(cards, "被移出了游戏");
					player.addMark("mbquchong", cards.length);
				},
			},
			effect: {
				equipSkill: true,
				trigger: { player: ["loseBefore", "mbquchongOnRemove", "equipBefore", "equipAfter"] },
				filter(event, player, name) {
					if (name == "mbquchongOnRemove") {
						return player.hasCards("e", card => card.name.startsWith("dagongche_") && card.storage?.mbquchong <= 0);
					}
					if (event.name == "equip") {
						if (name == "equipBefore") {
							return true;
						}
						if (!event.card.name.startsWith("dagongche_")) {
							return false;
						}
						return player.hasCards("e", card => {
							return !event.cards.includes(card) && lib.filter.cardDiscardable(card, player);
						});
					}
					if (event.getParent(2).name == "disableEquip") {
						return false;
					}
					if (event.getParent(2).name == "mbquchong" || event.getParent(3).name == "mbquchong_recast") {
						return false;
					}
					return player.hasCards("e", card => {
						if (!event.cards.includes(card)) {
							return false;
						}
						return card.name.startsWith("dagongche_") && card.storage?.mbquchong > 0;
					});
				},
				forced: true,
				async content(event, trigger, player) {
					if (event.triggername == "mbquchongOnRemove") {
						const cards = player.getCards("e", card => card.name.startsWith("dagongche_") && card.storage?.mbquchong <= 0);
						await player.lose(cards, ui.special);
						for (const card of cards) {
							card.fix();
							card.remove();
							card.destroyed = true;
						}
						game.log(cards, "被移出了游戏");
					} else if (trigger.name == "equip") {
						if (event.triggername == "equipBefore") {
							trigger.cancel();
						} else {
							await player.discard(
								player.getCards("e", card => {
									return !trigger.cards.includes(card) && lib.filter.cardDiscardable(card, player);
								})
							);
						}
					} else {
						const cards = player.getCards("e", card => {
							if (!trigger.cards.includes(card)) {
								return false;
							}
							return card.name.startsWith("dagongche_") && card.storage?.mbquchong > 0;
						});
						trigger.cards.removeArray(cards);
						for (const card of cards) {
							card.storage.mbquchong--;
							game.log(card, "减少了", "#y1点", "#g耐久值");
							lib.skill.mbquchong.broadcast(card);
						}
						await event.trigger("mbquchongOnRemove");
					}
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (!target.hasCards("e", card => card.name.startsWith("dagongche_"))) {
								return;
							}
							if (player == target && get.type(card) == "equip") {
								return 0;
							}
						},
					},
				},
			},
		},
	},
	dagongche_attack_skill: {
		equipSkill: true,
		trigger: { source: "damageBegin3" },
		filter(event, player) {
			if (
				!player.hasCard(card => {
					return card.name == "dagongche_attack" && card.storage?.mbquchong > 0;
				}, "e")
			) {
				return false;
			}
			return game.roundNumber > 0;
		},
		logTarget: "player",
		prompt2(event, player) {
			return "令对" + get.translation(event.player) + "造成的伤害+" + parseFloat(Math.min(3, game.roundNumber));
		},
		check(event, player) {
			return get.damageEffect(event.player, player, player) > 0;
		},
		async content(event, trigger, player) {
			trigger.num += Math.min(3, game.roundNumber);
			const cards = player.getCards("e", card => {
				return card.name == "dagongche_attack" && card.storage?.mbquchong > 0;
			});
			for (const card of cards) {
				card.storage.mbquchong--;
				game.log(card, "减少了", "#y1点", "#g耐久值");
				lib.skill.mbquchong.broadcast(card);
			}
			await event.trigger("mbquchongOnRemove");
		},
	},
	dagongche_defend_skill: {
		equipSkill: true,
		trigger: { player: "damageBegin3" },
		filter(event, player) {
			if (
				!player.hasCard(card => {
					return card.name == "dagongche_defend" && card.storage?.mbquchong > 0;
				}, "e")
			) {
				return false;
			}
			return game.roundNumber > 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = player.getCards("e", card => {
				return card.name == "dagongche_defend" && card.storage?.mbquchong > 0;
			});
			for (const card of cards) {
				const num = Math.min(trigger.num, card.storage.mbquchong);
				trigger.num -= num;
				card.storage.mbquchong -= num;
				game.log(card, "减少了", "#y" + num + "点", "#g耐久值");
				lib.skill.mbquchong.broadcast(card);
				if (trigger.num <= 0) {
					break;
				}
			}
			await event.trigger("mbquchongOnRemove");
		},
	},
	mbxunjie: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (!event.source || event.source.getHp() <= player.getHp()) {
				return false;
			}
			return !game.hasPlayer(target => {
				return target.hasCard(card => card.name.startsWith("dagongche_"), "e");
			});
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			const result = await player
				.judge(card => {
					return get.color(card) == "red" ? 2 : -2;
				})
				.set("judge2", result => Boolean(result.bool))
				.forResult();
			if (result.color == "red") {
				trigger.num--;
			}
		},
		ai: {
			combo: "mbquchong",
			effect: {
				target(card, player, target) {
					if (
						player.getHp() <= target.getHp() ||
						game.hasPlayer(current => {
							return current.hasCard(card => card.name.startsWith("dagongche_"), "e");
						})
					) {
						return;
					}
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					const num = get.tag(card, "damage");
					if (num) {
						if (num > 1) {
							return 0.55;
						}
						return 0.05;
					}
				},
			},
		},
	},
};

export const translate = {
	mb_zhangfen: "手杀张奋",
	mbquchong: "渠冲",
	mbquchong_effect: "大攻车",
	mbquchong_info: `①出牌阶段，你可以重铸装备牌。②一名角色的回合结束时，你将弃牌堆中的所有装备移出游戏，然后获得等量的铸造值。③出牌阶段开始时，若场上：没有【大攻车】，则你可以依次消耗0、2、5、5点铸造值，从${get.poptip("dagongche_attack")}和${get.poptip("dagongche_defend")}中选择一个令一名角色获得（你任选此牌花色和点数）并令其使用此牌；有【大攻车】，则你可以将场上的一张【大攻车】交给不为此牌拥有者的一名角色并令其使用此牌。`,
	mbxunjie: "逊节",
	mbxunjie_info: "锁定技，当你受到有来源的伤害时，若其体力值大于你且场上没有【大攻车】，则你进行一次判定，若结果为红色，则此伤害-1。",
	mb_zhangfen_prefix: "手杀",
	dagongche_attack_skill: "大攻车",
	dagongche_defend_skill: "大攻车",
	"#mbquchong1": "器有九距之备，亦有九攻之变。",
	"#mbquchong2": "攻城之机变，于此车皆可解之！",
	"#mbquchong3": "大攻起兮，可辟山海之艰！",
	"#mbquchong4": "破坚阵如朽木，履高城如平地。",
	"#mbxunjie1": "藏于心者竭爱，动于身者竭恭。",
	"#mbxunjie2": "修身如藏器，大巧若无工。",
	"#mb_zhangfen:die": "而立之年，未立功名，实憾也……",
};

export const characterTitle = {
	mb_zhangfen: "究械菁杰",
};

export const rank = "a";

export const rarity = "legend";
