import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_asara: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["asara_shelu", "asara_yingwei"],
		names: "井上|晶",
	},
};

export const skill = {
	//井上晶
	asara_shelu: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.countCards("he") > 0 &&
				game.hasPlayer(current => {
					return current != player && current.countCards("h") > 0;
				})
			);
		},
		filterCard: true,
		position: "he",
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			if (!target.countCards("h")) {
				return;
			}
			const chooseResult = await player.choosePlayerCard(target, "h", true).forResult();
			player.showCards(chooseResult.cards);
			const cards2 = chooseResult.cards;
			target.$give(cards2, player, false);
			target.loseToSpecial(cards2, "asara_yingwei", player).visible = true;
			const card1 = cards[0],
				card2 = cards2[0];
			if (card1.suit == card2.suit) {
				await player.draw(2);
			}
			if (card1.number == card2.number) {
				await player.recover();
			}
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
	},
	asara_yingwei: {
		trigger: { player: "yingbian" },
		forced: true,
		filter: (event, player) => event.card.isCard && player.hasHistory("lose", evt => evt.getParent() == event && Object.values(evt.gaintag_map).some(value => value.includes("asara_yingwei"))),
		async content(event, trigger, player) {
			trigger.forceYingbian = true;
		},
		ai: {
			combo: "asara_shelu",
		},
	},
};

export const translate = {
	key_asara: "井上晶",
	asara_shelu: "摄录",
	asara_shelu_info: "出牌阶段限一次，你可以弃置一张牌，然后展示一名其他角色的一张手牌并将其置于你的武将牌上，称为“影”。若你以此法弃置的牌和展示的牌：花色相同，则你摸两张牌。点数相同，则你回复1点体力。",
	asara_yingwei: "影威",
	asara_yingwei_info: "你可以如手牌般使用或打出“影”。锁定技，当你使用“影”时，强制触发对应的应变效果。",
};

export const rank = "b";

export const rarity = "rare";
