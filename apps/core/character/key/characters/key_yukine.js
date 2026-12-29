import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yukine: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yukine_wenzhou"],
		names: "宫泽|有纪宁",
	},
};

export const skill = {
	//宫泽有纪宁
	yukine_wenzhou: {
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.forceDie = true;
			let ask = trigger.player.chooseCard("he", get.prompt(event.skill));
			if (player === trigger.player) {
				ask.set("prompt2", "选择一张牌，然后从牌堆中获得一张与此牌类型相同的牌。本回合内使用与此牌类型相同的牌时不可被其他角色响应。");
			} else {
				ask.set("prompt2", "将一张牌交给" + get.translation(player) + "然后其可以选择：交给你一张牌；或令你从牌堆中获得一张与此牌类型相同的牌，且你本回合内使用与此牌类型相同的牌时不可被响应。");
			}
			ask.set("ai", card => {
				if (get.attitude(_status.event.player, _status.event.getParent().player) > 0) {
					return 10 - get.value(card);
				}
				return -1;
			});
			event.result = await ask.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			event.forceDie = true;
			event.type = get.type(cards[0], "trick");
			if (trigger.player != player) {
				trigger.player.give(cards, player, "giveAuto");
			}
			let result;
			if (player == trigger.player || player.countCards("he") == 0) {
				result = { index: 1 };
			} else {
				result = await player
					.chooseControl()
					.set("choiceList", ["将一张牌交给" + get.translation(trigger.player), "令" + get.translation(trigger.player) + "从牌堆中获得一张" + get.translation(event.type) + "牌，且其本回合内使用与此牌名称相同的牌时不可被响应"])
					.set("forceDie", true)
					.set("ai", () => {
						if (get.attitude(_status.event.player, _status.event.getTrigger().player) > 0) {
							return 1;
						}
						return 0;
					})
					.forResult();
			}
			event.index = result.index;
			if (result.index == 1) {
				let magic = get.cardPile2(card => {
					return get.type(card, "trick") == event.type;
				});
				if (magic) {
					trigger.player.addTempSkill("yukine_magic", "phaseUseEnd");
					trigger.player.storage.yukine_magic.add(magic.name);
					trigger.player.gain(magic, "draw");
				} else {
					return;
				}
			} else {
				const cardResult = await player
					.chooseCard("he", true, "选择要交给" + get.translation(trigger.player) + "的牌")
					.set("ai", card => {
						return -get.value(card, _status.event.getTrigger().player);
					})
					.forResult();
				result = cardResult;
			}
			if (event.index == 1) {
				game.updateRoundNumber();
			} else if (result.bool) {
				player.give(result.cards, trigger.player, "giveAuto");
			}
		},
	},
	yukine_magic: {
		trigger: { player: "useCard" },
		forced: true,
		popup: false,
		charlotte: true,
		filter(event, player) {
			return player.storage.yukine_magic && player.storage.yukine_magic.includes(event.card.name);
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(
				game.filterPlayer(current => {
					if (player != current) {
						return true;
					}
					return !player.hasSkill("yukine_wenzhou");
				})
			);
		},
		onremove: true,
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return player.storage.yukine_magic && player.storage.yukine_magic.includes(arg.card.name);
			},
		},
	},
};

export const translate = {
	key_yukine: "宫泽有纪宁",
	yukine_wenzhou: "问咒",
	yukine_wenzhou_info: "一名角色的出牌阶段开始时，其可以交给你一张牌。若如此做，你选择一项：交给其一张牌，或令其从牌堆中获得一张与此牌类型相同的牌，且其于此阶段内使用与此牌牌名相同的牌时无法被响应。",
};

export const rank = "ap";

export const rarity = "epic";
