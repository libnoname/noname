import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_wuque: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["tyansha", "tycangshen", "tyxiongren"],
		names: "null|null",
	},
};

export const skill = {
	tyansha: {
		inherit: "tysiji",
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return (
				player.countCards("hes") &&
				player.canUse(
					{
						name: "sha",
						nature: "stab",
					},
					event.player
				)
			);
		},
		group: "tyansha_range",
		subSkill: {
			range: {
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill === "tyansha_backup" && event.targets?.some(current => current.isIn() && !player.getStorage("tyansha_effect").includes(current));
				},
				firstDo: true,
				silent: true,
				async content(event, trigger, player) {
					player.addTempSkill("tyansha_effect", "roundStart");
					player.markAuto(
						"tyansha_effect",
						trigger.targets.filter(current => current.isIn() && !player.getStorage("tyansha_effect").includes(current))
					);
				},
			},
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				viewAs: {
					name: "sha",
					nature: "stab",
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					return 7 - get.value(card);
				},
				log: false,
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					globalTo(from, to, num) {
						if (to.getStorage("tyansha_effect").includes(from)) {
							return -Infinity;
						}
					},
				},
				intro: { content: "$本轮计算与你的距离视为1" },
			},
		},
	},
	tycangshen: {
		forced: true,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.card.name === "sha";
		},
		async content(event, trigger, player) {
			player.tempBanSkill("tycangshen", "roundStart");
		},
		mod: {
			globalTo(from, to, num) {
				if (!to.isTempBanned("tycangshen")) {
					return num + 1;
				}
			},
		},
	},
	tyxiongren: {
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			if (get.distance(event.player, player) <= 1) {
				return false;
			}
			return event.card?.name === "sha";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (get.distance(target, player) <= 1) {
					return Infinity;
				}
			},
			targetInRange(card, player, target) {
				if (get.distance(target, player) <= 1) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	ty_wuque: "乌鹊",
	tyansha: "暗杀",
	tyansha_info: "其他角色的回合开始时，你可以将一张牌当刺【杀】对其使用，此牌结算后，其对你的距离视为1直到本轮结束。",
	tycangshen: "藏身",
	tycangshen_info: "锁定技，所有其他角色计算与你的距离+1；当你使用【杀】后，【藏身】失效直到本轮结束。",
	tyxiongren: "凶刃",
	tyxiongren_info: "锁定技，你对计算与你距离大于1/不大于1的角色使用【杀】造成的伤害+1/无距离和次数限制。",
};

export const characterTitle = {
	ty_wuque: "密执生死",
};

export const characterIntro = {
	ty_wuque: "刘备率蜀汉雄狮伐吴，途经诸乡。沿途黎庶咸感其仁德之召，箪食壶浆，夹道以迎。刘备屯军修整之际，亦不缀微服私访，察民情、恤疾苦，每以温语慰问，布施恩泽于四方。一日夜阑人静，玄德公自外回营，行至幽深之处，忽逢数名刺客，皆头戴乌鹊之冠，身披轻捷之裳。骤然暴起，意图行刺。虽侍卫忠勇奋激，终因寡不敌众，难以抵挡。玄德公亦年岁已高，此刻难以匹敌。",
};

export const rank = "bp";

export const rarity = "rare";
