import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_tenzen: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["tenzen_fenghuan", "tenzen_retianquan"],
		names: "加纳|天善",
	},
};

export const skill = {
	//加纳天善（改版）
	tenzen_fenghuan: {
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (player == event.player || event.targets.length != 1 || event.targets[0] != player || !event.player.isIn() || (event.card.name != "sha" && (get.type(event.card, null, false) != "trick" || !get.tag(event.card, "damage")))) {
				return false;
			}
			if (
				!player.canUse(
					{
						name: event.card.name,
						nature: event.card.nature,
						isCard: true,
					},
					event.player,
					false
				)
			) {
				return false;
			}
			let num = get.number(event.card);
			if (typeof num != "number") {
				return false;
			}
			num *= 2;
			let hs = player.getCards("he");
			for (const i of hs) {
				num -= get.number(i);
				if (num <= 0) {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const num = get.number(trigger.card) * 2,
				card = {
					name: trigger.card.name,
					nature: trigger.card.nature,
					isCard: true,
				};
			event.result = await player
				.chooseToDiscard("he", get.prompt(event.skill, trigger.player), "弃置任意张点数之和不小于" + num + "的牌，然后视为对其使用一张" + get.translation(card), "chooseonly")
				.set("selectCard", function () {
					let cards = ui.selected.cards,
						num = _status.event.cardNumber;
					for (const i of cards) {
						num -= get.number(i);
						if (num <= 0) {
							return [cards.length, cards.length + 1];
						}
					}
					return [cards.length + 1, cards.length + 1];
				})
				.set("cardNumber", num)
				.set("effect", get.effect(trigger.player, card, player, player))
				.set("ai", card => {
					let eff = _status.event.effect;
					if (eff <= 0) {
						return 0;
					}
					for (const i of ui.selected.cards) {
						eff -= get.value(i) / Math.sqrt(get.number(i) / 3);
					}
					return eff - get.value(card) / Math.sqrt(get.number(card) / 3);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			let card = {
					name: trigger.card.name,
					nature: trigger.card.nature,
					isCard: true,
				},
				target = trigger.player;
			if (target.isIn() && player.canUse(card, target, false)) {
				await player.useCard(card, target, false);
			}
		},
	},
	tenzen_retianquan: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return (
				event.card.name == "sha" &&
				(player.hp > 0 ||
					player.hasCard(card => {
						return lib.filter.cardDiscardable(card, player, "tenzen_retianquan");
					}, "he"))
			);
		},
		logTarget: "target",
		usable: 1,
		check(event, player) {
			if (get.attitude(player, event.target) >= 0) {
				return false;
			}
			if (player.hp > player.maxHp / 2) {
				return true;
			}
			if (
				player.hasCard(card => {
					return lib.filter.cardDiscardable(card, player, "tenzen_retianquan") && get.value(card) < 6;
				}, "he")
			) {
				return true;
			}
			return true;
		},
		prompt2: "你可失去1点体力或弃置一张牌，亮出牌堆顶的三张牌（若你的体力值小于体力上限的50%，则改为展示五张牌）。每有一张基本牌，其所需使用的【闪】的数量便+1。然后若此牌造成过伤害，则你获得展示牌中的所有非基本牌。",
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard("弃置一张牌，或点「取消」失去1点体力", "he")
				.set("goon", player.hp > player.maxHp / 2)
				.set("ai", card => {
					const val = get.value(card);
					if (_status.event.goon) {
						return 0.1 - val;
					}
					return 6 - val;
				})
				.forResult();
			if (!result.bool) {
				await player.loseHp();
			}
			const cards = get.cards(player.hp <= player.maxHp / 2 ? 5 : 3);
			await player.showCards(cards, get.translation(player) + "发动了【天全】");
			const next = game.cardsGotoOrdering(cards);
			next.relatedEvent = trigger.getParent();
			await next;
			const num = cards.filter(card => get.type(card, null, false) == "basic").length;
			if (num && trigger.card.name == "sha") {
				const id = trigger.target.playerid;
				const map = trigger.getParent().customArgs;
				if (!map[id]) {
					map[id] = {};
				}
				if (typeof map[id].shanRequired == "number") {
					map[id].shanRequired += num;
				} else {
					map[id].shanRequired = 1 + num;
				}
			}
			if (num < 5) {
				const next = game.createEvent("tenzen_retianqua_gain");
				next.cards = cards;
				next.player = player;
				next.setContent(async (event, trigger, player) => {
					if (player.getHistory("sourceDamage", evt => evt.card == event.getParent().card).length > 0) {
						await player.gain(
							event.cards.filter(card => get.type(card, null, false) != "basic"),
							"gain2"
						);
					}
				});
				event.next.remove(next);
				trigger.getParent().after.push(next);
			}
		},
	},
};

export const translate = {
	tenzen_fenghuan: "封还",
	tenzen_fenghuan_info: "其他角色使用的【杀】或伤害性锦囊牌结算结束后，若你是此牌的唯一目标，则你可以弃置任意张点数之和大于等于此牌点数两倍的牌，然后视为对其使用一张名称相同的牌。",
	tenzen_retianquan: "天全",
	tenzen_retianquan_info: "每回合限一次。当你使用【杀】指定目标后，你可失去1点体力或弃置一张牌，然后亮出牌堆顶的三张牌（若你的体力值小于体力上限的50%，则改为展示五张牌）。这些牌中每有一张基本牌，响应此牌所需的【闪】的数量便+1。此牌结算结束后，若此牌造成过伤害，则你获得展示牌中的所有非基本牌。",
	key_tenzen: "加纳天善",
};

export const rank = "bp";

export const rarity = "legend";
