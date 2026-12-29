import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["jdsbguose", "jdsbliuli"],
		dieAudios: ["sb_daqiao"],
		names: "桥|null",
	},
};

export const skill = {
	//九鼎-大乔
	jdsbguose: {
		audio: "sbguose",
		inherit: "sbguose",
		usable: 1,
		filterTarget(card, player, target) {
			if (!ui.selected.cards.length) {
				if (!target.hasJudge("lebu")) {
					return false;
				}
				return game.hasPlayer(current => current !== target && current.canAddJudge("lebu"));
			}
			if (player === target) {
				return false;
			}
			return player.canUse(get.autoViewAs({ name: "lebu" }, ui.selected.cards), target);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target.hasJudge("lebu")) {
				await player
					.moveCard(true, card => (card.viewAs || card.name) === "lebu")
					.set("sourceTargets", [target])
					.set(
						"aimTargets",
						game.filterPlayer(current => current !== target && current.canAddJudge("lebu"))
					)
					.set("prompt", `移动${get.translation(target)}的一张【乐不思蜀】`);
			} else {
				const next = player.useCard({ name: "lebu" }, target, event.cards);
				next.audio = false;
				await next;
			}
		},
	},
	jdsbliuli: {
		audio: "sbliuli",
		inherit: "liuli",
		group: "jdsbliuli_add",
		subSkill: {
			add: {
				trigger: { player: "logSkill" },
				filter(event, player) {
					if (event.skill !== "jdsbliuli") {
						return false;
					}
					return event.targets[0].isIn();
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					game.filterPlayer().forEach(current => current.removeSkill("jdsbliuli_dangxian"));
					trigger.targets[0].addSkill("jdsbliuli_dangxian");
				},
			},
			dangxian: {
				trigger: { player: "phaseBegin" },
				forced: true,
				charlotte: true,
				mark: true,
				marktext: "流",
				intro: { content: "回合开始时，执行一个额外的出牌阶段" },
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
				},
			},
		},
	},
};

export const translate = {
	jd_sb_daqiao: "九鼎大乔",
	jd_sb_daqiao_prefix: "九鼎",
	jdsbguose: "国色",
	jdsbguose_info: "出牌阶段限一次，你可以将一张♦牌当【乐不思蜀】使用或移动场上一张【乐不思蜀】。",
	jdsbliuli: "流离",
	jdsbliuli_info: "当你成为【杀】的目标时，你可以弃置一张牌并选择你攻击范围内的一名不为此【杀】使用者的角色，将此【杀】转移给该角色。然后其获得“流离”标记，且移去场上所有其他的“流离”。有“流离”的角色回合开始时，其移去其“流离”并执行一个额外的出牌阶段。",
};

export const characterTitle = {
	jd_sb_daqiao: "清萧清丽",
};

export const rank = "bp";

export const rarity = "rare";
