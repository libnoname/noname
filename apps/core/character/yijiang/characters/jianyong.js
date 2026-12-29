import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jianyong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["qiaoshui", "jyzongshi"],
	},
};

export const skill = {
	jyzongshi: {
		audio: 2,
		audioname: ["re_jianyong"],
		trigger: {
			global: ["chooseToCompareAfter", "compareMultipleAfter"],
		},
		getCards(event, player) {
			if (event.compareMultiple) {
				return [];
			}
			if (event.compareMeanwhile) {
				const index = [...event.targets, event.player].indexOf(player),
					winner = event.winner || event.result.winner;
				if (index < 0) {
					return [];
				}
				return event.cards
					.filter((card, i) => {
						return (i == index) != (winner == player);
					})
					.filterInD("od");
			}
			if (player != event.player && player != event.target) {
				return [];
			}
			const winner = event.winner || event.result.winner;
			const bool = (winner == player) == (player == event.player);
			return [event[bool ? "card2" : "card1"]].filterInD("od");
		},
		prompt2(event, player) {
			const cards = get.info("jyzongshi").getCards(event, player);
			return `获得${get.translation(cards)}`;
		},
		filter(event, player) {
			if (event.preserve) {
				return false;
			}
			const cards = get.info("jyzongshi").getCards(event, player);
			return cards.length;
		},
		check(event, player) {
			const cards = get.info("jyzongshi").getCards(event, player);
			return cards.every(card => card.name != "du");
		},
		async content(event, trigger, player) {
			const cards = get.info(event.name).getCards(trigger, player);
			await player.gain(cards, "gain2", "log");
		},
	},
	reqiaoshui: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				player.addTempSkill("reqiaoshui_target", "phaseUseEnd");
			} else {
				player.addTempSkill("qiaoshui4");
				event.getParent(3).skipped = true;
			}
		},
		subSkill: {
			target: {
				audio: "reqiaoshui",
				inherit: "qiaoshui3",
				sourceSkill: "reqiaoshui",
			},
		},
		ai: {
			order(item, player) {
				if (
					player.countCards("h", function (card) {
						return player.hasValueTarget(card);
					})
				) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					if (
						player.countCards("h", function (card) {
							return player.hasValueTarget(card);
						})
					) {
						if (player.hasSkill("reqiaoshui_target")) {
							return 0;
						}
						var nd = !player.needsToDiscard();
						if (
							player.hasCard(function (card) {
								if (get.position(card) != "h") {
									return false;
								}
								var val = get.value(card);
								if (nd && val < 0) {
									return true;
								}
								if (val <= 5) {
									return get.number(card) >= 12;
								}
								if (val <= 6) {
									return get.number(card) >= 13;
								}
								return false;
							})
						) {
							return -1;
						}
						return 0;
					}
					return -1;
				},
			},
		},
	},
	qiaoshui: {
		audio: 2,
		audioname2: {
			re_jianyong: "reqiaoshui",
			xin_jianyong: "xinqiaoshui",
		},
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("qiaoshui"),
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target) / target.countCards("h");
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.chooseToCompare(target).forResult();
			player.addTempSkill(result.bool ? "qiaoshui3" : "qiaoshui2");
		},
		ai: {
			expose: 0.1,
		},
	},
	qiaoshui2: {
		charlotte: true,
		mod: {
			cardEnabled(card) {
				if (get.type(card, "trick") == "trick") {
					return false;
				}
			},
		},
	},
	qiaoshui3: {
		audio: "qiaoshui",
		trigger: {
			player: "useCard2",
		},
		silent: true,
		charlotte: true,
		sourceSkill: "qiaoshui",
		filter(event, player) {
			const type = get.type(event.card);
			return type == "basic" || type == "trick";
		},
		async content(event, trigger, player) {
			player.removeSkill(event.name);

			// 00，01，10，11分别表示是否可以增加目标和是否可以减少目标
			// 0b00: Neither，0b01: Add，0b10: Remove，0b11: Both
			let flags = 0;

			// 是否能增加目标
			const info = get.info(trigger.card);
			if (trigger.targets && !info.multitarget) {
				const players = game.filterPlayer();
				for (const target of players) {
					if (lib.filter.targetEnabled2(trigger.card, player, target) && !trigger.targets.includes(target)) {
						flags |= 0b01;
						break;
					}
				}
			}

			// 是否能减少目标
			if (!info.multitarget && trigger.targets && trigger.targets.length > 1) {
				flags |= 0b10;
			}

			if (flags === 0) {
				return;
			}

			// 增加目标的流程
			const addTarget = async forced => {
				const result = await player
					.chooseTarget({
						prompt: forced ? `巧说：为${get.translation(trigger.card)}额外指定一名目标` : `巧说：是否为${get.translation(trigger.card)}额外指定一名目标？`,
						filterTarget(card, player, target) {
							const currentEvent = get.event();
							if (currentEvent.targets.includes(target)) {
								return false;
							}
							return lib.filter.targetEnabled2(currentEvent.card, currentEvent.player, target);
						},
						forced,
						ai(target) {
							const trigger = _status.event.getTrigger();
							const player = _status.event.player;
							return get.effect(target, trigger.card, player, player);
						},
					})
					.set("targets", trigger.targets)
					.set("card", trigger.card)
					.forResult();

				if (!result.bool || !result.targets?.length) {
					return;
				}

				if (!event.isMine()) {
					await game.delayx();
				}
				const target = result.targets[0];
				player.logSkill("qiaoshui3", target);
				trigger.targets.add(target);
			};

			// 减少目标的流程
			const removeTarget = async forced => {
				const result = await player
					.chooseTarget({
						prompt: forced ? `巧说：减少一名${get.translation(trigger.card)}的目标` : `巧说：是否减少一名${get.translation(trigger.card)}的目标？`,
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
						forced,
						ai(target) {
							const trigger = get.event().getTrigger();
							return -get.effect(target, trigger.card, trigger.player, get.player());
						},
					})
					.set("targets", trigger.targets)
					.forResult();

				if (!result.bool || !result.targets?.length) {
					return;
				}

				const target = result.targets[0];
				if (event.isMine()) {
					player.logSkill("qiaoshui3", target);
				}
				trigger.targets.remove(target);
				await game.delay();
				if (!event.isMine()) {
					player.logSkill("qiaoshui3", target);
				}
			};

			const items = [addTarget, removeTarget];

			switch (flags) {
				case 0b01:
				case 0b10:
					await items[flags - 1](false);
					break;
				case 0b11: {
					const result = await player
						.chooseControlList({
							prompt: get.prompt("qiaoshui3"),
							list: [`为${get.translation(trigger.card)}增加一个目标`, `为${get.translation(trigger.card)}减少一个目标`],
							ai() {
								return get.event().add ? 0 : 1;
							},
						})
						.set("add", get.effect(player, trigger.card, trigger.player, player) >= 0)
						.forResult();

					if (result.control === "cancel2") {
						return;
					}

					await items[result.index](true);
				}
			}
		},
	},
	qiaoshui4: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card, "trick", player) == "trick") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.type(card, "trick", player) == "trick") {
					return false;
				}
			},
		},
	},
	jyzongshi_old: {
		audio: 2,
		trigger: { target: "useCardToBegin" },
		filter(event, player) {
			if (event.targets && event.targets.length > 1) {
				return false;
			}
			return event.card && get.type(event.card) == "trick" && event.player != player;
		},
		frequent: true,
		async content(event, trigger, player) {
			player.draw();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.type(card) == "trick" && player !== target) {
						return [1, 1];
					}
				},
			},
		},
	},
};

