import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_taoqian: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdyirang"],
	},
};

export const skill = {
	//陶谦
	stdyirang: {
		audio: "yirang",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (target == player) {
						return false;
					}
					return !game.hasPlayer(current => {
						return current != player && current.countCards("h") < target.countCards("h");
					});
				})
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h"),
				target = event.targets[0];
			let types = [];
			for (let i = 0; i < cards.length; i++) {
				types.add(get.type(cards[i], "trick"));
			}
			await player.give(cards, target);
			await player.draw(types.length);
		},
	},
};

export const translate = {
	std_taoqian: "标陶谦",
	std_taoqian_prefix: "标",
	stdyirang: "揖让",
	stdyirang_info: "出牌阶段开始时，你可以展示所有手牌并将这些牌交给一名手牌数最少的其他角色，然后你摸等同于交出类别数量的牌。",
};

export const characterTitle = {
	std_taoqian: "起寺浴佛",
};

export const rank = "bm";

export const rarity = "rare";
