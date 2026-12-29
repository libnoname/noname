import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_jiling: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yjshuangren"],
	},
};

export const skill = {
	//e系列纪灵
	yjshuangren: {
		audio: "shuangren",
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { bool } = await player.chooseToCompare(event.target).forResult();
			if (bool) {
				player.addTempSkill("yjshuangren_count");
				player.addMark("yjshuangren_count", 1, false);
				let num = 0;
				while (num < player.countMark("yjshuangren_count")) {
					num++;
					const card = { name: "sha", isCard: true };
					if (player.hasUseTarget(card)) {
						const result = await player.chooseUseTarget(card, false).forResult();
						if (!result.bool) {
							break;
						}
					} else {
						break;
					}
				}
			} else {
				player.addTempSkill("yjshuangren_viewas");
			}
		},
		ai: {
			order(name, player) {
				const cards = player.getCards("h");
				for (const card of cards) {
					if (get.number(card) > 11 && get.value(card) < 7) {
						return 9;
					}
				}
				return get.order({ name: "sha" }) - 0.1;
			},
			result: {
				player(player) {
					const num = player.countCards("h");
					if (num > player.hp) {
						return 0;
					}
					if (num === 1) {
						return -1;
					}
					if (num === 2) {
						return -0.7;
					}
					return -0.5;
				},
				target(player, target) {
					const num = target.countCards("h");
					if (num === 1) {
						return -2;
					}
					if (num === 2) {
						return -1;
					}
					return -0.7;
				},
			},
			threaten: 1.3,
		},
		subSkill: {
			count: {
				charlotte: true,
				onremove: true,
			},
			viewas: {
				charlotte: true,
				mod: {
					cardname(card, player) {
						if (card.name === "sha") {
							return "shan";
						}
					},
					cardnumber(card) {
						if (card.name === "sha") {
							return 13;
						}
					},
				},
			},
		},
	},
	//线下幻系列
	yjqingjiao: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasHistory("sourceDamage", evt => evt.player.group === "qun" && evt.player !== player);
		},
		forced: true,
		zhuSkill: true,
		async content(event, trigger, player) {
			player.draw();
		},
	},
};

export const translate = {
	yj_jiling: "PE纪灵",
	yj_jiling_prefix: "PE",
	yjshuangren: "双刃",
	yjshuangren_info: `出牌阶段，你可以与一名角色拼点。若你赢，你可以依次视为使用X张【杀】；若你没赢，你的【杀】本回合均视为K点的【闪】（X为你本回合发动此技能拼赢的次数）。`,
	yjqingjiao: "轻狡",
	yjqingjiao_info: "主公技，锁定技。结束阶段，若你本回合对其他群势力角色造成过伤害，你摸一张牌。",
};

export const characterTitle = {
	yj_jiling: "全军冲锋",
};

export const rank = "a";

export const rarity = "epic";
