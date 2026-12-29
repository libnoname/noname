import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_liuxie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdtianming", "stdmizhao", "stdzhongyan"],
		isZhugong: true,
	},
};

export const skill = {
	//刘协
	stdtianming: {
		audio: "tianming",
		inherit: "tianming",
		check(event, player) {
			const hs = player.getCards("h");
			if (hs.length <= 2 && hs.some(card => ["shan", "tao"].includes(card.name))) {
				return false;
			}
			return player.countCards("he") <= 3;
		},
		filter(event, player) {
			return event.card.name == "sha" && player.countCards("he");
		},
		async content(event, trigger, player) {
			if (player.countCards("he")) {
				await player.modedDiscard(player.getCards("he"));
			}
			await player.draw(2);
			const target = game.findPlayer(current => current.isMaxHp(true));
			if (target?.countCards("he") && player != target) {
				const result = await target
					.chooseBool(get.prompt(event.name), `弃置所有牌然后摸两张牌？`)
					.set("choice", target.countCards("he") <= 3)
					.forResult();
				if (result?.bool) {
					await target.modedDiscard(target.getCards("he"));
					await target.draw(2);
				}
			}
		},
	},
	stdmizhao: {
		audio: "mizhao",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("h") && game.countPlayer(current => player != current) > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), 2, lib.filter.notMe)
				.set("targetprompt", ["传诏对象", "讨伐对象"])
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (ui.selected.targets.length) {
						const target1 = ui.selected.targets[0];
						const targets = game.filterPlayer(current => player != current && current != target1 && get.effect(current, { name: "losehp" }, player, target1, player) > 0);
						if (targets.length) {
							return get.effect(target, { name: "losehp" }, player, target1, player);
						}
					}
					return att;
				})
				.set("multitarget", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			player.line2(targets);
			const [target1, target2] = targets;
			if (player.countCards("he")) {
				await player.give(player.getCards("he"), target1);
			}
			const result = await target1
				.chooseBool(get.prompt(event.name), `与${get.translation(target2)}各失去1点体力？`)
				.set("choice", get.effect(target1, { name: "losehp" }, player, target1, player) + get.effect(target2, { name: "losehp" }, player, target1, player) > 0)
				.forResult();
			if (!result?.bool) {
				return;
			}
			for (const target of targets.sortBySeat()) {
				await target.loseHp();
			}
		},
	},
	stdzhongyan: {
		trigger: { global: "die" },
		filter(event, player) {
			return event.player.group == "qun" && player.isDamaged();
		},
		zhuSkill: true,
		frequent: true,
		async content(event, trigger, player) {
			await player.recover();
		},
	},
};

export const translate = {
	std_liuxie: "标刘协",
	std_liuxie_prefix: "标",
	stdtianming: "天命",
	stdtianming_info: "当你成为【杀】的目标后，你可以弃置所有牌并摸两张牌（无牌则不弃），然后体力值唯一最大的其他角色也可以如此做。",
	stdmizhao: "密诏",
	stdmizhao_info: "结束阶段，你可以将所有牌交给一名其他角色并选择另一名角色，然后前者可与后者各失去1点体力。",
	stdzhongyan: "终焉",
	stdzhongyan_info: "主公技，其他群势力角色死亡时，你可以回复1点体力。",
};

export const characterTitle = {
	std_liuxie: "汉末龙裔",
};

export const rank = "b";

export const rarity = "rare";
