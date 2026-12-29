import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgpiqi", "jsrgzhoulin"],
	},
};

export const skill = {
	//邓艾
	jsrgpiqi: {
		enable: "phaseUse",
		viewAs: {
			name: "shunshou",
			isCard: true,
			storage: {
				jsrgpiqi: true,
			},
		},
		filterCard: () => false,
		selectCard: -1,
		filter(event, player) {
			const card = { name: "shunshou", isCard: true, storage: { jsrgpiqi: true } };
			return (
				player.countMark("jsrgpiqi_used") < 2 &&
				game.hasPlayer(current => {
					return lib.skill.jsrgpiqi.filterTarget(card, player, current);
				})
			);
		},
		filterTarget(card, player, target) {
			if (player.getStorage("jsrgpiqi_targets").includes(target)) {
				return false;
			}
			return lib.filter.targetEnabled2(card, player, target);
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("jsrgpiqi_used", "phaseUseAfter");
			player.addMark("jsrgpiqi_used", 1, false);
			player.addTempSkill("jsrgpiqi_targets", "phaseUseAfter");
			const targets = event.result.targets;
			player.markAuto("jsrgpiqi_targets", targets);
			for (const target of game.players) {
				if (targets.some(current => get.distance(target, current) <= 1)) {
					target.addTempSkill("jsrgpiqi_kanpo");
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			targets: {
				charlotte: true,
				onremove: true,
			},
			kanpo: {
				enable: "chooseToUse",
				filterCard(card) {
					return get.name(card) == "shan";
				},
				viewAsFilter(player) {
					return player.countCards("hes", "shan") > 0;
				},
				viewAs: { name: "wuxie" },
				position: "hes",
				prompt: "将一张闪当无懈可击使用",
				check(card) {
					const tri = _status.event.getTrigger();
					if (tri && tri.card && tri.card.name == "chiling") {
						return -1;
					}
					return 8 - get.value(card);
				},
			},
		},
	},
	jsrgzhoulin: {
		trigger: {
			player: ["phaseBegin", "phaseAfter"],
			source: "damageBegin1",
		},
		filter(event, player, name) {
			if (event.name == "damage") {
				return event.card?.name == "sha" && player.getStorage("jsrgzhoulin").includes(event.player);
			}
			if (name == "phaseAfter") {
				return player.getStorage("jsrgzhoulin").length;
			}
			return game.hasPlayer(current => !player.inRange(current) && current != player);
		},
		direct: true,
		async content(event, trigger, player) {
			if (event.triggername == "phaseBegin") {
				player.markAuto(
					event.name,
					game.filterPlayer(current => !player.inRange(current) && current != player)
				);
			} else if (trigger.name == "phase") {
				player.unmarkAuto(event.name, player.getStorage(event.name));
			} else {
				player.logSkill(event.name, trigger.player);
				trigger.num++;
			}
		},
		intro: {
			content: "本回合对$使用杀造成伤害+1",
		},
	},
};

export const translate = {
	jsrg_dengai: "兴邓艾",
	jsrg_dengai_prefix: "兴",
	jsrgpiqi: "辟奇",
	jsrgpiqi_info: "出牌阶段限两次，你可以视为使用一张无距离限制的【顺手牵羊】（不能指定相同目标），与目标距离1以内的角色本回合可以将【闪】当【无懈可击】使用。",
	jsrgzhoulin: "骤临",
	jsrgzhoulin_info: "你使用【杀】对一名角色造成伤害时，若本回合开始时其不在你攻击范围内，此伤害+1。",
};

export const characterTitle = {
	jsrg_dengai: "策袭鼎迁",
};

export const rank = "b";

export const rarity = "rare";
