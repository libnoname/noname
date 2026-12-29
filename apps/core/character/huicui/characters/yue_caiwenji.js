import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_caiwenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcshuangjia", "dcbeifen"],
	},
};

export const skill = {
	//乐蔡文姬
	dcshuangjia: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			player.addGaintag(cards, "dcshuangjia_tag");
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("dcshuangjia_tag")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("dcshuangjia_tag")) {
					return false;
				}
			},
			globalTo(from, to, distance) {
				return (
					distance +
					Math.min(
						5,
						to.countCards("h", card => card.hasGaintag("dcshuangjia_tag"))
					)
				);
			},
		},
		mark: true,
		marktext: "笳",
		intro: {
			name: "胡笳",
			content(storage, player) {
				const num = player.countCards("h", card => card.hasGaintag("dcshuangjia_tag"));
				return `当前拥有${get.cnNumber(num)}张“胡笳”手牌`;
			},
			markcount(storage, player, skill) {
				return player.countCards("h", card => card.hasGaintag("dcshuangjia_tag"));
			},
		},
	},
	dcbeifen: {
		audio: 2,
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const evt = event.getl(player);
			if (!evt?.hs?.length) {
				return false;
			}
			if (event.name == "lose") {
				return Object.values(event.gaintag_map).flat().includes("dcshuangjia_tag");
			}
			return player.hasHistory("lose", evt => {
				if (event != evt.getParent()) {
					return false;
				}
				return Object.values(evt.gaintag_map).flat().includes("dcshuangjia_tag");
			});
		},
		forced: true,
		async content(event, trigger, player) {
			const suits = new Set(lib.suit);
			for (const card of player.iterableGetCards("h", card => card.hasGaintag("dcshuangjia_tag"))) {
				suits.delete(get.suit(card));
			}
			const cards = [];
			for (const suit of suits) {
				const card = get.cardPile(cardx => get.suit(cardx, false) == suit);
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain({
					cards,
					animate: "draw",
				});
			}
		},
		mod: {
			cardUsable(card, player) {
				var len = player.countCards("h");
				var cnt = player.countCards("h", card => card.hasGaintag("dcshuangjia_tag"));
				if (2 * cnt < len) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				var len = player.countCards("h");
				var cnt = player.countCards("h", card => card.hasGaintag("dcshuangjia_tag"));
				if (2 * cnt < len) {
					return true;
				}
			},
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("dcshuangjia_tag")) {
					var suits = lib.suit.slice();
					player.countCards("h", cardx => {
						if (!cardx.hasGaintag("dcshuangjia_tag")) {
							return false;
						}
						if (card == cardx) {
							return false;
						}
						suits.remove(get.suit(cardx));
					});
					if (suits.length) {
						return num + suits.length * 2.5;
					}
				}
			},
		},
	},
};

export const translate = {
	yue_caiwenji: "乐蔡琰",
	yue_caiwenji_prefix: "乐",
	dcshuangjia: "霜笳",
	dcshuangjia_tag: "胡笳",
	dcshuangjia_info: "锁定技。①游戏开始，你将初始手牌标记为“胡笳”。②你的“胡笳”牌不计入手牌上限。③其他角色至你的距离+X（X为你的“胡笳”数且至多为5）。",
	dcbeifen: "悲愤",
	dcbeifen_info: "锁定技。①当你失去牌后，若这些牌中有“胡笳”牌，你获得与你手牌中“胡笳”牌花色均不同的每种花色的牌各一张。②若你手牌中“胡笳”牌数小于不为“胡笳”牌的牌数，你使用牌无距离和次数限制。",
	"#dcshuangjia1": "塞外青鸟匿，不闻折柳声。",
	"#dcshuangjia2": "向晚吹霜笳，雪落白发生。",
	"#dcbeifen1": "此心如置冰壶，无物可暖。",
	"#dcbeifen2": "年少爱登楼，欲说语还休。",
	"#yue_caiwenji:die": "天何薄我，天何薄我……",
};

export const characterTitle = {
	yue_caiwenji: "胡笳十八拍",
};

export const rank = "bp";

export const rarity = "legend";
