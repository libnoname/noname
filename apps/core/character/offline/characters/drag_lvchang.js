import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_lvchang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dragjuwu", "dragshouxiang"],
	},
};

export const skill = {
	//吕常×SP淳于琼√
	dragjuwu: {
		trigger: { target: "shaBefore" },
		filter(event, player) {
			return !game.hasNature(event.card) && game.countPlayer(target => event.player.inRange(target)) >= 3;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (card.name === "sha" && !game.hasNature(card) && game.countPlayer(targetx => player.inRange(targetx)) >= 3) {
						return "zerotarget";
					}
				},
			},
		},
	},
	dragshouxiang: {
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			if (!game.hasPlayer(target => target.inRange(player))) {
				return false;
			}
			return !event.numFixed;
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = Math.min(
				3,
				game.countPlayer(target => target.inRange(player))
			);
			trigger.num += num;
			const result = await player
				.chooseTarget(`守襄：选择至多${num}名角色`, true, [1, num])
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target);
				})
				.forResult();
			if (result.bool) {
				player.line(result.targets, "green");
				for (const target of result.targets.sortBySeat(_status.currentPhase)) {
					player
						.when({
							player: "phaseDrawEnd",
						})
						.filter(evt => evt === trigger)
						.step(async (event, trigger, player) => {
							const bool1 = player.countCards("h") && player !== target;
							const bool2 = player.countCards("hes", card => {
								if (get.name(card, player) !== "sha") {
									return false;
								}
								const tao = get.autoViewAs({ name: "tao" }, [card]);
								if (!lib.filter.cardEnabled(tao, player, "forceEnable")) {
									return false;
								}
								return lib.filter.targetEnabled2(tao, player, target);
							});
							let result = bool1 ? (bool2 ? 2 : 0) : bool2 ? 1 : -1;
							if (result === -1) {
								return;
							}
							if (result === 2) {
								const result2 = await player
									.chooseControl()
									.set("choiceList", [`交给${get.translation(target)}一张牌`, `将一张【杀】当作【桃】对${get.translation(target)}使用`])
									.set("eff", get.effect(target, { name: "tao" }, player, player))
									.set("ai", () => {
										if (get.event().eff > 0) {
											return 1;
										}
										return 0;
									})
									.forResult();
								result = result2.index;
							}
							if (result === 1) {
								const result2 = await player
									.chooseCard({
										prompt: `将一张【杀】当作【桃】对${get.translation(target)}使用`,
										position: "hes",
										filterCard(card) {
											if (get.name(card, get.player()) !== "sha") {
												return false;
											}
											const tao = get.autoViewAs({ name: "tao" }, [card]);
											const target = get.event().target;
											if (!lib.filter.cardEnabled(tao, player, "forceEnable")) {
												return false;
											}
											return lib.filter.targetEnabled2(tao, player, target);
										},
										forced: true,
										ai(card) {
											return 7 - get.value(card);
										},
										target: target,
									})
									.forResult();
								if (result2.bool) {
									await player.useCard(get.autoViewAs({ name: "tao" }, result2.cards), result2.cards, [target]);
								}
							} else {
								await player.chooseToGive("h", true, target);
							}
						});
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "phaseDiscardBegin" },
				filter(event, player) {
					return game.hasPlayer(target => target.inRange(player));
				},
				forced: true,
				async content(event, trigger, player) {
					const num = Math.min(
						5,
						game.countPlayer(target => target.inRange(player))
					);
					if (num) {
						if (_status.connectMode) {
							game.broadcastAll(() => (_status.noclearcountdown = true));
						}
						const list = [];
						while (num - list.length > 0 && player.hasCard(card => !list.some(list => list[1] === card), "h") && game.hasPlayer(target => target !== player && !list.some(list => list[0] === target))) {
							const { bool, targets, cards } = await player
								.chooseCardTarget({
									prompt: "守襄：你可以交给任意名角色各一张手牌",
									prompt2: `（还可分配${num - list.length}张）`,
									position: "h",
									animate: false,
									filterCard(card, player) {
										return !get.event().list.some(list => list[1] === card);
									},
									filterTarget(card, player, target) {
										return target !== player && !get.event().list.some(list => list[0] === target);
									},
									ai1(card) {
										if (card.name === "shan") {
											return 1;
										}
										return Math.random();
									},
									ai2(target) {
										return get.attitude(get.event().player, target);
									},
								})
								.set("list", list)
								.forResult();
							if (bool) {
								list.push([targets[0], cards[0]]);
								player.addGaintag(cards, "olsujian_given");
							} else {
								break;
							}
						}
						if (_status.connectMode) {
							game.broadcastAll(() => {
								delete _status.noclearcountdown;
								game.stopCountChoose();
							});
						}
						if (list.length) {
							await game
								.loseAsync({
									gain_list: list,
									player: player,
									cards: list.slice().flatMap(list => list[1]),
									giver: player,
									animate: "giveAuto",
								})
								.setContent("gaincardMultiple");
						}
					}
				},
			},
		},
	},
};

export const translate = {
	drag_lvchang: "吕常",
	dragjuwu: "拒武",
	dragjuwu_info: "锁定技，攻击范围内至少包含三名角色的角色使用的无属性【杀】对你无效。",
	dragshouxiang: "守襄",
	dragshouxiang_info: "摸牌阶段，你可以额外摸X张牌并选择至多X名角色。此阶段结束时，你依次交给这些角色一张手牌或将一张【杀】当【桃】对其使用。（X为攻击范围内包含你的角色且至多为3）",
};

export const characterTitle = {
	drag_lvchang: "险守襄阳",
};

export const rank = "bm";

export const rarity = "rare";
