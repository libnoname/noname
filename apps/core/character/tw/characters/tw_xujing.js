import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xujing: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twboming", "twejian"],
		dieAudios: ["sp_xujing"],
	},
};

export const skill = {
	//许靖
	twboming: {
		audio: "boming",
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return player.countCards("he");
		},
		filterCard: true,
		position: "he",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.give(cards, target);
		},
		check(card) {
			return 5 - get.value(card);
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					var card = ui.selected.cards[0];
					if (get.attitude(player, target) < 0 && player.hasSkill("twejian")) {
						var dam = get.damageEffect(target, player, target);
						if (dam > 0) {
							return dam;
						}
						var type = get.type2(card, target),
							ts = target.getCards("he", function (card) {
								return get.type(card) == type;
							});
						if (ts.length) {
							var val = get.value(ts, target);
							if (val > get.value(card)) {
								return -Math.max(1, val);
							}
							return 0;
						}
					}
					return get.value(card, target) / 1.5;
				},
			},
		},
		group: "twboming_draw",
		subSkill: {
			draw: {
				audio: "boming",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				locked: false,
				filter(event, player) {
					var num = 0;
					for (var target of game.filterPlayer(i => i != player)) {
						target.getHistory("gain", evt => (num += evt.cards.length));
						if (num > 1) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					player.draw(2);
				},
			},
		},
	},
	twejian: {
		audio: "ejian",
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.name === "gain") {
				const cards = event.getg(event.player);
				if (!cards.length) {
					return false;
				}
				const lostCards = event.getl(player).cards2;
				for (const card of lostCards) {
					if (cards.includes(card) && event.player.hasCards("he", current => current !== card && get.type2(current) === get.type2(card))) {
						return true;
					}
				}
				return false;
			}
			if (event.type !== "gain") {
				return false;
			}
			const cards = event.getl(player).cards2;
			if (!cards.length) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				const gainedCards = event.getg(current);
				for (const card of gainedCards) {
					if (cards.includes(card) && current.hasCards("he", currentCard => currentCard !== card && get.type2(currentCard) === get.type2(card))) {
						return true;
					}
				}
				return false;
			});
		},
		logTarget(event, player) {
			if (event.name === "gain") {
				return event.player;
			}
			const cards = event.getl(player).cards2;
			return game.filterPlayer(current => {
				if (current === player) {
					return false;
				}
				const gainedCards = event.getg(current);
				for (const card of gainedCards) {
					if (cards.includes(card) && current.hasCards("he", currentCard => currentCard !== card && get.type2(currentCard) === get.type2(card))) {
						return true;
					}
				}
				return false;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			let targets;
			if (trigger.name === "gain") {
				targets = [trigger.player];
			} else {
				const cards = trigger.getl(player).cards2;
				targets = game.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					const gainedCards = trigger.getg(current);
					for (const card of gainedCards) {
						if (cards.includes(card) && current.hasCards("he", currentCard => currentCard !== card && get.type2(currentCard) === get.type2(card))) {
							return true;
						}
					}
					return false;
				});
			}

			for (const target of targets) {
				const activate = await player
					.chooseBool({
						prompt: get.prompt("twejian", target),
						prompt2: "当其他角色得到你的牌后，若其有其他与此牌类型相同的牌，你可以令其选择一项：1.受到你造成的1点伤害；2.弃置这些牌",
						ai: () => get.attitude(player, target) < 0,
					})
					.forResult();
				if (!activate?.bool) {
					continue;
				}

				player.logSkill("twejian", target);
				const gainedCards = trigger.getg(target);
				const cardTypes = [];
				for (const card of gainedCards) {
					cardTypes.add(get.type(card, "trick", target));
				}
				const controlResult = await target
					.chooseControl({
						controls: ["选项一", "选项二"],
						prompt: "恶荐：请选择一项",
						choiceList: ["受到1点伤害", `弃置所有除${get.translation(gainedCards)}外的${get.translation(cardTypes)}牌`],
						ai: () => {
							const player = _status.event.player;
							const types = _status.event.cardTypes;
							const cards = player.getCards("he", card => types.includes(get.type2(card)));
							if (cards.length === 1) {
								return "选项二";
							}
							if (cards.length >= 2) {
								for (const card of cards) {
									if (get.tag(card, "save")) {
										return "选项一";
									}
								}
							}
							if (player.hp === 1) {
								return "选项二";
							}
							for (const card of cards) {
								if (get.value(card) >= 8) {
									return "选项一";
								}
							}
							if (cards.length > 2 && player.hp > 2) {
								return "选项一";
							}
							if (cards.length > 3) {
								return "选项一";
							}
							return "选项二";
						},
					})
					.set("cardTypes", cardTypes)
					.forResult();
				if (controlResult.control === "选项一") {
					await target.damage();
					continue;
				}
				const cards = target.getCards("he", card => cardTypes.includes(get.type2(card)) && !gainedCards.includes(card));
				await target.discard({ cards });
			}
		},
		ai: {
			expose: 0.3,
		},
	},
};

export const translate = {
	tw_xujing: "TW许靖",
	tw_xujing_prefix: "TW",
	twboming: "博名",
	twboming_info: "①出牌阶段限两次。你可以将一张牌交给一名其他角色。②结束阶段，若所有其他角色于此回合得到的牌数之和大于1，你摸两张牌。",
	twejian: "恶荐",
	twejian_info: "当其他角色得到你的牌后，若其有其他与此牌类型相同的牌，你可以令其选择一项：1.受到你造成的1点伤害；2.弃置这些牌。",
};

export const characterTitle = {
	tw_xujing: "同饥共寒",
};

export const rank = "bp";

export const rarity = "epic";
