import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sxrmzhaduo"],
	},
};

export const skill = {
	//嗔赵云
	sxrmzhaduo: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return (
				game.countPlayer(current => {
					return player != current && current.hasGainableCards(player, "he");
				}) >= 2
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget: 2,
					filterTarget(card, player, target) {
						return player != target && target.hasGainableCards(player, "he");
					},
					ai(target) {
						const player = get.player();
						const eff1 = get.effect(target, { name: "shunshou_copy2" }, player, player);
						if (!ui.selected.targets.length) {
							return (
								eff1 +
								get.effect(target, { name: "sha" }, player, player) +
								target.getSkills(null, false, false).filter(skill => {
									const info = get.info(skill);
									return info?.ai && (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend);
								}).length *
									3
							);
						}
						const target1 = ui.selected.targets[0];
						return (
							eff1 +
							get.effect(player, { name: "juedou" }, target, player) +
							target1.getSkills(null, false, false).filter(skill => {
								const info = get.info(skill);
								return info?.ai && (info.ai.maixie || info.ai.maixie_hp || info.ai.maixie_defend);
							}).length *
								3
						);
					},
				})
				.set("targetprompt", ["出杀对象", "决斗对象"])
				.set("multitarget", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const [target1, target2] = event.targets;
			await player.gainMultiple(event.targets, "he");
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			const juedou = get.autoViewAs({ name: "juedou", isCard: true });
			if (player.canUse(sha, target1, false)) {
				const skills1 = target2.getSkills(null, false, false);
				player.addAdditionalSkill(event.name, skills1);
				await player.useCard(sha, target1, false);
				player.removeAdditionalSkill(event.name);
				if (target2.canUse(juedou, player, false)) {
					const skills1 = target1.getSkills(null, false, false);
					player.addAdditionalSkill(event.name, skills1);
					await target2.useCard(juedou, player, false);
					player.removeAdditionalSkill(event.name);
				}
			}
		},
	},
};

export const translate = {
	sxrm_zhaoyun: "嗔赵云",
	sxrm_zhaoyun_prefix: "嗔",
	sxrmzhaduo: "诈夺",
	sxrmzhaduo_info: "结束阶段，你可以获得两名其他角色各一张牌，视为对其中一名角色使用一张【杀】，然后另一名角色视为对你使用一张【决斗】；在和其中一名角色的结算过程中，你视为拥有另一名角色的所有技能。",
};

export const characterTitle = {
	sxrm_zhaoyun: "坐收渔利",
};

export const rank = "ap";

export const rarity = "legend";
