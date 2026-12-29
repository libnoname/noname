import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_lvfan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["mbdiaodu", "stddianfeng"],
	},
};

export const skill = {
	//吕范
	stddianfeng: {
		audio: "spdiancai",
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					let evt = event.getl(current);
					return evt?.es?.length > 0 && !current.countCards("e");
				})
				.sortBySeat();
		},
		logTarget(_1, _2, _3, target) {
			return target;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	std_lvfan: "标吕范",
	std_lvfan_prefix: "标",
	stddianfeng: "典封",
	stddianfeng_info: "当一名角色失去装备区内的所有牌时，你可以摸一张牌。",
};

export const characterTitle = {
	std_lvfan: "掷杯问吉",
};

export const rank = "bp";

export const rarity = "epic";
