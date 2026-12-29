import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_majun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdgongqiao"],
	},
};

export const skill = {
	//马钧
	stdgongqiao: {
		audio: "gongqiao",
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const cards = [];
			const { target } = event;
			let card;
			while (true) {
				card = get.cards(1, true)[0];
				cards.push(card);
				await player.showCards(card, `${get.translation(player)}【工巧】亮出的第${get.cnNumber(cards.length, true)}张牌`, true).set("clearArena", false);
				if (get.type(card) == "equip") {
					cards.remove(card);
					break;
				}
			}
			game.broadcastAll(ui.clear);
			if (card && target.hasUseTarget(card)) {
				await target.chooseUseTarget(card, true);
			}
			if (cards.length) {
				const hs = target.getCards("h");
				if (hs.length) {
					target.$throw(hs, 1000);
					game.log(target, "将", hs, "置入处理区");
					await target.lose(hs, ui.ordering);
				}
				await target.gain(cards, "gain2");
			}
		},
		ai: {
			order: 1,
			result: {
				target: 1,
			},
		},
	},
};

export const translate = {
	std_majun: "标马钧",
	std_majun_prefix: "标",
	stdgongqiao: "工巧",
	stdgongqiao_info: "出牌阶段限一次，你可选择一名角色并连续亮出牌堆顶的牌直到有装备牌。然后令其使用此装备牌并用所有手牌交换其余亮出的牌。",
};

export const rank = "bm";

export const rarity = "rare";
