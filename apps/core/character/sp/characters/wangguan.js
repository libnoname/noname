import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangguan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olmiuyan", "olshilu"],
	},
};

export const skill = {
	//王瓘
	olmiuyan: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.hasCard(card => get.color(card) == "black", "hes");
		},
		viewAs: { name: "huogong" },
		filterCard: { color: "black" },
		position: "hes",
		check(card) {
			var player = _status.event.player,
				suits = lib.suit.slice(0);
			if (
				player.countCards("h") > 4 &&
				player.hasCard(function (card) {
					suits.remove(get.suit(card));
					return suits.length == 0;
				}, "h")
			) {
				return 8 - get.value(card);
			}
			return 4 - get.value(card);
		},
		promptfunc() {
			if (_status.event.player.storage.olmiuyan) {
				return "转换技。你可以将一张黑色牌当做【火攻】使用。若此牌未造成伤害，则你令此技能失效直到本轮结束。";
			}
			return "转换技。你可以将一张黑色牌当做【火攻】使用。若此牌造成了伤害，则你获得此阶段内所有被展示过的牌。";
		},
		async precontent(event, trigger, player) {
			player.changeZhuanhuanji("olmiuyan");
			var card = event.result.card;
			if (!card.storage) {
				card.storage = {};
			}
			if (player.storage.olmiuyan) {
				card.storage.olmiuyan_gain = true;
				player.addTempSkill("olmiuyan_gain");
			} else {
				card.storage.olmiuyan_remove = true;
				player.addTempSkill("olmiuyan_remove");
			}
		},
		init(player) {
			player.addSkill("olmiuyan_counter");
		},
		onremove(player) {
			player.removeSkill("olmiuyan_counter");
		},
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		ai: {
			order(item, player) {
				if (player.storage.olmiuyan) {
					return 1;
				}
				return 8;
			},
		},
		intro: {
			content(storage) {
				if (storage) {
					return "转换技。你可以将一张黑色牌当做【火攻】使用。然后若此牌未造成伤害，则你令此技能失效直到本轮结束。";
				}
				return "转换技。你可以将一张黑色牌当做【火攻】使用。然后若此牌造成了伤害，则你获得此阶段内所有被展示过的牌。";
			},
		},
		subSkill: {
			counter: {
				trigger: {
					global: ["showCardsEnd", "phaseZhunbeiBefore", "phaseJudgeBefore", "phaseDrawBefore", "phaseUseBefore", "phaseDiscardBefore", "phaseJieshuBefore"],
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.name == "showCards") {
						return get.itemtype(event.cards) == "cards";
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name === "showCards") {
						game.broadcastAll(cards => {
							cards.forEach(card => card.addGaintag("olmiuyan_tag"));
						}, trigger.cards);
					} else {
						game.players.forEach(current => current.removeGaintag("olmiuyan_tag"));
					}
				},
			},
			gain: {
				audio: "olmiuyan",
				trigger: { player: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return (
						event.card.storage &&
						event.card.storage.olmiuyan_gain &&
						player.hasHistory("sourceDamage", function (evt) {
							return evt.card == event.card;
						}) &&
						game.hasPlayer(function (current) {
							return current != player && current.hasCard(card => card.hasGaintag("olmiuyan_tag"));
						})
					);
				},
				logTarget(event, player) {
					return game.filterPlayer(function (current) {
						return current != player && current.hasCard(card => card.hasGaintag("olmiuyan_tag"));
					});
				},
				async content(event, trigger, player) {
					const cards = [];
					const players = game.filterPlayer(current => current !== player).sortBySeat();
					players.forEach(current => {
						const cardsx = current.getCards("h", card => {
							return card.hasGaintag("olmiuyan_tag");
						});
						if (cardsx.length) {
							cards.addArray(cardsx);
						}
					});
					player.gain({ cards, animate: "give" });
				},
			},
			remove: {
				audio: "olmiuyan",
				trigger: { player: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return (
						event.card.storage &&
						event.card.storage.olmiuyan_remove &&
						!player.hasHistory("sourceDamage", function (evt) {
							return evt.card == event.card;
						})
					);
				},
				async content(event, trigger, player) {
					player.tempBanSkill("olmiuyan", "roundStart");
				},
			},
		},
	},
	olshilu: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		filter(event, player) {
			return player.hp > 0;
		},
		async content(event, trigger, player) {
			await player.draw(Math.min(5, player.hp));
			const targets = game.filterPlayer(current => current != player && current.countCards("h") > 0 && player.inRange(current));
			if (targets.length > 0) {
				let result;
				if (targets.length == 1) {
					event._result = { bool: true, targets: targets };
					result = event._result;
				} else {
					result = await player
						.chooseTarget(true, "请选择一名攻击范围内的角色", "然后你选择该角色的一张手牌，令此牌视为【杀】", function (card, player, target) {
							return target != player && target.countCards("h") > 0 && player.inRange(target);
						})
						.set("ai", function (target) {
							return -get.attitude(_status.event.player, target);
						})
						.forResult();
				}
				if (result.bool) {
					const target = result.targets[0];
					event.target = target;
					player.line(target, "green");
					const result2 = await player.choosePlayerCard(target, true, "h").forResult();
					if (result2.bool) {
						target.addSkill("olshilu_viewas");
						target.showCards(result2.cards);
						target.addGaintag(result2.cards, "olshilu");
					}
				}
			} else {
				event.finish();
			}
		},
		ai: {
			maixie: true,
		},
		subSkill: {
			viewas: {
				mod: {
					cardname(card) {
						if (get.itemtype(card) == "card" && card.hasGaintag("olshilu")) {
							return "sha";
						}
					},
					cardnature(card) {
						if (get.itemtype(card) == "card" && card.hasGaintag("olshilu")) {
							return false;
						}
					},
				},
				charlotte: true,
			},
		},
	},
};

export const translate = {
	wangguan: "王瓘",
	olmiuyan: "谬焰",
	olmiuyan_tag: "invisible",
	olmiuyan_info: "转换技，你可以将一张黑色牌当做【火攻】使用。然后若此技能：处于阳状态且此牌造成了伤害，则你获得此阶段内所有被展示过的手牌；处于阴状态且未造成伤害，则你令此技能失效直到本轮结束。",
	olshilu: "失路",
	olshilu_info: "锁定技，当你受到伤害后，你摸X张牌（X为你的体力值且至多为5）。然后你展示攻击范围内一名角色的一张手牌并令此牌视为无属性【杀】。",
	"#olmiuyan1": "未时引火，必大败蜀军。",
	"#olmiuyan2": "我等诈降，必欺姜维于不意。",
	"#olshilu1": "吾计不成，吾命何归？",
	"#olshilu2": "烟尘四起，无处寻路。",
	"#wangguan:die": "我本魏将，将军救我！！",
};

export const dynamicTranslate = {
	olmiuyan(player) {
		const bool = player.storage.olmiuyan;
		let yang = "造成了伤害，则你获得此阶段内所有被展示过的牌",
			yin = "未造成伤害，则你令此技能失效直到本轮结束";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，你可以将一张黑色牌当做【火攻】使用，然后若此牌：",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	wangguan: "假降误撞",
};

export const characterIntro = {
	wangguan: "《三国演义》中虚构人物，历史上不曾记载。在114回出场，曾为邓艾手下参谋，献反间计与邓艾，被姜维识破，兵败自投江而死。",
};

export const rank = "bp";

export const rarity = "rare";
