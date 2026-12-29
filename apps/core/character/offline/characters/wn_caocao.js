import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		isZhugong: true,
		skills: ["wn_dingluan", "wn_zhuijiang"],
	},
};

export const skill = {
	//曹操
	wn_dingluan: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			await player.loseHp();
			const card = new lib.element.VCard({ name: "dajunyajing", isCard: true });
			const target = event.target;
			const result = player.canUse(card, target)
				? await target
						.chooseControl()
						.set("choiceList", [`令${get.translation(player)}视为对你使用一张【大军压境】`, "令你武将牌上的所有技能失效直到你下个回合结束"])
						.set("prompt", "定乱：请选择一项")
						.set("ai", () => {
							const player = get.player();
							const targets = game.countPlayer(current => current !== player && get.attitude(player, current) < 0);
							if (targets.length >= player.hp) {
								return 1;
							}
							return Math.random() > 0.7 ? 1 : 0;
						})
						.forResult()
				: {
						index: 1,
					};
			if (result.index === 0) {
				await player.useCard(card, target);
			} else {
				target.addTempSkill("wn_dingluan_blocker", { player: "phaseAfter" });
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (player.hp <= 2) {
						return 0;
					}
					return -4;
				},
			},
		},
		subSkill: {
			blocker: {
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
				},
				charlotte: true,
				locked: true,
				skillBlocker(skill, player) {
					const skills = player.getStockSkills(true, true);
					const info = get.info(skill);
					return info && !info.charlotte && !info.persevereSkill && skills.includes(skill);
				},
				mark: true,
				marktext: '<span style="text-decoration: line-through;">乱</span>',
				intro: {
					content(list, player, skill) {
						const storage = player.getSkills(null, false, false).filter(i => lib.skill.wn_dingluan_blocker.skillBlocker(i, player));
						if (storage.length) {
							return `失效技能：${get.translation(storage)}`;
						}
						return "无失效技能";
					},
				},
			},
		},
	},
	wn_zhuijiang: {
		trigger: {
			global: "die",
		},
		filter(event, player) {
			return player.hasZhuSkill("wn_zhuijiang") && game.hasPlayer(current => current.group === "wei");
		},
		zhuSkill: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill, trigger.player), (card, player, target) => target.group === "wei")
				.set("ai", () => Math.random())
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			game.broadcastAll(
				(target1, target2) => {
					game.swapSeat(target1, target2);
				},
				target,
				trigger.player
			);
		},
	},
};

export const translate = {
	wn_caocao: "渭南曹操",
	wn_caocao_prefix: "渭南",
	wn_dingluan: "定乱",
	wn_dingluan_info: "出牌阶段限一次，你可以失去1点体力，令一名其他角色选择一项：1.你视为对其使用一张【大军压境】；2.其武将牌上的技能失效直到其回合结束。",
	wn_zhuijiang: "遣将",
	wn_zhuijiang_info: "主公技，一名角色死亡后，你可以令一名魏势力角色与其交换座次。",
};

export const characterTitle = {
	//谁拿的普通许褚的皮肤来当做神许褚的插画？现在神许褚已经有新的皮肤了 渭南版称号猛虎战骊
	wn_caocao: "乱世的奸雄",
};

export const rank = "bp";

export const rarity = "rare";
