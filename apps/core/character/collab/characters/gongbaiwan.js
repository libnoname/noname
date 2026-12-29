import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gongbaiwan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["dchaoshi"],
	},
};

export const skill = {
	//宫百万
	dchaoshi: {
		locked: true,
		trigger: {
			global: ["phaseEnd"],
		},
		forced: true,
		filter(event, player) {
			return (
				player.getExpansions("dchaoshi").reduce((num, card) => {
					return num + get.number(card);
				}, 0) >= 100
			);
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions(event.name);
			await player.gain(cards, "gain2");
			player.insertPhase();
		},
		intro: {
			markcount(storage, player, skill) {
				const cards = player.getExpansions(skill);
				return cards.reduce((num, card) => {
					return num + get.number(card);
				}, 0);
			},
			content: "expansion",
		},
		group: ["dchaoshi_effect"],
		subSkill: {
			effect: {
				trigger: {
					player: ["damageEnd"],
					source: ["damageSource"],
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw();
					const { cards } = await player.chooseCard("he", "将一张牌置于武将牌上", true).forResult();
					const next = player.addToExpansion(cards, "give", player);
					next.gaintag.add("dchaoshi");
					await next;
				},
			},
		},
	},
};

export const translate = {
	gongbaiwan: "宫百万",
	dchaoshi: "好食",
	dchaoshi_info: "你造成或受到伤害后，你摸一张牌并将一张牌置于武将牌上，每回合结束时，若你武将牌上的牌点数总计大于等于100，你获得一个额外回合并获得这些牌。",
};

export const characterTitle = {
	gongbaiwan: "孟加拉白虎",
};

export const rank = "bm";

export const rarity = "rare";