export const translate = {
	jianyong: "简雍",
	jyzongshi: "纵适",
	jyzongshi_info: "当你拼点赢时，你可以获得对方此次拼点的牌；当你拼点没赢时，你可以收回你此次拼点的牌。",
	qiaoshui: "巧说",
	qiaoshui3: "巧说",
	qiaoshui_info: "出牌阶段开始时，你可与一名其他角色拼点。若你赢，你本回合使用下一张基本牌或普通锦囊牌时，可以为此牌增加或减少一个目标；若你没赢，你不能使用锦囊牌直到回合结束。",
	reqiaoshui: "巧说",
	reqiaoshui_info: "出牌阶段，你可与一名其他角色拼点。若你赢，你本回合使用下一张基本牌或普通锦囊牌时，可以为此牌增加或减少一个目标；若你没赢，你结束出牌阶段且本回合内锦囊牌不计入手牌上限。",
	"#qiaoshui1": "合则两利，斗则两伤。",
	"#qiaoshui2": "君且安坐，听我一言。",
	"#jyzongshi1": "买卖不成，情义还在。",
	"#jyzongshi2": "此等小事，何须挂耳？",
	"#jianyong:die": "两国交战……不斩……",
	"#reqiaoshui1": "慧心妙舌，难题可解。",
	"#reqiaoshui2": "巧言善辩，应对自如。",
};

export const characterTitle = {
	jianyong: "优游风议",
};

export const characterIntro = {
	jianyong: "简雍为刘备同乡，年少时与刘备相识。黄巾之乱时，刘备加入对抗黄巾军的战争，简雍便跟随他奔走。常作为谈客，往来使命，刘备围成都时简雍作为刘备使臣成功劝说刘璋投降。简雍擅于辩论、议事。性情简单直接、不拘小节。",
};

export const rank = "c";

export const rarity = "junk";
