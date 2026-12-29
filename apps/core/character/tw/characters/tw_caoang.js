import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_caoang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twxiaolian"],
	},
};

export const skill = {
	twxiaolian: {
		trigger: { global: "useCardToTarget" },
		logTarget: "target",
		filter(event, player) {
			return event.card && event.card.name === "sha" && event.player !== player && event.targets.length === 1 && event.targets[0] !== player;
		},
		check(event, player) {
			return get.effect(event.targets[0], event.card, event.player, player) <= get.effect(player, event.card, event.player, player);
		},
		async content(event, trigger, player) {
			trigger.getParent().twxiaolian = trigger.targets[0];
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets2.length = 0;
			trigger.targets.push(player);
		},
		group: "twxiaolian_damage",
		subSkill: {
			distance: {
				sub: true,
				charlotte: true,
				init(player, skill) {
					if (!player.storage[skill]) {
						player.storage[skill] = [];
					}
				},
				mark: true,
				marktext: "马",
				intro: {
					content: "cards",
					onunmark: "throw",
				},
				mod: {
					globalTo(from, to, distance) {
						if (from !== to && to.storage.twxiaolian_distance) {
							return distance + to.storage.twxiaolian_distance.length;
						}
					},
				},
			},
			damage: {
				sub: true,
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.getParent(2).twxiaolian !== undefined;
				},
				async cost(event, trigger, player) {
					const target = trigger.getParent(2).twxiaolian;
					const result = await player
						.chooseCard({
							prompt: `是否将一张牌当做【马】置于${get.translation(target)}的武将牌旁？`,
							position: "he",
							ai: card => {
								if (get.attitude(_status.event.player, _status.event.getParent("twxiaolian_damage").target) > 2) {
									return 7 - get.value(card);
								}
								return 0;
							},
						})
						.forResult();
					event.result = {
						...result,
						targets: [target],
					};
				},
				async content(event, trigger, player) {
					const target = trigger.getParent(2).twxiaolian;
					const lose = player.lose({
						cards: event.cards,
						position: ui.special,
						toStorage: true,
					});
					target.addSkill("twxiaolian_distance");
					target.storage.twxiaolian_distance.addArray(event.cards);
					target.markSkill("twxiaolian_distance");
					await lose;
				},
			},
		},
	},
};

export const translate = {
	tw_caoang: "TW曹昂",
	tw_caoang_prefix: "TW",
	twxiaolian: "孝廉",
	twxiaolian_info: "当一名其他角色使用【杀】指定另一名其他角色为目标时，你可以将此【杀】的目标改为你。若如此做，当你受到此【杀】的伤害后，你可以将一张牌置于此【杀】原目标的武将牌旁，称为“马”，且令其获得如下效果：其他角色计算至其的距离+X（X为其武将牌旁的“马”数）。",
};

export const characterTitle = {
	tw_caoang: "舍身救父",
};

export const rank = "bp";

export const rarity = "epic";
