import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_yl_luzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrgruzong", "jsrgdaoren"],
	},
};

export const skill = {
	//卢植
	jsrgruzong: {
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			const target = lib.skill.jsrgruzong.getTarget(player);
			if (!target) {
				return false;
			}
			const hs = player.countCards("h");
			if (target !== player) {
				return target.countCards("h") > hs;
			}
			return game.hasPlayer(current => current !== player && current.countCards("h") < hs);
		},
		getTarget(player) {
			const targets = [];
			player.checkHistory("useCard", evt => targets.addArray(evt.targets));
			return targets.length === 1 ? targets[0] : null;
		},
		frequent: true,
		async cost(event, trigger, player) {
			const target = lib.skill.jsrgruzong.getTarget(player);
			if (target !== player) {
				const bool = await player.chooseBool(get.prompt(event.skill, target), "将手牌数摸至与该角色相同").set("frequentSkill", event.skill);
				if (bool) {
					event.result = {
						bool,
						targets: [target],
						cost_data: "drawToOthers",
					};
				}
			} else {
				event.result = await player
					.chooseTarget(
						get.prompt(event.skill),
						"令任意名角色将手牌数摸至与你相同",
						(card, player, target) => {
							return target.countCards("h") < player.countCards("h");
						},
						[1, Infinity]
					)
					.set("ai", target => {
						const player = get.player();
						return (get.attitude(player, target) * Math.sqrt(player.countCards("h") - target.countCards("h"))) / (target.hasSkillTag("nogain") ? 1 : 10);
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (event.cost_data === "drawToOthers") {
				const num = Math.min(5, event.targets[0].countCards("h") - player.countCards("h"));
				if (num > 0) {
					await player.draw(num);
				}
			} else {
				const num = player.countCards("h");
				await game.asyncDraw(event.targets.sortBySeat(), target => {
					return Math.min(5, num - target.countCards("h"));
				});
			}
		},
	},
	jsrgdaoren: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		filterTarget: lib.filter.notMe,
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.give(event.cards, target);
			const targets = game
				.filterPlayer(current => {
					return player.inRange(current) && target.inRange(current);
				})
				.sortBySeat();
			for (const current of targets) {
				player.line(current);
				await current.damage("nocard");
				await game.delayx();
			}
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					const targets = game.filterPlayer(current => {
						return player.inRange(current) && target.inRange(current);
					});
					if (targets.length === 0) {
						return false;
					}
					return targets.reduce((p, c) => {
						let eff = get.damageEffect(c, player, player);
						if (eff < 0 && c.hp <= 2) {
							const att = get.attitude(player, c);
							if (att > 0) {
								eff *= Math.sqrt(att);
							}
						}
						return p + eff;
					}, 0);
				},
			},
		},
	},
};

export const translate = {
	jsrg_yl_luzhi: "衰卢植",
	jsrg_yl_luzhi_prefix: "衰",
	jsrgruzong: "儒宗",
	jsrgruzong_info: "回合结束时，若你本回合使用牌指定过的目标角色仅有一名，则你可以将手牌数摸至与其相同。若该角色为你自己，则你可以改为令任意名其他角色将手牌摸至与你相同（均至多摸五张）。",
	jsrgdaoren: "蹈刃",
	jsrgdaoren_info: "出牌阶段限一次，你可以将一张手牌交给一名其他角色，然后对你与其攻击范围内均包含的所有角色各造成１点伤害。",
};

export const characterTitle = {
	jsrg_yl_luzhi: "眸宿渊渟",
};

export const rank = "bp";

export const rarity = "epic";
