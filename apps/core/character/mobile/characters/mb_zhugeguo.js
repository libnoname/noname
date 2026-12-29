import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["mbqirang", "mbyuhua"],
		names: "诸葛|果",
		dieAudios: ["zhugeguo"],
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	// 诸葛果
	mbqirang: {
		audio: "qirang",
		trigger: { player: "equipEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const card = get.cardPile2(card => get.type2(card) === "trick");
			if (card) {
				const next = player.gain(card, "gain2");
				next.gaintag.add("mbqirang");
				await next;
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
			threaten: 1.3,
		},
		group: ["mbqirang_use"],
		subSkill: {
			use: {
				mod: {
					targetInRange(card, player, target) {
						if (!card.cards) {
							return;
						}
						for (const cardx of card.cards) {
							if (get.itemtype(cardx) == "card" && cardx.hasGaintag("mbqirang")) {
								return true;
							}
						}
					},
				},
				audio: "qirang",
				trigger: { player: "useCard" },
				filter(event, player) {
					if (get.type2(event.card) != "trick") {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("mbqirang");
					});
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	mbyuhua: {
		audio: "yuhua",
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") > player.getHp();
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card) !== "basic") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && get.type(card) !== "basic") {
					return false;
				}
			},
		},
		async content(event, trigger, player) {
			const types = player
				.getCards("h")
				.map(card => get.type2(card))
				.toUniqued();
			const num = Math.min(5, types.length);
			if (num > 0) {
				await player.chooseToGuanxing(num);
			}
		},
		ai: { guanxing: true },
	},
};

export const translate = {
	mb_zhugeguo: "手杀诸葛果",
	mb_zhugeguo_prefix: "手杀",
	mbqirang: "祈禳",
	mbqirang_info: "当有装备牌进入你的装备区时，你可从牌堆中获得一张锦囊牌，你使用此锦囊牌时无距离限制并摸一张牌。",
	mbyuhua: "羽化",
	mbyuhua_info: "锁定技，你的非基本牌不计入手牌上限；结束阶段，若你的手牌数大于体力值，你观看牌堆顶X张牌（X为你手牌类别数），将其中任意数量的牌置于牌堆顶，其余的牌置于牌堆底。",
};

export const characterTitle = {
	mb_zhugeguo: "祈福安宁",
};

export const rank = "bm";

export const rarity = "epic";
