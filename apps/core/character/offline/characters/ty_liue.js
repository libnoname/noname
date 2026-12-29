import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_liue: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["tyxiyu"],
	},
};

export const skill = {
	//刘阿
	tyxiyu: {
		trigger: {
			global: "useCardToPlayered",
		},
		filter(event, player) {
			return event.isFirstTarget && (get.is.convertedCard(event.card) || get.is.virtualCard(event.card));
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	ty_liue: "刘阿",
	tyxiyu: "西御",
	tyxiyu_info: "一名角色使用转化牌或虚拟牌指定目标后，你可以摸一张牌。",
};

export const characterTitle = {
	ty_liue: "西抵怒龙",
};

export const rank = "bm";

export const rarity = "rare";
