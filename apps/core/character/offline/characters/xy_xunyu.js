import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_xunyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xy_jianzu", "xy_dishou"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//荀彧
	xy_jianzu: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player && player.canCompare(target);
		},
		selectTarget: 1,
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(curr => player.canCompare(curr));
		},
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(event.targets[0]).forResult();
			if (result.tie) {
				return;
			}
			const win = result.bool ? player : event.targets[0];
			if (!game.hasPlayer(curr => win.inRange(curr))) {
				win.chat("手短是会呼吸的痛");
				return;
			}
			const { targets } = await win
				.chooseTarget("请选择一名攻击范围内的角色对其造成1点伤害", true, 1)
				.set("filterTarget", (card, player, target) => {
					return player.inRange(target);
				})
				.set("ai", target => {
					if (get.effect(target, { name: "damage" }, player, player) > 0) {
						return -get.attitude(player, target);
					}
				})
				.forResult();
			await targets[0].damage(win);
		},
		ai: {
			result: {
				player(player, target) {
					const list = player.getCards("h").map(card => get.number(card));
					if (get.attitude(player, target) > 0) {
						return [1, 1];
					} else {
						let num = 0;
						for (const i of [7, 10, 13]) {
							if (Math.max(...list) >= i) {
								num++;
							}
						}
						if (num === 0) {
							return -10;
						}
						return [1, num];
					}
				},
				target(player, target) {
					const list = player.getCards("h").map(card => get.number(card));
					if (get.attitude(player, target) > 0) {
						return [1, 1];
					} else {
						let num = 3;
						for (const i of [7, 10, 13]) {
							if (Math.max(...list) >= i) {
								num--;
							}
						}
						return [1, -num];
					}
				},
			},
		},
	},
	xy_dishou: {
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (!event.source?.isIn()) {
				return false;
			}
			return event.source.countCards("h") !== event.source.getHp();
		},
		check(event, player) {
			if (get.attitude(player, event.source) > 0) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			const target = trigger.source;
			do {
				let result;
				const choiceList = ["弃置所有手牌", "失去1点体力"];
				if (!target.countDiscardableCards(target, "h")) {
					result = { index: 1 };
				} else {
					result = await target
						.chooseControl()
						.set("choiceList", choiceList)
						.set("ai", () => 1)
						.forResult();
				}
				if (result?.index === 0) {
					await target.modedDiscard(target.getCards("h"));
				} else if (result?.index === 1) {
					await target.loseHp();
				}
			} while (target.countCards("h") !== target.getHp() && target.isIn() && !game.hasGlobalHistory("everything", evt => evt.name === "dying" && evt.player === target && evt.reason.getParent() === event));
		},
		ai: {
			effect: {
				target: (card, player, target) => {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -2];
					}
					if (card.cards?.length > 0) {
						return [1, -2];
					}
					if (get.tag(card, "damage") || card.name === "damage") {
						return [1, 10];
					}
				},
			},
		},
	},
};

export const translate = {
	xy_xunyu_prefix: "徐兖",
	xy_xunyu: "徐兖荀彧",
	xy_jianzu: "谏族",
	xy_jianzu_info: "出牌阶段限一次，你可以与一名角色拼点，赢的角色对其攻击范围内的一名角色造成1点伤害。",
	xy_dishou: "砥守",
	xy_dishou_info: "当你受到伤害时，若伤害来源手牌数和体力值不等，伤害来源选择一项：1.弃置所有手牌；2.失去1点体力，然后重复此过程直到手牌数等于体力值或进入濒死状态。",
};

export const characterTitle = {
	xy_xunyu: "令君劝战",
};

export const rank = "b";

export const rarity = "epic";
