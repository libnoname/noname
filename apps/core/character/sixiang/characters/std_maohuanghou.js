import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_maohuanghou: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["stddechong", "stdyinzu"],
		names: "毛|null",
	},
};

export const skill = {
	//毛皇后
	stddechong: {
		trigger: { global: "phaseZhunbeiBegin" },
		filter(event, player) {
			return event.player != player && player.countCards("he");
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseCard(
					get.prompt2(event.skill, trigger.player),
					"he",
					[1, Infinity],
					(card, player) => {
						const target = get.event().getTrigger().player;
						return lib.filter.canBeGained(card, target, player);
					},
					"allowChooseAll"
				)
				.set("ai", card => {
					const player = get.player(),
						target = get.event().getTrigger().player,
						att = get.attitude(player, target);
					if (att <= 0) {
						const num = target.countCards("h", card => !target.hasValueTarget(card));
						if (num >= target.hp) {
							return 6 - get.value(card);
						}
						return 0;
					}
					if (att > 0) {
						return target.getUseValue(card) - 2;
					}
				})
				.forResult();
			if (result?.cards?.length) {
				event.result = {
					bool: true,
					targets: [trigger.player],
					cost_data: result.cards,
				};
			}
		},
		async content(event, trigger, player) {
			const cards = event.cost_data,
				target = event.targets[0];
			await player.give(cards, target);
			player
				.when({ global: "phaseDiscardBegin" })
				.filter(evt => evt.player == target)
				.step(async (event, trigger, player) => {
					if (trigger.stddechong) {
						return;
					}
					trigger.set("stddechong", true);
					const target = trigger.player;
					if (target.countCards("h") >= target.hp) {
						const result = await player
							.chooseBool(`得宠：是否对${get.translation(target)}造成1点伤害`)
							.set("choice", get.damageEffect(target, player, player) > 0)
							.forResult();
						if (result?.bool) {
							await target.damage();
						}
					}
				});
		},
	},
	stdyinzu: {
		locked: true,
		global: ["stdyinzu_global"],
		subSkill: {
			global: {
				charlotte: true,
				mod: {
					attackRange(player, num) {
						const count = game.countPlayer(current => current.hasSkill("stdyinzu"));
						if (!count) {
							return;
						}
						const sub = player.countCards("h") - player.hp;
						if (sub > 0) {
							return num + count;
						}
						return num - count;
					},
				},
			},
		},
	},
};

export const translate = {
	std_maohuanghou: "标毛皇后",
	std_maohuanghou_prefix: "标",
	stddechong: "得宠",
	stdyinzu: "荫族",
	stddechong_info: "其他角色的准备阶段，你可以交给其至少一张牌，若如此做，其下个弃牌阶段开始时，若其手牌数不小于体力值，你可以对其造成1点伤害。",
	stdyinzu_info: "锁定技，手牌数大于体力值的角色的攻击范围+1；手牌数不大于体力值的角色的攻击范围-1。",
};

export const characterTitle = {
	std_maohuanghou: "明悼皇后",
};

export const rank = "bm";

export const rarity = "rare";
