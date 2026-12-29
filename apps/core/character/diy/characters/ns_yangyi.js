import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_yangyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["nsjuanli", "nsyuanchou"],
	},
};

export const skill = {
	nsjuanli: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h");
		},
		filter(event, player) {
			return player.countCards("h");
		},
		init(player) {
			player.storage.nsjuanli_win = [];
			player.storage.nsjuanli_lose = [];
		},
		intro: {
			content(storage, player) {
				var str = "";
				if (player.storage.nsjuanli_win.length) {
					str += get.translation(player.storage.nsjuanli_win) + "与你距离-1直到与你下次赌牌";
				}
				if (player.storage.nsjuanli_lose.length) {
					if (str.length) {
						str += "；";
					}
					str += get.translation(player.storage.nsjuanli_lose) + "与你距离+1直到与你下次赌牌";
				}
				return str;
			},
		},
		onremove: ["nsjuanli_win", "nsjuanli_lose"],
		async content(event, trigger, player) {
			const { target } = event;
			const prompt2 = "赌牌的两名角色分别亮开一张手牌，若花色相同则赌牌平局，若花色不同，则依次亮出牌堆顶的牌直到翻开的牌与其中一人亮出牌的花色相同，则该角色获得赌牌的胜利";
			let result;

			player.storage.nsjuanli_win.remove(target);
			player.storage.nsjuanli_lose.remove(target);

			result = await player.chooseCard("h", true).set("prompt2", prompt2).forResult();
			if (!result.bool) {
				return;
			}
			const card1 = result.cards[0];

			result = await target.chooseCard("h", true).set("prompt2", prompt2).forResult();
			if (!result.bool) {
				return;
			}
			const card2 = result.cards[0];

			player.$compare(card1, target, card2);
			await game.delay(0, 1500);
			game.log(player, "亮出的牌为", card1);
			game.log(target, "亮出的牌为", card2);

			const suit1 = get.suit(card1);
			const suit2 = get.suit(card2);

			if (suit1 == suit2) {
				game.broadcastAll(function (str) {
					const dialog = ui.create.dialog(str);
					dialog.classList.add("center");
					setTimeout(function () {
						dialog.close();
					}, 1000);
				}, "平局");
				await game.delay(2);
				if (!player.storage.nsjuanli_win.length && !player.storage.nsjuanli_lose.length) {
					player.unmarkSkill("nsjuanli");
				}
				return;
			}

			const cards = [];
			for (let i = 0; i < 1000; i++) {
				const drawn = get.cards();
				if (!drawn || !drawn.length) {
					break;
				}
				const current = drawn[0];
				current.discard();
				cards.push(current);

				const suit = get.suit(current);
				if (suit == suit1) {
					await player.showCards(cards, get.translation(player) + "赌牌获胜");
					player.storage.nsjuanli_win.add(target);
					await target.loseHp();
					player.markSkill("nsjuanli");
					break;
				}
				if (suit == suit2) {
					await player.showCards(cards, get.translation(target) + "赌牌获胜");
					player.storage.nsjuanli_lose.add(target);
					await target.recover();
					player.markSkill("nsjuanli");
					break;
				}
			}
		},
		mod: {
			globalTo(from, to, distance) {
				if (to.storage.nsjuanli_win && to.storage.nsjuanli_win.includes(from)) {
					return distance - 1;
				}
				if (to.storage.nsjuanli_lose && to.storage.nsjuanli_lose.includes(from)) {
					return distance + 1;
				}
			},
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					if (target.isHealthy()) {
						return -1 / (1 + target.hp);
					} else {
						return -0.3 / (1 + target.hp);
					}
				},
			},
		},
	},
	nsyuanchou: {
		trigger: { target: "useCardToBefore" },
		forced: true,
		priority: 15,
		check(event, player) {
			return get.effect(event.target, event.card, event.player, player) < 0;
		},
		filter(event, player) {
			return get.type(event.card, "trick") == "trick" && get.distance(event.player, player) > 1;
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (get.type(card, "trick") == "trick" && get.distance(player, target) > 1) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	ns_yangyi: "杨仪",
	nsjuanli: "狷戾",
	nsjuanli_info: "出牌阶段限一次，你可以和一名有手牌的其他角色进行赌牌，若你赢，目标角色失去1点体力且该角色与你距离-1直到与你下次赌牌，若你没赢，目标角色回复1点体力，且该角色与你距离+1直到与你的下次赌牌。（赌牌：赌牌的两名角色分别亮开一张手牌，若花色相同则赌牌平局，若花色不同，则依次亮出牌堆顶的牌直到翻开的牌与其中一人亮出牌的花色相同，则该角色获得赌牌的胜利）",
	nsyuanchou: "远筹",
	nsyuanchou_info: "锁定技，当你成为锦囊牌的目标时，若来源角色与你的距离大于1，则取消之。",
};

export const characterTitle = {
	ns_yangyi: "#p本因坊神策",
};

export const rank = "b";

export const rarity = "rare";
