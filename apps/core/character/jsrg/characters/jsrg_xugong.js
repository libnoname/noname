import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_xugong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["jsrgbiaozhao", "jsrgyechou"],
	},
};

export const skill = {
	//许贡
	jsrgbiaozhao: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.countPlayer(current => current != player) >= 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe, 1)
				.set("ai", target => {
					const player = get.player(),
						att = get.attitude(player, target),
						hs = target.countCards("hs");
					return -att / Math.sqrt(hs + 0.1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				skill = `${event.name}_syujin`;
			player.addTempSkill(skill, { player: ["phaseBegin", "dying"] });
			player.markAuto(skill, target);
			target.addTip(`${skill}_${player.playerid}`, `表召 ${get.translation(player)}`);
		},
		global: "jsrgbiaozhao_global",
		subSkill: {
			global: {
				mod: {
					cardUsableTarget(card, player, target) {
						if (player == target) {
							return;
						}
						if (
							game.hasPlayer(current => {
								return current.getStorage("jsrgbiaozhao_syujin").includes(target);
							})
						) {
							return true;
						}
					},
				},
			},
			syujin: {
				charlotte: true,
				onremove(player, skill) {
					player.getStorage(skill).forEach(current => {
						current.removeTip(`${skill}_${player.playerid}`);
					});
					player.setStorage(skill, null, true);
				},
				intro: {
					content: "你已表召$<br>其以外的角色对其使用牌无次数限制，表召角色使用的牌对你造成的伤害+1",
				},
				trigger: {
					global: "useCard",
				},
				filter(event, player) {
					return player.getStorage("jsrgbiaozhao_syujin").includes(event.player);
				},
				async cost(event, trigger, player) {
					const id = player.playerid,
						map = trigger.customArgs;
					map[id] ??= {};
					if (typeof map[id].extraDamage != "number") {
						map[id].extraDamage = 0;
					}
					map[id].extraDamage++;
				},
			},
		},
	},
	jsrgyechou: {
		trigger: { player: "die" },
		forceDie: true,
		direct: true,
		skillAnimation: true,
		animationColor: "wood",
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseTarget(get.prompt2("jsrgyechou"), lib.filter.notMe)
				.set("ai", target => {
					let player = _status.event.player;
					return -get.attitude(player, target);
				})
				.forResult();
			// step 1
			if (result.bool) {
				let target = result.targets[0];
				player.logSkill("jsrgyechou", target);
				target.addSkill("jsrgyechou_effect");
				target.addMark("jsrgyechou_effect", 1, false);
			}
		},
		subSkill: {
			effect: {
				trigger: {
					player: "damageBegin3",
				},
				filter(event, player) {
					return event.num >= player.getHp();
				},
				forced: true,
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					trigger.num *= 2 * player.countMark("jsrgyechou_effect");
				},
				mark: true,
				marktext: "仇",
				intro: {
					content: "当你受到伤害值不小于体力值的伤害时，此伤害翻&倍",
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "damage")) {
								if (player.hasSkillTag("jueqing", false, target)) {
									return [1, -2];
								}
								if (target.hp == 1) {
									return 2;
								}
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	jsrg_xugong: "承许贡",
	jsrg_xugong_prefix: "承",
	jsrgbiaozhao: "表召",
	jsrgbiaozhao_info: "准备阶段，你可以选择一名其他角色。直到你的下回合开始时或你进入濒死时，其以外的角色对其使用牌无次数限制，且其对你使用的牌造成的伤害+1。",
	jsrgyechou: "业仇",
	jsrgyechou_info: "当你死亡时，你可以令一名其他角色获得如下效果：当其受到伤害值不小于其体力值的伤害时，其令此伤害翻倍。",
};

export const characterTitle = {
	jsrg_xugong: "独计击流",
};

export const rank = "c";

export const rarity = "rare";
