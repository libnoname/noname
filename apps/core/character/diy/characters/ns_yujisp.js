import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_yujisp: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsguhuo"],
	},
};

export const skill = {
	nsguhuo: {
		trigger: { player: "useCardAfter" },
		forced: true,
		usable: 2,
		filter(event, player) {
			if (event.parent.name == "nsguhuo") {
				return false;
			}
			if (event.card == event.cards[0]) {
				var type = get.type(event.card, "trick");
				var names = [];
				if (
					get.cardPile(function (card) {
						if (get.type(card, "trick") != type) {
							return false;
						}
						if (get.info(card).multitarget) {
							return false;
						}
						if (names.includes(card.name)) {
							return false;
						}
						if (player.hasUseTarget(card)) {
							return true;
						} else {
							names.add(card.name);
							return false;
						}
					})
				) {
					return true;
				}
			}
			return true;
		},
		async content(event, trigger, player) {
			const type = get.type(trigger.card, "trick");
			const names = [];
			const card = get.cardPile(cardx => {
				if (get.type(cardx, "trick") != type) {
					return false;
				}
				if (get.info(cardx).multitarget) {
					return false;
				}
				if (names.includes(cardx.name)) {
					return false;
				}
				if (player.hasUseTarget(cardx)) {
					return true;
				}
				names.add(cardx.name);
				return false;
			});
			if (!card) {
				return;
			}

			const info = get.info(card);
			const targets = game.filterPlayer(current => {
				return lib.filter.filterTarget(card, player, current);
			});

			if (!targets.length) {
				return;
			}

			targets.sort(lib.sort.seat);
			const select = get.select(info.selectTarget);
			if (select[0] == -1 || select[1] == -1) {
				await player.useCard(card, targets, "noai");
				return;
			}
			if (targets.length >= select[0]) {
				const num = select[0] + Math.floor(Math.random() * (select[1] - select[0] + 1));
				await player.useCard(card, targets.randomGets(num), "noai");
			}
		},
	},
};

export const translate = {
	ns_yujisp: "于吉",
	nsguhuo: "蛊惑",
	nsguhuo_info: "锁定技，你在一个回合中使用前两张牌时，你对一名随机角色从牌堆(牌堆无则从弃牌堆)随机使用一张同类别卡牌。",
};

export const characterTitle = {
	ns_yujisp: "#b兔子两只2",
};

export const rank = "bp";

export const rarity = "rare";
