import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	junk_huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["junkjizhi", "junkqicai"],
	},
};

export const skill = {
	//2013标准包双蜀黑
	junkjizhi: {
		audio: "jizhi",
		trigger: { player: "useCard" },
		frequent: true,
		filter(event, player) {
			return get.type(event.card) == "trick" && event.card.isCard;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			const card = get.cards()[0];
			await game.cardsGotoOrdering(card);
			await player.showCards(card, get.translation(player) + "发动了【集智】");

			if (get.type(card) !== "basic") {
				await player.gain(card, "gain2");
				return;
			}
			if (!player.countCards("h")) {
				return;
			}

			// step 1
			result = await player.chooseCard("h", "是否用一张手牌交换" + get.translation(card) + "？", "若选择「取消」，则" + get.translation(card) + "将被置入弃牌堆。").forResult();

			// step 2
			if (result.bool && result.cards?.length) {
				const handcard = result.cards[0];
				player.$throw(handcard, 1000);
				game.log(player, "将", handcard, "置于牌堆顶");
				await player.lose(handcard, ui.cardPile, "visible", "insert");
				await player.gain(card, "gain2");
			}
		},
	},
	junkqicai: {
		mod: {
			targetInRange(card, player, target, now) {
				var type = get.type(card);
				if (type == "trick" || type == "delay") {
					return true;
				}
			},
			canBeDiscarded(card, player, target) {
				if (get.position(card) == "e" && !get.subtypes(card).some(subtype => ["equip3", "equip4", "equip6"].includes(subtype)) && player != target) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	junkjizhi: "集智",
	junkjizhi_info: "当你使用非转化的普通锦囊牌时，你可以亮出牌堆顶的一张牌A。若A不为基本牌，则你获得A。否则你选择一项：⒈将A置入弃牌堆。⒉将一张手牌置于牌堆顶，然后获得A。",
	junkqicai: "奇才",
	junkqicai_info: "锁定技。①你使用锦囊牌无距离限制。②你装备区内的非坐骑牌不能被其他角色弃置。",
	junk_huangyueying: "旧界黄月英",
	junk_huangyueying_prefix: "旧界",
};

export const rank = "d";

export const rarity = "junk";
