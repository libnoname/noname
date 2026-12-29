import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zoushi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["rehuoshui", "reqingcheng"],
		names: "邹|null",
		dieAudios: ["zoushi"],
	},
};

export const skill = {
	rehuoshui: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const num = Math.min(game.countPlayer() - 1, Math.max(1, player.getDamagedHp()));
			let prompt2;
			if (num > 1) {
				const descriptions = ["第一名角色的非锁定技失效直到回合结束", "；第二名角色交给你一张手牌", "；第三名及之后角色弃置装备区内的所有牌"];
				prompt2 = `选择至多${get.cnNumber(num)}名其他角色。${descriptions.slice(0, Math.min(3, num)).join("")}。`;
			} else {
				prompt2 = "令一名其他角色的非锁定技本回合内失效";
			}
			event.result = await player
				.chooseTarget({
					selectTarget: [1, num],
					prompt: get.prompt("rehuoshui"),
					prompt2,
					filterTarget: lib.filter.notMe,
					ai: target => {
						let attitude = -get.attitude(player, target);
						if (attitude <= 0) {
							return 0;
						}
						if (target.hasSkillTag("maixie") || target.hasSkill("maixie_hp") || target.hasSkill("maixie_defed")) {
							attitude *= 3;
						}
						return attitude / get.threaten(target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			targets[0].addTempSkill("fengyin");
			if (targets[1]?.hasCards("h")) {
				const result = await targets[1]
					.chooseCard({
						position: "h",
						forced: true,
						prompt: `交给${get.translation(player)}一张手牌`,
					})
					.forResult();
				if (result.bool && result.cards?.length) {
					await targets[1].give(result.cards, player);
				}
			}
			for (const target of targets.slice(2)) {
				const equipCount = target.countCards("e");
				if (equipCount > 0) {
					await target.chooseToDiscard({
						position: "e",
						forced: true,
						selectCard: equipCount,
					});
				}
			}
			await game.delayx();
		},
	},
	reqingcheng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.reqingcheng.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasSex("male") && target.countCards("h") <= player.countCards("h");
		},
		async content(event, trigger, player) {
			await player.swapHandcards(event.target);
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (target.hasCards("h")) {
						return -Math.max(get.value(target.getCards("h"), player) - get.value(player.getCards("h"), player), 0);
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	re_zoushi: "邹氏",
	rehuoshui: "祸水",
	rehuoshui_info: "准备阶段，你可以选择至多X名其他角色（X为你已损失的体力值且至少为1）。你令这些角色中第一名角色的非锁定技失效直到回合结束；第二名角色交给你一张手牌；第三名及之后角色弃置装备区内的所有牌。",
	reqingcheng: "倾城",
	reqingcheng_info: "出牌阶段限一次，你可以与一名手牌数不大于你的男性角色交换手牌。",
	"#rehuoshui1": "走不动了嘛？",
	"#rehuoshui2": "别走了，再玩一会儿嘛。",
	"#reqingcheng1": "我和你们真是投缘呐。",
	"#reqingcheng2": "哼，眼睛都直了呀。",
};

export const characterTitle = {
	re_zoushi: "惑心之魅",
};

export const rank = "bm";

export const rarity = "junk";
