import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_lingtong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["oldxuanfeng"],
		dieAudios: ["lingtong"],
	},
};

export const skill = {
	oldxuanfeng: {
		audio: "xuanfeng",
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			var evt = event.getl(player);
			return evt && evt.es && evt.es.length > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("oldxuanfeng"),
					filterTarget(card, player, target) {
						if (target == player) {
							return false;
						}
						return get.distance(player, target) <= 1 || player.canUse("sha", target, false);
					},
					ai(target) {
						if (get.distance(player, target) <= 1) {
							return get.damageEffect(target, player, player) * 2;
						} else {
							return get.effect(target, { name: "sha" }, player, player);
						}
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const distance = get.distance(player, target);
			if (distance <= 1 && player.canUse("sha", target, false)) {
				const result = await player
					.chooseControl({
						controls: ["出杀", "造成伤害"],
						ai() {
							return "造成伤害";
						},
					})
					.forResult();
				if (result.control === "出杀") {
					await player
						.useCard({
							card: get.autoViewAs({ name: "sha", isCard: true }),
							targets: [target],
							addCount: false,
						})
						.set("animate", false);
					await game.delay();
				} else {
					await target.damage();
				}
			} else if (distance <= 1) {
				await target.damage();
			} else {
				await player
					.useCard({
						card: get.autoViewAs({ name: "sha", isCard: true }),
						targets: [target],
						addCount: false,
					})
					.set("animate", false);
				await game.delay();
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip") {
						return [1, 3];
					}
				},
			},
			reverseEquip: true,
			noe: true,
		},
	},
};

export const translate = {
	old_lingtong: "旧凌统",
	old_lingtong_prefix: "旧",
	oldxuanfeng: "旋风",
	oldxuanfeng_info: "当你失去装备区里的牌后，你可以选择一项：1.视为对一名其他角色使用一张【杀】；2.对一名距离为1的角色造成1点伤害。",
};

export const characterTitle = {
	old_lingtong: "豪情烈胆",
};
