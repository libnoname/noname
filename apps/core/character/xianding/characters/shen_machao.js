import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["shouli", "hengwu"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	shouli: {
		audio: 2,
		mod: {
			cardUsable(card) {
				if (card.storage?.shouli) {
					return Infinity;
				}
			},
		},
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (player !== _status.currentPhase && (name === "sha" || name === "shan")) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || event.shouli || event.type === "wuxie") {
				return false;
			}
			if (
				game.hasPlayer(current => {
					return current.getCards("e", card => get.is.attackingMount(card)).length > 0;
				}) &&
				event.filterCard(
					get.autoViewAs(
						{
							name: "sha",
							storage: { shouli: true },
						},
						"unsure"
					),
					player,
					event
				)
			) {
				return true;
			}
			if (
				game.hasPlayer(current => {
					return current.getCards("e", card => get.is.defendingMount(card)).length > 0;
				}) &&
				event.filterCard(
					get.autoViewAs(
						{
							name: "shan",
							storage: { shouli: true },
						},
						"unsure"
					),
					player,
					event
				)
			) {
				return true;
			}
			return false;
		},
		delay: false,
		locked: false,
		filterTarget(card, player, target) {
			const event = _status.event;
			let evt = event;
			if (event._backup) {
				evt = event._backup;
			}
			const equip3 = target.getCards("e", card => get.is.defendingMount(card, false));
			const equip4 = target.getCards("e", card => get.is.attackingMount(card, false));
			if (
				equip3.length &&
				equip3.some(card =>
					evt.filterCard(
						get.autoViewAs(
							{
								name: "shan",
								storage: { shouli: true },
							},
							[card]
						),
						player,
						event
					)
				)
			) {
				return true;
			}
			return equip4.some(card => {
				const sha = get.autoViewAs(
					{
						name: "sha",
						storage: { shouli: true },
					},
					[card]
				);
				if (evt.filterCard(sha, player, event)) {
					if (!evt.filterTarget) {
						return true;
					}
					return game.hasPlayer(current => {
						return evt.filterTarget(sha, player, current);
					});
				}
			});
		},
		prompt: "将场上的一张坐骑牌当做【杀】或【闪】使用或打出",
		async content(event, trigger, player) {
			/** @type {GameEvent} */
			// @ts-expect-error 类型必然存在
			const evt = event.getParent(2);
			evt.set("shouli", true);

			const equip3 = event.target.getCards("e", card => get.is.defendingMount(card, false));
			const equip4 = event.target.getCards("e", card => get.is.attackingMount(card, false));

			const cardsCanUse = [];
			const backupx = _status.event;
			_status.event = evt;
			try {
				if (
					equip3.length &&
					equip3.some(card => {
						const shan = get.autoViewAs(
							{
								name: "shan",
								storage: { shouli: true },
							},
							[card]
						);
						if (evt.filterCard(shan, player, event)) {
							return true;
						}
						return false;
					})
				) {
					cardsCanUse.push("shan");
				}
				if (
					equip4.length &&
					equip4.some(card => {
						const sha = get.autoViewAs(
							{
								name: "sha",
								storage: { shouli: true },
							},
							[card]
						);
						if (
							evt.filterCard(sha, player, evt) &&
							(!evt.filterTarget ||
								game.hasPlayer(current => {
									return evt.filterTarget(sha, player, current);
								}))
						) {
							return true;
						}
						return false;
					})
				) {
					cardsCanUse.push("sha");
				}
			} catch (e) {
				game.print(e);
			}
			_status.event = backupx;

			let result;
			if (cardsCanUse.length === 1) {
				event.cardName = cardsCanUse[0];
				const cards = cardsCanUse[0] === "shan" ? equip3 : equip4;
				if (cards.length === 1) {
					result = {
						bool: true,
						links: [cards[0]],
					};
				} else {
					result = await player
						.choosePlayerCard(true, event.target, "e")
						.set("filterButton", button => {
							return _status.event.cards.includes(button.link);
						})
						.set("cards", cards)
						.forResult();
				}
			} else {
				result = await player
					.choosePlayerCard(true, event.target, "e")
					.set("filterButton", button => {
						const card = button.link;
						return get.is.attackingMount(card) || get.is.defendingMount(card);
					})
					.forResult();
			}

			if (result.bool && result.links && result.links.length) {
				const name = event.cardName || (get.is.attackingMount(result.links[0]) ? "sha" : "shan");
				if (evt.name === "chooseToUse") {
					game.broadcastAll(
						(result, name) => {
							lib.skill.shouli_backup.viewAs = {
								name: name,
								cards: [result],
								storage: { shouli: true },
							};
							lib.skill.shouli_backup.prompt = `选择${get.translation(name)}（${get.translation(result)}）的目标`;
						},
						result.links[0],
						name
					);
					evt.set("_backupevent", "shouli_backup");
					evt.backup("shouli_backup");
					evt.set("openskilldialog", `选择${get.translation(name)}（${get.translation(result.links[0])}）的目标`);
					evt.set("norestore", true);
					evt.set("custom", {
						add: {},
						replace: { window() {} },
					});
				} else {
					delete evt.result.used;
					delete evt.result.skill;
					evt.result.card = get.autoViewAs(
						{
							name: name,
							cards: [result.links[0]],
							storage: { shouli: true },
						},
						result.links
					);
					evt.result.cards = [result.links[0]];
					event.target.$give(result.links[0], player, false);
					if (player !== event.target) {
						event.target.addTempSkill("fengyin");
					}
					event.target.addTempSkill("shouli_thunder");
					player.addTempSkill("shouli_thunder");
					evt.redo();
					return;
				}
			}
			evt.goto(0);
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				const func = get.is[tag === "respondSha" ? "attackingMount" : "defendingMount"];
				return game.hasPlayer(current => {
					return current.hasCard(card => func(card, false), "e");
				});
			},
			order: 2,
			result: {
				player(player, target) {
					const att = Math.max(8, get.attitude(player, target));
					if (_status.event.type !== "phase") {
						return 9 - att;
					}
					if (!player.hasValueTarget({ name: "sha" })) {
						return 0;
					}
					return 9 - att;
				},
			},
		},
		group: "shouli_init",
		subSkill: {
			thunder: {
				charlotte: true,
				trigger: { player: "damageBegin1" },
				forced: true,
				mark: true,
				async content(event, trigger, player) {
					trigger.num++;
					game.setNature(trigger, "thunder");
				},
				marktext: "⚡",
				intro: { content: "受到的伤害+1且改为雷属性" },
				ai: {
					effect: {
						target: (card, player, target) => {
							if (!get.tag(card, "damage")) {
								return;
							}
							if (
								target.hasSkillTag("nodamage", null, {
									natures: ["thunder"],
								}) ||
								target.hasSkillTag("nothunder")
							) {
								return "zeroplayertarget";
							}
							if (
								target.hasSkillTag("filterDamage", null, {
									player: player,
									card: new lib.element.VCard(
										{
											name: card.name,
											nature: "thunder",
										},
										[card]
									),
								})
							) {
								return;
							}
							return 2;
						},
					},
				},
			},
			init: {
				audio: "shouli",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				logTarget: () => game.filterPlayer(),
				async content(event, trigger, player) {
					// @ts-expect-error player.getNext()
					const targets = game.filterPlayer().sortBySeat(player.getNext());
					event.targets = targets;

					for (const target of targets) {
						if (target.isIn()) {
							const card = get.cardPile2(card => {
								if (get.cardtag(card, "gifts")) {
									return false;
								}
								const type = get.subtype(card);
								if (type !== "equip3" && type !== "equip4" && type !== "equip6") {
									return false;
								}
								return target.canUse(card, target);
							});
							if (card) {
								await target.chooseUseTarget(card, "nopopup", "noanimate", true);
							}
						}
					}
				},
			},
			backup: {
				async precontent(event, trigger, player) {
					const cards = event.result.card?.cards;
					event.result.cards = cards;
					event.result._apply_args = { addSkillCount: false };
					const owner = get.owner(cards[0]);
					event.target = owner;
					owner.$give(cards[0], player, false);
					player.popup(event.result.card.name, "metal");
					await game.delayx();
					event.getParent().addCount = false;
					if (player !== event.target) {
						event.target.addTempSkill("fengyin");
					}
					event.target.addTempSkill("shouli_thunder");
					player.addTempSkill("shouli_thunder");
				},
				filterCard: () => false,
				prompt: "请选择【杀】的目标",
				selectCard: -1,
				log: false,
			},
		},
	},
	hengwu: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		frequent: true,
		filter(event, player) {
			const suit = get.suit(event.card);
			if (
				!lib.suit.includes(suit) ||
				player.hasCard(card => {
					return get.suit(card, player) === suit;
				}, "h")
			) {
				return false;
			}
			return game.hasPlayer(current => {
				return current.hasCard(card => {
					return get.suit(card, current) === suit;
				}, "e");
			});
		},
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card);

			const num = game.countPlayer(current => {
				return current.countCards("e", card => get.suit(card, current) === suit);
			});
			await player.draw(num);
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (typeof card !== "object") {
						return;
					}
					const suit = get.suit(card);
					if (
						!lib.suit.includes(suit) ||
						player.hasCard(i => {
							return get.suit(i, player) === suit;
						}, "h")
					) {
						return;
					}
					return [
						1,
						0.8 *
							game.countPlayer(current => {
								return current.countCards("e", card => {
									return get.suit(card, current) === suit;
								});
							}),
					];
				},
				target: (card, player, target) => {
					if (
						card.name === "sha" &&
						!player.hasSkillTag(
							"directHit_ai",
							true,
							{
								target: target,
								card: card,
							},
							true
						) &&
						game.hasPlayer(current => {
							return current.hasCard(cardx => {
								return get.subtype(cardx) === "equip3";
							}, "e");
						})
					) {
						return [0, -0.5];
					}
				},
			},
		},
	},
};

