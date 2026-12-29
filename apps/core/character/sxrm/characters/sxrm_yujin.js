import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_yujin: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sxrmsuwu", "sxrmrenwang"],
	},
};

export const skill = {
	//于禁
	sxrmsuwu: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "useCard",
		},
		filter(event, player) {
			if (event.name == "useCard") {
				if (
					[player, event.player].some(current => {
						return !current.hasConnectedCards();
					})
				) {
					return false;
				}
				const evts = event.player.getHistory("useCard", evt => get.is.damageCard(evt.card));
				return evts.indexOf(event) == 0;
			}
			return game.hasPlayer(current => current.countCards("h"));
		},
		async cost(event, trigger, player) {
			if (trigger.name == "useCard") {
				event.result = {
					bool: true,
					targets: [trigger.player],
				};
			} else {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "连接至多四名角色各一张手牌", [1, 4], (card, player, target) => {
						return target.countCards("h");
					})
					.set("ai", target => {
						const player = get.player();
						const att = get.sgnAttitude(player, target);
						if (!ui.selected.targets.length) {
							if (player == target && ((player.isDamaged() && player.hasValueTarget({ name: "tao" })) || player == _status.currentPhase)) {
								return 12;
							}
							if (att > 0 && target == _status.currentPhase?.getNext()) {
								return 10;
							}
							return -att / (1 + target.countConnectedCards());
						}
						return -att / (1 + target.countConnectedCards());
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.directHit.addArray(game.players);
				trigger.player
					.when("useCardAfter")
					.filter(evt => evt == trigger)
					.step(async (event, trigger, player) => {
						await player.draw(2);
					});
			} else {
				const targets = event.targets,
					connects = new Map();
				for (const current of targets.sortBySeat()) {
					const cards = current.getCards("h");
					if (!current.isIn() || !cards.length) {
						continue;
					}
					const result =
						cards.length == 1
							? { bool: true, links: cards }
							: await player
									.choosePlayerCard(current, "h", true)
									.set("ai", button => {
										const { player, target } = get.event();
										const { link } = button;
										const att = get.attitude(player, target);
										let val = get.value(link, target);
										if (att > 0) {
											if (player == target && player == _status.currentPhase) {
												const num = target.countConnectedCards();
												if (num > 0) {
													if (get.is.connectedCard(link)) {
														val += 3;
													}
													return val;
												} else if (!get.is.connectedCard(link) && !get.tag(link, "damage")) {
													return 6.5 - val;
												}
												return 6 - val;
											}
											if (get.is.connectedCard(link)) {
												val += 3;
											}
											return val;
										}
										if (!get.is.connectedCard(link)) {
											val += 3;
										}
										return val;
									})
									.forResult();
					if (result?.links?.length) {
						connects.set(current, result.links);
					}
				}
				for (const [current, cards] of connects) {
					await current.connectCards(cards);
				}
			}
		},
	},
	sxrmrenwang: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.hasConnectedCards();
		},
		filterCard(card) {
			return get.is.connectedCard(card);
		},
		position: "h",
		viewAs: { name: "tao" },
		prompt: "将一张连接牌当桃使用",
		check(card) {
			return 15 - get.value(card);
		},
		ai: {
			combo: "sxrmsuwu",
			save: true,
			order(item, player) {
				const num = game.filterPlayer(current => player != current).reduce((sum, current) => sum + current.countConnectedCards() * -get.sgnAttitude(player, current), 0);
				if (num > 0) {
					return 10;
				}
				return get.order({ name: "tao" }) + 0.1;
			},
		},
	},
};

export const translate = {
	sxrm_yujin: "慢于禁",
	sxrm_yujin_prefix: "慢",
	sxrmsuwu: "肃伍",
	sxrmsuwu_info: `准备阶段，你可以${get.poptip("sxrm_connect")}至多四名角色各一张手牌；若你有${get.poptip("sxrm_connect")}牌，有${get.poptip("sxrm_connect")}牌的角色每回合使用的首张伤害牌不可被响应且结算后其摸两张牌。`,
	sxrmrenwang: "仁王",
	sxrmrenwang_info: `每回合限一次，你可以将一张${get.poptip("sxrm_connect")}牌当作【桃】使用。`,
};

export const characterTitle = {
	sxrm_yujin: "立地成佛",
};

export const rank = "bm";

export const rarity = "rare";
