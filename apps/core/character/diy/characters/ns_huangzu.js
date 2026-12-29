import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_huangzu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsjihui", "nsmouyun"],
	},
};

export const skill = {
	nsjihui: {
		trigger: { global: "discardAfter" },
		filter(event, player) {
			return event.cards.length >= 3;
		},
		forced: true,
		async content(event, trigger, player) {
			player.insertPhase();
			player.storage.nsjihui_use = _status.currentPhase;
			player.addSkill("nsjihui_use");
		},
		subSkill: {
			use: {
				mark: "character",
				intro: {
					content: "使用牌只能指定自己与$为目标",
				},
				trigger: { player: "phaseAfter" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill == "nsjihui";
				},
				onremove: true,
				async content(event, trigger, player) {
					player.removeSkill("nsjihui_use");
				},
				mod: {
					playerEnabled(card, player, target) {
						if (player != target && player.storage.nsjihui_use != target) {
							return false;
						}
					},
				},
			},
		},
	},
	nsmouyun: {
		enable: "phaseUse",
		round: 2,
		filterTarget(card, player, target) {
			return target.isMinHp() && target != player && target.isDamaged();
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.isDamaged()) {
				await player.discardPlayerCard(target, "hej", target.maxHp - target.hp, true);
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return target.hp - target.maxHp;
				},
			},
		},
	},
};

export const translate = {
	ns_huangzu: "黄祖",
	nsjihui: "急恚",
	nsjihui_info: "锁定技，每当一名角色一次弃置了三张或更多的牌，你获得一个额外回合；你的额外回合内，你使用牌只能指定你与上一回合角色为目标。",
	nsmouyun: "谋运",
	nsmouyun_info: "每两轮限一次，你可以弃置场上体力值最少的一名其他角色区域内的X张牌。（X为其损失的体力值）",
};

export const characterTitle = {
	ns_huangzu: "#r小芯儿童鞋",
};

export const rank = "b";

export const rarity = "rare";