export const translate = {
	shen_machao: "神马超",
	shen_machao_prefix: "神",
	shouli: "狩骊",
	shouli_backup: "狩骊",
	shouli_info: "①锁定技，游戏开始时，你令场上所有角色从你的下家起，依次使用牌堆中的一张不为赠物的坐骑牌。②你可以将场上的一张进攻坐骑牌当做【杀】（无任何次数限制），防御坐骑牌当做【闪】使用或打出。若此坐骑牌的拥有者不为你，则其非锁定技于本回合内失效。且当你或其于本回合内受到伤害时，此伤害+1且改为雷属性。",
	hengwu: "横骛",
	hengwu_info: "当你使用或打出有花色的牌时，若你的手牌区内没有与此牌花色相同的牌，则你可以摸X张牌（X为场上装备区内花色与此牌相同的牌数）。",
	hengwu_append: '<span style="font-family: yuanli">棘手，怀念，摧毁！</span>',
	"#shouli1": "赤骊骋疆，巡狩八荒！",
	"#shouli2": "长缨在手，百骥可降！",
	"#hengwu1": "横枪立马，独啸秋风！",
	"#hengwu2": "世皆彳亍，唯我纵横！",
	"#shen_machao:die": "离群之马，虽强亦亡……",
};

export const characterTitle = {
	shen_machao: "神威天将军",
};

export const rank = "a";

export const rarity = "legend";
