import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_kongrong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdlirang"],
	},
};

export const skill = {
	//孔融
	stdlirang: {
		getCards(event) {
			return game
				.getGlobalHistory("everything", evt => {
					if (!evt.cards?.length) {
						return false;
					}
					return (evt.name === "cardsDiscard" || evt.position == ui.discardPile) && evt.getParent("phaseDiscard") == event;
				})
				.reduce((cards, evt) => cards.addArray(evt.cards.filterInD("d")), [])
				.filter(card => get.color(card) == "red");
		},
		trigger: { global: "phaseDiscardEnd" },
		filter(event, player) {
			return event.player != player && player.countCards("he");
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const cards = get.info(event.skill).getCards(trigger);
			let str = `交给${get.translation(target)}一张牌`;
			if (cards.length) {
				str += `然后获得${get.translation(cards)}`;
			}
			event.result = await player
				.chooseCard(get.prompt(event.skill, target), "he", str)
				.set("ai", card => {
					const { player, targetx, cardsx } = get.event();
					const att = get.attitude(player, targetx);
					if (att > 0 && cardsx.length) {
						return 8 - get.value(card);
					}
					if (att <= 0 && cardsx.length >= 2) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("targetx", target)
				.set("cardsx", cards)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.give(event.cards, trigger.player);
			const cards = get.info(event.name).getCards(trigger);
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
};

export const translate = {
	std_kongrong: "标孔融",
	std_kongrong_prefix: "标",
	stdlirang: "礼让",
	stdlirang_info: "其他角色的弃牌阶段结束时，你可以交给其一张牌，然后获得此阶段进入弃牌堆的所有红色牌。",
};

export const characterTitle = {
	std_kongrong: "重阳闲趣",
};

export const rank = "b";

export const rarity = "rare";
