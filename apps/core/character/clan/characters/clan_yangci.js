import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_yangci: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clanqieyi", "clanjianzhi", "clanquhuo"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//族杨赐
	clanqieyi: {
		audio: 2,
		trigger: { player: ["phaseUseBegin", "useCardAfter"] },
		frequent: true,
		filter(event, player) {
			if (event.name == "useCard") {
				if (!player.hasSkill("clanqieyi_effect") || !lib.suits.includes(get.suit(event.card))) {
					return false;
				}
				const history = player.getHistory("useCard", evt => get.suit(evt.card) == get.suit(event.card));
				return history.indexOf(event) == 0;
			}
			return true;
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt2(event.skill),
						ai: () => true,
						frequentSkill: event.skill,
					})
					.forResult();
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				player.addTempSkill(event.name + "_effect");
				const cards = get.cards(2, true);
				await player.viewCards("切议", cards);
			} else {
				const card = get.cards(1, true)[0];
				await player.showCards([card]);
				if (get.color(card) == get.color(trigger.card) || get.type2(card) == get.type2(trigger.card)) {
					await player.gain(card, "gain2");
				} else {
					if (!player.countCards("he")) {
						return;
					}
					const result = await player.chooseCard(`切议：将一张牌置于牌堆顶`, "he", true).forResult();
					const card = result.cards[0];
					player.$throw(get.position(card) == "h" ? 1 : card, 1000);
					game.log(player, "将", get.position(card) == "h" ? "一张牌" : card, "置于牌堆顶");
					await player.lose(card, ui.cardPile, "insert");
					await game.delayx();
				}
			}
		},
		subSkill: {
			effect: {
				init(player, skill) {
					const suits = player
						.getHistory("useCard", evt => lib.suits.includes(get.suit(evt.card)))
						.map(evt => get.suit(evt.card))
						.unique()
						.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
					player.markAuto(skill, suits);
					if (suits.length) {
						player.addTip(skill, get.translation(skill) + suits.reduce((str, i) => str + get.translation(i), ""));
					}
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				mark: true,
				intro: {
					content: "已使用过的花色：$",
					onunmark(storage, player) {
						player.removeTip("clanqieyi_effect");
					},
				},
				silent: true,
				charlotte: true,
				trigger: { player: "useCard" },
				async content(event, trigger, player) {
					lib.skill.clanqieyi_effect.init?.(player, event.name);
				},
			},
		},
	},
	clanjianzhi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			const num = player.getHistory("useSkill", evt => evt.skill == "clanqieyi").length;
			return num > 0;
		},
		async content(event, trigger, player) {
			const list = Array.from({
				length: player.getHistory("useSkill", evt => evt.skill == "clanqieyi").length,
			}).map((_, i) => get.cnNumber(i + 1, true));
			const result = await player
				.chooseControl(list)
				.set("prompt", `###谏直###进行至多${get.cnNumber(list.length)}次判定，并执行后续效果`)
				.set("ai", () => get.event().list.length - 1)
				.set("list", list)
				.forResult();
			if (typeof result?.index !== "number") {
				return;
			}
			let num = result.index + 1,
				judge = [];
			while (num--) {
				const judgeEvent = player.judge();
				judgeEvent.judge2 = result => result.bool;
				judgeEvent.set("callback", async event => {
					event.getParent().orderingCards.remove(event.card);
				});
				const result = await judgeEvent.forResult();
				if (!result?.card) {
					break;
				} else {
					judge.push(result.card);
				}
			}
			const suits = player
				.getHistory("useCard")
				.map(evt => get.suit(evt.card))
				.unique();
			const cards = judge.filter(card => suits.includes(get.suit(card, false)));
			if (cards.length) {
				if (_status.connectMode) {
					game.broadcastAll(() => {
						_status.noclearcountdown = true;
					});
				}
				const given_map = new Map();
				let result;
				while (cards.length) {
					if (cards.length > 1) {
						result = await player
							.chooseButtonTarget({
								createDialog: ["谏直：请选择要分配的牌", cards],
								forced: true,
								selectButton: [1, Infinity],
								ai1(button) {
									if (ui.selected.buttons.length) {
										return 0;
									}
									return get.buttonValue(button);
								},
								ai2(target) {
									const { player, given_map: map } = get.event(),
										att = get.attitude(player, target),
										card = ui.selected.buttons?.[0]?.link;
									if (!card) {
										return 0;
									}
									if (get.value(card, player, "raw") < 0) {
										return Math.max(0.01, 100 - att);
									} else if (att > 0) {
										const cards = map.has(target) ? map.get(target) : [];
										return Math.max(0.1, att / Math.sqrt(1 + target.countCards("h") + cards.length));
									} else {
										return 0;
									}
								},
								given_map: given_map,
							})
							.forResult();
					} else if (cards.length === 1) {
						result = await player
							.chooseTarget(`选择一名角色获得${get.translation(cards)}`, true)
							.set("ai", target => {
								const { player, given_map: map, toGive: card } = get.event(),
									att = get.attitude(player, target);
								if (!card) {
									return 0;
								}
								if (get.value(card, player, "raw") < 0) {
									return Math.max(0.01, 100 - att);
								} else if (att > 0) {
									const cards = map.has(target) ? map.get(target) : [];
									return Math.max(0.1, att / Math.sqrt(1 + target.countCards("h") + cards.length));
								} else {
									return 0;
								}
							})
							.set("given_map", given_map)
							.set("toGive", cards[0])
							.forResult();
						result.links = cards.slice(0) ?? [];
					} else {
						break;
					}
					if (result.bool) {
						const {
							links: toGive,
							targets: [target],
						} = result;
						cards.removeArray(toGive);
						const given = (given_map.get(target) ?? []).concat(toGive);
						given_map.set(target, given);
						if (!cards.length) {
							break;
						}
					}
				}
				if (_status.connectMode) {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
				const gain_list = Array.from(given_map.entries());
				for (const info of gain_list) {
					player.line(info[0], "green");
					game.log(info[0], "获得了", info[1]);
				}
				await game
					.loseAsync({
						gain_list,
						giver: player,
						animate: "gain2",
					})
					.setContent("gaincardMultiple");
			}
			if (judge.some(card => !suits.includes(get.suit(card, false)))) {
				await player.damage("nosource", "thunder");
			}
		},
		ai: { combo: "clanqieyi" },
	},
};

