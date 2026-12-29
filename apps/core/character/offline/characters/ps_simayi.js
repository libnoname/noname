import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_simayi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reguicai", "pshuxiao"],
		names: "司马|懿",
	},
};

export const skill = {
	//官盗S虎啸龙吟司马懿&诸葛亮
	pshuxiao: {
		trigger: { player: "phaseBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge: card => (["basic", "trick"].includes(get.type(card)) ? 3 : -1),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.addTempSkill("pshuxiao_use");
			player.storage.pshuxiao_use = {
				card: { name: result.name, nature: result.card.nature },
				number: result.number,
				suit: result.suit,
			};
		},
		subSkill: {
			use: {
				charlotte: true,
				onremove: true,
				enable: "chooseToUse",
				popname: true,
				position: "hs",
				hiddenCard(player, name) {
					return player.storage.pshuxiao_use.card.name === name;
				},
				filter(event, player) {
					if (!player.storage.pshuxiao_use) {
						return false;
					}
					if (!player.countCards("h")) {
						return false;
					}
					return event.filterCard(player.storage.pshuxiao_use.card, player, event);
				},
				viewAs(cards, player) {
					return player.storage.pshuxiao_use.card;
				},
				filterCard(card, player) {
					return get.number(card) === player.storage.pshuxiao_use.number || get.suit(card) === player.storage.pshuxiao_use.suit;
				},
				prompt(event) {
					const player = _status.event.player;
					const { suit, number, card } = player.storage.pshuxiao_use;
					return `将一张${get.translation(suit)}牌或点数为${get.strNumber(number)}的牌当作${get.translation(card)}使用`;
				},
			},
		},
	},
};

export const translate = {
	ps_simayi: "★司马懿",
	ps_simayi_prefix: "★",
	pshuxiao: "虎啸",
	pshuxiao_info: "回合开始时，你可以判定。若结果为基本牌或普通锦囊牌，你于本回合内获得如下效果：你可以将与结果点数或花色相同的手牌当与判定牌牌名和属性相同的牌使用。",
};

export const characterTitle = {
	ps_simayi: "狼顾鬼才",
};

export const rank = "c";

export const rarity = "junk";
