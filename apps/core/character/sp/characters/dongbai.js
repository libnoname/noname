import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongbai: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["lianzhu", "xiahui"],
	},
};

export const skill = {
	lianzhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		check(card) {
			var num = get.value(card);
			if (get.color(card) == "black") {
				if (num >= 6) {
					return 0;
				}
				return 20 - num;
			} else {
				if (_status.event.player.needsToDiscard()) {
					return 7 - num;
				}
			}
			return 0;
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.give(cards, target, true);
			if (get.color(cards[0], player) == "red") {
				return;
			}
			const result = await target
				.chooseToDiscard("he", 2, "弃置两张牌，或令" + get.translation(player) + "摸两张牌")
				.set("goon", get.attitude(target, player) < 0)
				.set("ai", function (card) {
					if (!_status.event.goon) {
						return -get.value(card);
					}
					return 6 - get.value(card);
				})
				.forResult();
			if (!result.bool) {
				await player.draw(2);
			}
		},
		ai: {
			order: 8,
			expose: 0.2,
			result: {
				target(player, target) {
					if (ui.selected.cards.length && get.color(ui.selected.cards[0]) == "red") {
						if (target.countCards("h") < player.countCards("h")) {
							return 1;
						}
						return 0.5;
					}
					return -1;
				},
			},
		},
	},
	xiahui: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.color(card) == "black") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.color(card) == "black") {
					return false;
				}
			},
		},
		trigger: {
			global: "gainAfter",
			player: "loseAsyncAfter",
		},
		forced: true,
		popup: false,
		filter(event, player) {
			if (event.name == "loseAsync") {
				if (event.type != "gain") {
					return false;
				}
				return game.hasPlayer(function (current) {
					if (current == player) {
						return false;
					}
					var hs = current.getCards("h"),
						cards = event.getl(player).cards2;
					var cardsx = event.getg(current);
					for (var i of cardsx) {
						if (hs.includes(i) && cards.includes(i) && get.color(i, player) == "black") {
							return true;
						}
					}
					return false;
				});
			}
			if (event.player != player) {
				var hs = event.player.getCards("h");
				var evt = event.getl(player);
				return (
					evt &&
					evt.cards2 &&
					evt.cards2.filter(function (card) {
						return hs.includes(card) && get.color(card, player) == "black";
					}).length > 0
				);
			}
			return false;
		},
		async content(event, trigger, player) {
			const cards = trigger.getl(player).cards2;
			game.countPlayer(current => {
				if (current === player) {
					return;
				}
				const hs = current.getCards("h");
				const cardsx = trigger.getg(current).filter(card => {
					return hs.includes(card) && cards.includes(card) && get.color(card, player) === "black";
				});
				if (cardsx.length > 0) {
					current.addSkill("xiahui2");
					current.addGaintag(cardsx, "xiahui");
				}
			});
		},
	},
	xiahui2: {
		mark: true,
		intro: {
			content: "不能使用、打出或弃置得到的黑色牌",
		},
		mod: {
			cardDiscardable(card, player) {
				if (card.hasGaintag("xiahui")) {
					return false;
				}
			},
			cardEnabled2(card, player) {
				if (get.itemtype(card) == "card" && card.hasGaintag("xiahui")) {
					return false;
				}
			},
		},
		trigger: { player: "changeHp" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "xiahui",
		filter(event) {
			return event.changedHp < 0;
		},
		async content(event, trigger, player) {
			player.removeSkill("xiahui2");
		},
		onremove(player) {
			player.removeGaintag("xiahui");
		},
	},
};

export const translate = {
	dongbai: "OL董白",
	dongbai_prefix: "OL",
	xiahui: "黠慧",
	xiahui2: "黠慧",
	xiahui_info: "锁定技，你的黑色牌不计入手牌上限；其他角色获得你的黑色牌时，其不能使用、打出、弃置这些牌直到其体力值扣减为止。",
	lianzhu: "连诛",
	lianzhu_info: "出牌阶段限一次，你可以展示并交给一名其他角色一张牌，若此牌为黑色，其选择一项：1.你摸两张牌；2.弃置两张牌。",
	"#lianzhu1": "若有不臣之心，定当株连九族。",
	"#lianzhu2": "你们都是一条绳上的蚂蚱~",
	"#dongbai:die": "放肆，我要让爷爷赐你们死罪！",
};

export const characterTitle = {
	dongbai: "魔姬",
};

export const characterIntro = {
	dongbai: "东汉末年县君，陇西临洮（今甘肃省岷县）人，董卓之孙女。董卓当权时，遍封其宗族，其中孙女董白尚未及笄，被封为渭阳君。",
};

export const rank = "bm";

export const rarity = "rare";
