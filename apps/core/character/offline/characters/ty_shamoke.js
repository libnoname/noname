import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_shamoke: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["gzjili", "tymanyong"],
		names: "null|null",
	},
};

export const skill = {
	//沙和尚
	tymanyong: {
		onremove: true,
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			const hasCard = player.getEquips("tiejili").length > 0;
			if (event.name === "phaseZhunbei") {
				return !hasCard;
			}
			return hasCard;
		},
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				const card = game.createCard("tiejili", "spade", 5);
				if (card) {
					player.$gain2(card);
					await player.chooseUseTarget(card, true);
				}
			} else {
				const cards = player.getEquips("tiejili");
				if (cards?.length) {
					await player.discard(cards);
				}
			}
		},
	},
};

export const translate = {
	ty_shamoke: "桃沙摩柯",
	ty_shamoke_prefix: "桃",
	tymanyong: "蛮勇",
	tymanyong_info: "回合开始时，若你的装备区里没有【铁蒺藜骨朵】，你可以从游戏外搜寻并使用之；回合结束时，你可以弃置装备区里的【铁蒺藜骨朵】。",
};

export const characterTitle = {
	ty_shamoke: "狂喜胜战",
};

export const rank = "bp";

export const rarity = "epic";
