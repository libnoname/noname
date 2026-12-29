import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_jin_simayi: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["smyyingshi", "psquanyi"],
		names: "司马|懿",
	},
};

export const skill = {
	//官盗S武将传晋司马
	psquanyi: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		group: "psquanyi_tianbian",
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseToCompare(target, card => {
					if (typeof card === "string" && lib.skill[card]) {
						const ais = lib.skill[card].check || (() => 0);
						return ais();
					}
					const cardOwner = get.owner(card);
					const getn = card => {
						if (cardOwner.hasSkill("tianbian") && get.suit(card) === "heart") {
							return 13;
						}
						return get.number(card);
					};
					const compareEvent = _status.event.getParent();
					const to = cardOwner === compareEvent.player ? compareEvent.target : compareEvent.player;
					let addi = get.value(card) >= 8 && get.type(card) !== "equip" ? -6 : 0;
					if (card.name === "du") {
						addi -= 5;
					}
					if (get.color(card) === "black") {
						addi -= 6;
					}
					if (cardOwner === compareEvent.player) {
						if (compareEvent.small) {
							return -getn(card) - get.value(card) / 2 + addi;
						}
						return getn(card) - get.value(card) / 2 + addi;
					}
					if (get.attitude(cardOwner, to) <= 0 === Boolean(compareEvent.small)) {
						return -getn(card) - get.value(card) / 2 + addi;
					}
					return getn(card) - get.value(card) / 2 + addi;
				})
				.forResult();
			if (result.tie) {
				return;
			}
			const targets = [player, target];
			if (!result.bool) {
				targets.reverse();
			}
			const suits = [result.player, result.target].map(card => get.suit(card, false));
			if (suits.includes("heart") && targets[1].countGainableCards("hej", targets[0]) > 0) {
				await targets[0].gainPlayerCard(targets[1], "hej", true);
			}
			if (suits.includes("diamond")) {
				await targets[1].damage(targets[0]);
			}
			if (suits.includes("spade")) {
				await targets[0].loseHp();
			}
			if (suits.includes("club") && targets[0].countDiscardableCards(targets[0], "he")) {
				await targets[0].chooseToDiscard(2, true, "he");
			}
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
		subSkill: {
			tianbian: {
				audio: "psquanyi",
				enable: "chooseCard",
				check(event) {
					const player = _status.event.player;
					if (player.hasSkill("smyyingshi")) {
						const card = ui.cardPile.childNodes[0];
						if ((get.color(card) === "black" && get.number(card) <= 4) || (get.color(card) === "red" && get.number(card) >= 11)) {
							return 20;
						}
					}
					return player.hasCard(card => {
						const val = get.value(card);
						return val < 0 || (get.color(card) === "black" && val <= 4) || (get.color(card) === "red" && get.number(card) >= 11);
					}, "h")
						? 0
						: 20;
				},
				filter(event) {
					return event.type === "compare" && !event.directresult;
				},
				onCompare(player) {
					return game.cardsGotoOrdering(get.cards()).cards;
				},
			},
		},
	},
};

export const translate = {
	ps_jin_simayi: "★司马懿",
	ps_jin_simayi_prefix: "★",
	psquanyi: "权奕",
	psquanyi_info: "①出牌阶段限一次。你可以与一名角色拼点，赢的角色根据所有拼点牌的花色执行以下效果：♥，其获得没赢的角色区域里的一张牌；♦其对没赢的角色造成1点伤害；♠，其失去1点体力；♣，其弃置两张牌。②当你拼点时，你可以选择牌堆顶的牌作为拼点牌。",
};

export const characterTitle = {
	ps_jin_simayi: "通达权变",
};

export const rank = "bm";

export const rarity = "rare";
