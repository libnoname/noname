import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_dingfeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zj_duanbing", "zj_fenxun"],
	},
};

export const skill = {
	zj_duanbing: {
		audio: "duanbing",
		trigger: {
			player: ["useCard2", "useCardToPlayered"],
			source: "damageSource",
		},
		filter(event, player) {
			if (event.name === "damage") {
				if (get.distance(player, event.player) > 1) {
					return false;
				}
				return player.getHistory("sourceDamage", evt => evt.player === event.player).indexOf(event) === 0;
			}
			if (event.card?.name !== "sha") {
				return false;
			}
			if (event.name === "useCard") {
				return game.hasPlayer(current => !event.targets.includes(current) && get.distance(player, current) <= 1 && lib.filter.targetEnabled2(event.card, event.player, current));
			}
			return !event.getParent().directHit.includes(event.target) && get.distance(player, event.target) <= 1;
		},
		async cost(event, trigger, player) {
			if (trigger.name === "useCard") {
				event.result = await player
					.chooseTarget(`###${get.prompt(event.skill)}###为${get.translation(trigger.card)}增加一个目标`, (card, player, target) => {
						const { sourcex, card: cardx } = get.event();
						return !sourcex.includes(target) && get.distance(player, target) <= 1 && lib.filter.targetEnabled2(cardx, player, target);
					})
					.set("sourcex", trigger.targets)
					.set("ai", target => {
						const { player, card } = get.event();
						return get.effect(target, card, player, player);
					})
					.set("card", trigger.card)
					.setHiddenSkill(event.skill)
					.forResult();
			} else {
				event.result = {
					bool: true,
					targets: [trigger[trigger.name === "damage" ? "player" : "target"]],
				};
			}
		},
		async content(event, trigger, player) {
			switch (trigger.name) {
				case "useCard": {
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					trigger.targets.addArray(event.targets);
					break;
				}
				case "damage": {
					await player.draw();
					break;
				}
				default: {
					const id = trigger.target.playerid;
					const map = trigger.getParent().customArgs;
					map[id] ??= {};
					if (typeof map[id].shanRequired === "number") {
						map[id].shanRequired++;
					} else {
						map[id].shanRequired = 2;
					}
					break;
				}
			}
		},
		ai: {
			effect: {
				directHit_ai: true,
				skillTagFilter(player, tag, arg) {
					if (arg.card.name !== "sha" || arg.target.countCards("h", "shan") > 1 || get.distance(player, arg.target) > 1) {
						return false;
					}
				},
				player_use(card, player, target, current, isLink) {
					if (!isLink && card.name === "sha") {
						if (player._reduanbingtmp) {
							return;
						}
						player._reduanbingtmp = true;
						if (get.effect(target, card, player, player) <= 0) {
							delete player._reduanbingtmp;
							return;
						}
						if (game.hasPlayer(current => current !== target && get.distance(player, current) <= 1 && player.canUse(card, current) && get.effect(current, card, player, player) > 0)) {
							delete player._reduanbingtmp;
							return [1, 1];
						}
						delete player._reduanbingtmp;
					}
				},
			},
		},
	},
	zj_fenxun: {
		audio: "fenxun",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player;
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.markAuto("fenxun2", [target]);
			player.addTempSkill("fenxun2");
		},
		ai: {
			order: 4,
			result: {
				player(player, target) {
					if (get.distance(player, target) <= 1) {
						return 0;
					}
					const hs = player.getCards("h", "shunshou");
					if (hs.length && player.canUse(hs[0], target, false)) {
						return 1;
					}
					const geteff = current => player.canUse("sha", current, false, true) && get.effect(current, { name: "sha" }, player, player) > 0;
					if (player.hasSha() && geteff(target)) {
						const num = game.countPlayer(current => current !== player && get.distance(player, current) <= 1 && geteff(current));
						if (num === 0) {
							if (game.hasPlayer(current => player.canUse("sha", current) && geteff(current) && current !== target)) {
								return 1;
							}
						} else if (num === 1) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	zj_dingfeng: "智将丁奉",
	zj_dingfeng_prefix: "智将",
	zj_duanbing: "短兵",
	zj_duanbing_info: "你使用【杀】可以额外指定一名距离为1的角色为目标。你对距离为1的角色：使用的【杀】需要两张【闪】才能抵消；每回合首次造成伤害后摸一张牌。",
	zj_fenxun: "奋迅",
	zj_fenxun_info: "出牌阶段，你可选择一名其他角色，令你本回合计算与其的距离视为1。",
};

export const characterTitle = {
	zj_dingfeng: "寿春解围",
};

export const rank = "bp";

export const rarity = "rare";
