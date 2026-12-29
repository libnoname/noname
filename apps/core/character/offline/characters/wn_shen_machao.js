import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["wn_qiangshu", "wn_yuma"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//渭南风云
	//渭南神马超
	wn_qiangshu: {
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			if (!event.card || !["sha", "juedou"].includes(event.card.name)) {
				return false;
			}
			const num = player.getAttackRange() - 1;
			return num > 0 && player.countCards("he") >= num;
		},
		async cost(event, trigger, player) {
			const num = player.getAttackRange() - 1;
			event.result = await player
				.chooseToDiscard("he", get.prompt2(event.skill), num)
				.set("chooseonly", true)
				.set("ai", card => {
					const trigger = get.event().getTrigger();
					const player = get.player();
					if (get.damageEffect(trigger.player, trigger.source, player) <= 0) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
			event.result.targets = [trigger.player];
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			trigger.num += event.cards.length;
		},
	},
	wn_yuma: {
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
		},
		usable: 1,
		filter(event, player) {
			if (!event.getd) {
				return false;
			}
			const cards = event.getd();
			return cards.some(card => {
				if (get.position(card) !== "d" || get.type(card) !== "equip") {
					return false;
				}
				if (card.willBeDestroyed("discardPile", get.owner(card), event)) {
					return false;
				}
				return game.hasPlayer(current => current.canEquip(card, true));
			});
		},
		async cost(event, trigger, player) {
			const cards = trigger.getd().filter(card => {
				if (get.position(card) !== "d" || get.type(card) !== "equip") {
					return false;
				}
				if (card.willBeDestroyed("discardPile", get.owner(card), trigger)) {
					return false;
				}
				return true;
			});
			const { bool, targets, links } = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), cards],
					filterTarget(card, player, target) {
						const buttons = ui.selected.buttons;
						if (!buttons.length) {
							return false;
						}
						return target.canEquip(buttons[0].link, true);
					},
					ai1(button) {
						return 20 - get.value(button.link);
					},
					ai2(target) {
						const player = get.player();
						const card = ui.selected.buttons[0]?.link;
						if (!card) {
							return 0;
						}
						if (!target.countCards("h")) {
							return get.value(card, target) * get.attitude(player, target);
						}
						return (get.value(card, target) - 2 * target.countCards("h")) * get.attitude(player, target);
					},
				})
				.forResult();
			event.result = {
				bool: bool,
				targets: targets,
				cards: links,
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards: [card],
			} = event;
			target.$gain2(card);
			await game.delay();
			await target.equip(card);
			const num = target.countCards("h");
			if (num > 0 && target !== player) {
				await player.gainPlayerCard(target, true, "h", num);
			}
		},
	},
};

export const translate = {
	wn_shen_machao: "渭南神马超",
	wn_shen_machao_prefix: "渭南神",
	wn_qiangshu: "枪术",
	wn_qiangshu_info: "你使用【杀】或【决斗】造成伤害时，可以弃置X张牌，令此伤害+X（X为你的攻击范围-1）。",
	wn_yuma: "御马",
	wn_yuma_info: "每回合限一次，一张装备牌进入弃牌堆后，你可以将此牌置入一名角色装备区，然后获得其所有手牌。",
};

export const characterTitle = {
	wn_shen_machao: "麾骑撚抢",
};

export const rank = "s";

export const rarity = "legend";
