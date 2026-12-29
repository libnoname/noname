import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_kebineng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdkoujing"],
		names: "科比|罐头",
	},
};

export const skill = {
	//四象封印玄武
	//柯比能
	stdkoujing: {
		audio: "kousheng",
		enable: "phaseUse",
		usable: 1,
		group: ["stdkoujing_effect"],
		selectCard: [1, Infinity],
		position: "hs",
		filterCard: true,
		check(card) {
			return 6 - get.value(card);
		},
		viewAsFilter(player) {
			return player.countCards("hs") > 0;
		},
		viewAs(cards, player) {
			if (cards.length) {
				return {
					name: "sha",
					storage: {
						stdkoujing: player,
					},
				};
			}
			return null;
		},
		mod: {
			cardUsable(card, player) {
				if (card.storage?.stdkoujing) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (card.storage?.stdkoujing) {
					return true;
				}
			},
		},
		ai: {
			order: 3,
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect: {
				audio: "kousheng",
				trigger: {
					global: ["damageEnd"],
				},
				filter(event, player) {
					return event.card?.storage?.stdkoujing == player;
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					event.result = await target
						.chooseBool({
							prompt: `寇旌：是否与${get.translation(target)}交换手牌`,
							choice: target.countCards("h") < player.countCards("h") && get.attitude(target, player) <= 0,
						})
						.forResult();
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await event.targets[0].swapHandcards(player);
				},
			},
		},
	},
};

export const translate = {
	std_kebineng_prefix: "标",
	std_kebineng: "标轲比能",
	stdkoujing: "寇旌",
	stdkoujing_info: "出牌阶段限一次，你可以将任意张手牌当作一张 无距离次数限制的【杀】使用；其他角色受到此【杀】造成的伤害后，其可以与你交换手牌。",
};

export const rank = "bp";
