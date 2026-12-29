import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["psshouli", "pshengwu"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//官盗S特015神马超
	psshouli: {
		audio: "shouli",
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (player !== _status.currentPhase && (name === "sha" || name === "shan")) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || event.psshouli || event.type === "wuxie") {
				return false;
			}
			if (
				game.hasPlayer(current => current.getEquips(4).length > 0) &&
				event.filterCard(
					get.autoViewAs(
						{
							name: "sha",
							storage: { psshouli: true },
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
				game.hasPlayer(current => current.getEquips(3).length > 0) &&
				event.filterCard(
					get.autoViewAs(
						{
							name: "shan",
							storage: { psshouli: true },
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
		locked: true,
		filterTarget(card, player, target) {
			const event = get.event();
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
								storage: { psshouli: true },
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
						storage: { psshouli: true },
					},
					[card]
				);
				if (!evt.filterCard(sha, player, event)) {
					return false;
				}
				if (!evt.filterTarget) {
					return true;
				}
				return game.hasPlayer(current => evt.filterTarget(sha, player, current));
			});
		},
		prompt: "将场上的一张坐骑牌当做【杀】或【闪】使用或打出",
		async content(event, trigger, player) {
			const { target } = event;
			const evt = event.getParent(2);
			if (evt == null) {
				throw new ReferenceError(`【${get.translation(event.name)}】无法找到使用牌的事件`);
			}
			evt.set("psshouli", true);
			const list = [];
			const equip3 = target.getCards("e", card => get.is.defendingMount(card, false));
			const equip4 = target.getCards("e", card => get.is.attackingMount(card, false));
			const backupx = _status.event;
			_status.event = evt;
			try {
				if (
					equip3.length &&
					equip3.some(card => {
						const shan = get.autoViewAs(
							{
								name: "shan",
								storage: { psshouli: true },
							},
							[card]
						);
						return evt.filterCard(shan, player, event);
					})
				) {
					list.push("shan");
				}
				if (
					equip4.length &&
					equip4.some(card => {
						const sha = get.autoViewAs(
							{
								name: "sha",
								storage: { psshouli: true },
							},
							[card]
						);
						if (evt.filterCard(sha, player, evt) && (!evt.filterTarget || game.hasPlayer(current => evt.filterTarget(sha, player, current)))) {
							return true;
						}
						return false;
					})
				) {
					list.push("sha");
				}
			} catch (e) {
				game.print(e);
			}
			_status.event = backupx;
			let result;
			let cardName;
			if (list.length === 1) {
				cardName = list[0];
				const cards = cardName === "shan" ? equip3 : equip4;
				if (cards.length === 1) {
					result = {
						bool: true,
						links: [cards[0]],
					};
				} else {
					result = await player
						.choosePlayerCard({
							target,
							filterButton(button) {
								return _status.event.cards.includes(button.link);
							},
							position: "e",
							forced: true,
						})
						.set("cards", cards)
						.forResult();
				}
			} else {
				result = await player
					.choosePlayerCard({
						target,
						filterButton(button) {
							return get.is.attackingMount(button.link) || get.is.defendingMount(button.link);
						},
						position: "e",
						forced: true,
					})
					.forResult();
			}
			if (result.bool && result.links && result.links.length) {
				const name = cardName || (get.is.attackingMount(result.links[0]) ? "sha" : "shan");
				if (evt.name === "chooseToUse") {
					game.broadcastAll(
						(result, name) => {
							lib.skill.psshouli_backup.viewAs = {
								name,
								cards: [result],
								storage: { psshouli: true },
							};
							lib.skill.psshouli_backup.prompt = `选择${get.translation(name)}（${get.translation(result)}）的目标`;
						},
						result.links[0],
						name
					);
					evt.set("_backupevent", "psshouli_backup");
					evt.backup("psshouli_backup");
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
							name,
							cards: [result.links[0]],
							storage: { psshouli: true },
						},
						result.links
					);
					evt.result.cards = [result.links[0]];
					target.$give(result.links[0], player, false);
					if (player !== target) {
						target.addTempSkill("fengyin");
					}
					target.addTempSkill("psshouli_thunder");
					player.addTempSkill("psshouli_thunder");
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
				return game.hasPlayer(current => current.hasCard(card => func(card, false), "e"));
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
		group: "psshouli_init",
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
				audio: "psshouli",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				logTarget: () => game.filterPlayer(),
				equips: [
					["heart", 5, "chitu"],
					["diamond", 13, "zixin"],
					["spade", 5, "jueying"],
					["diamond", 13, "hualiu"],
					["club", 5, "dilu"],
					["spade", 13, "dawan"],
					["heart", 13, "zhuahuang"],
					["heart", 3, "jingfanma"],
				],
				async content(event, trigger, player) {
					const targets = game.filterPlayer().sortBySeat(_status.firstAct2 || game.zhong || game.zhu || _status.firstAct || player);
					await game.delayx();
					for (const target of targets) {
						player.line(target, "green");
						const result = await target
							.chooseToUse({
								prompt: "狩骊：使用一张坐骑牌并摸一张牌，或使用一张坐骑牌指示物",
								filterCard(card, player, event) {
									if (get.subtype(card) !== "equip3" && get.subtype(card) !== "equip4" && get.subtype(card) !== "equip6") {
										return false;
									}
									return lib.filter.filterCard(card, player, event);
								},
							})
							.set("ai", () => 1)
							.forResult();
						if (result.bool) {
							await target.draw();
							continue;
						}
						const cardInfo = lib.skill.psshouli_init.equips.randomRemove();
						if (!cardInfo) {
							return;
						}
						const card = game.createCard({
							suit: cardInfo[0],
							number: cardInfo[1],
							name: cardInfo[2],
						});
						if (!_status.psshouli_equips) {
							_status.psshouli_equips = [];
						}
						_status.psshouli_equips.push(card.cardid);
						if (card) {
							const next = target.chooseUseTarget({
								card,
								forced: true,
								nopopup: true,
								animate: false,
							});
							player.addSkill("psshouli_remove");
							await next;
						}
					}
				},
			},
			remove: {
				trigger: { global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"] },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				forceDie: true,
				filter(event, player) {
					if (!_status.psshouli_equips || !_status.psshouli_equips.length) {
						return false;
					}
					const cards = event.getd();
					return cards.filter(i => _status.psshouli_equips.includes(i.cardid)).length;
				},
				async content(event, trigger, player) {
					const cards = trigger.getd();
					const remove = [];
					for (const card of cards) {
						if (_status.psshouli_equips.includes(card.cardid)) {
							_status.psshouli_equips.remove(card.cardid);
							remove.push(card);
						}
					}
					if (remove.length) {
						game.cardsGotoSpecial(remove);
						lib.skill.psshouli_init.equips.addArray(remove.map(i => [i.suit, i.number, i.name]));
						game.log("坐骑指示物", remove, "被移出了游戏");
					}
				},
			},
			backup: {
				async precontent(event, trigger, player) {
					event.result._apply_args = { throw: false, addSkillCount: false };
					const cards = event.result.card.cards;
					event.result.cards = cards;
					const owner = get.owner(cards[0]);
					owner.$throw(cards[0]);
					player.popup(event.result.card.name, "metal");
					const next = game.delayx();
					event.getParent().addCount = false;
					await next;
					if (player !== owner) {
						owner.addTempSkill("fengyin");
					}
					owner.addTempSkill("psshouli_thunder");
					player.addTempSkill("psshouli_thunder");
				},
				filterCard: () => false,
				prompt: "请选择【杀】的目标",
				selectCard: -1,
				log: false,
			},
		},
	},
	pshengwu: {
		audio: "hengwu",
		mod: {
			aiOrder: (player, card, num) => {
				if (num > 0 && get.tag(card, "draw") && ui.cardPile.childNodes.length + ui.discardPile.childNodes.length < 20) {
					return 0;
				}
			},
			aiValue: (player, card, num) => {
				if (num > 0 && card.name === "zhuge") {
					return 20;
				}
			},
			aiUseful: (player, card, num) => {
				if (num > 0 && card.name === "zhuge") {
					return 10;
				}
			},
		},
		trigger: { player: ["useCard", "respond"] },
		direct: true,
		locked: false,
		filter(event, player) {
			return game.hasPlayer(i => i.hasCards("ej", cardx => get.type(cardx) === "equip" && get.suit(event.card) === get.suit(cardx)));
		},
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card);
			const extra = game
				.filterPlayer()
				.map(i => i.countCards("ej", cardx => get.type(cardx) === "equip" && get.suit(trigger.card) === get.suit(cardx)))
				.reduce((p, c) => p + c);
			const prompt2 = `弃置任意张${get.translation(suit)}手牌，然后摸X张牌（X为你弃置的牌数+${extra}）`;
			const result = await player
				.chooseToDiscard({
					prompt: get.prompt("pshengwu"),
					prompt2,
					filterCard: card => get.suit(card) === _status.event.suit,
					selectCard: [1, player.countCards("h", { suit })],
					position: "h",
					allowChooseAll: true,
				})
				.set("suit", suit)
				.set("ai", card => {
					if (_status.event.tie) {
						return 0;
					}
					const current = _status.event.player;
					if (_status.event.goon) {
						return 12 - get.value(card);
					}
					if (current === _status.currentPhase) {
						if (["shan", "caochuan", "tao", "wuxie"].includes(card.name)) {
							return 8 - get.value(card);
						}
						return 6 - get.value(card);
					}
					return 5.5 - get.value(card);
				})
				.set("goon", player.countCards("h", { suit }) === 1)
				.set("tie", extra > ui.cardPile.childNodes.length + ui.discardPile.childNodes.length)
				.set("logSkill", "pshengwu")
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			const currentExtra = game
				.filterPlayer()
				.map(i => i.countCards("ej", cardx => get.type(cardx) === "equip" && get.suit(trigger.card) === get.suit(cardx)))
				.reduce((p, c) => p + c);
			await player.draw(result.cards.length + currentExtra);
		},
		ai: {
			threaten: 100,
			reverseEquip: true,
			effect: {
				player_use(card, player, target) {
					if (typeof card !== "object") {
						return;
					}
					const suit = get.suit(card);
					if (!lib.suit.includes(suit) || player.hasCard(i => get.suit(i, player) === suit, "h")) {
						return;
					}
					return [1, game.countPlayer(current => current.countCards("e", card => get.suit(card, current) === suit))];
				},
				target(card, player, target) {
					if (
						card.name === "sha" &&
						!player.hasSkillTag(
							"directHit_ai",
							true,
							{
								target,
								card,
							},
							true
						) &&
						game.hasPlayer(current => current.hasCard(cardx => get.subtype(cardx) === "equip3", "e"))
					) {
						return [0, -0.5];
					}
				},
			},
		},
	},
};