export const translate = {
	clan_yangci: "族杨赐",
	clan_yangci_prefix: "族",
	clanqieyi: "切议",
	clanqieyi_info: "出牌阶段开始时，你可观看牌堆顶两张牌。若如此做，本回合你使用每个花色的第一张牌结算完成后，展示牌堆顶的一张牌，若这两张牌颜色或类别：相同，你获得展示牌；均不同，你将一张牌置于牌堆顶。",
	clanjianzhi: "谏直",
	clanjianzhi_info: `锁定技，结束阶段，你进行至多X次判定（X为你本回合${get.poptip("clanqieyi")}的发动次数）。你将与你本回合使用过的花色相同的判定牌分配给任意角色；若判定牌中有你本回合未使用过的花色，你受到1点无来源雷电伤害。`,
	"#clanqieyi1": "张角将成祸患，何不庙胜先分之弱之。",
	"#clanqieyi2": "昔授《尚书》于华光，今剖时弊于朝堂！",
	"#clanjianzhi1": "昔虹贯牛山，管仲谏桓公无近妃宫。",
	"#clanjianzhi2": "老臣三尺讲席未冷，岂容佞言惑君！",
	"#clan_yangci:die": "泰山颓，梁木坏，哲人萎……",
	"#clanquhuo_clan_yangci1": "为师为傅，所在授业解惑。",
	"#clanquhuo_clan_yangci2": "荧惑守心，宋景退殿，惟德可去蛇变。",
};

export const characterTitle = {
	clan_yangci: "固世笃忠贞",
};

export const rank = "am";

export const rarity = "epic";
