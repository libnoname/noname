import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["wusheng", "pszhonghun", "nuzhan"],
	},
};

export const skill = {
	//官盗S系列关羽
	pszhonghun: {
		audio: "zhongyi",
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			return get.color(event.card) === "red";
		},
		frequent: true,
		async content(event, trigger, player) {
			const card = game.cardsGotoOrdering(get.cards()).cards[0];
			game.updateRoundNumber();
			await player.showCards(card, `${get.translation(player)}发动了【忠魂】`);
			if (get.color(card) === "red") {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
	},
};

export const translate = {
	//线下S系列
	ps_guanyu: "★关羽",
	ps_guanyu_prefix: "★",
	pszhonghun: "忠魂",
	pszhonghun_info: "当你使用或打出红色牌时，你可以亮出牌堆顶的一张牌。若此牌为红色，你获得之。",
};

export const characterTitle = {
	ps_guanyu: "飞龙在天",
};

export const rank = "b";

export const rarity = "epic";