export const translate = {
	//S特
	ps_shen_machao: "S特神马超",
	ps_shen_machao_prefix: "S特神",
	psshouli: "狩骊",
	psshouli_info: "锁定技。①游戏开始时，所有角色依次选择一项：1.使用一张坐骑牌，然后摸一张牌；2.随机从游戏外的八张坐骑牌指示物中使用一张。②你可以将场上一张进攻坐骑当【杀】，防御坐骑当【闪】使用或打出，若此坐骑牌的拥有者不为你，则其非锁定技于本回合内失效。且当你或其于本回合内受到伤害时，此伤害+1且改为雷属性。",
	pshengwu: "横骛",
	pshengwu_info: "当你使用或打出牌时，若场上有该花色的装备牌，你可以弃置任意张该花色的手牌，然后摸X张牌（X为你弃置的牌数与场上与此牌花色相同的装备牌数之和）。",
};

export const characterTitle = {
	ps_shen_machao: "迅骛惊雷",
};

export const characterIntro = {
	ps_shen_machao: "字孟起，扶风茂陵人。面如冠玉，目如流星，虎体猿臂，彪腹狼腰，声雄力猛。因衣着讲究，举止非凡，故人称“锦马超”。麾铁骑，捻金枪。",
};

export const rank = "s";

export const rarity = "legend";
