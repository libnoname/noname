import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yoshino: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["yoshino_jueyi"],
		names: "吉野|晴彦",
	},
};

export const skill = {
	//吉野晴彦
	yoshino_jueyi: {
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt2(event.skill))
				.set("ai", function (target) {
					let player = _status.event.player;
					if (get.damageEffect(target, player, player) < 0) {
						return 0;
					}
					let att = get.attitude(player, target);
					if (att > 0) {
						return 0;
					}
					if (att == 0) {
						return 0.1;
					}
					let eff = 0;
					let hs = player.getCards("h");
					for (let i = 0; i < hs.length; i++) {
						if (player.canUse(hs[i], target)) {
							let eff2 = get.effect(target, hs[i], player, player);
							if (eff2 > 0) {
								eff += eff2;
							}
						}
					}
					return -att / (1 + eff);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.draw();
			let result;
			do {
				result = await player.chooseToPSS(target).forResult();
			} while (result.tie);
			if (result.bool) {
				await target.damage();
			} else {
				target.addTempSkill("yoshino_fail", "phaseUseEnd");
			}
		},
	},
	yoshino_fail: {
		mod: {
			targetEnabled(card, player, target) {
				if (player == _status.currentPhase) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	key_yoshino: "吉野晴彦",
	yoshino_jueyi: "决义",
	yoshino_jueyi_info: "出牌阶段开始时，你可以选择一名其他角色。你摸一张牌并与其猜拳（平局则重来）。若你赢，你对其造成1点伤害。若你没赢，你本阶段内使用牌时不能指定其为目标。",
};

export const rank = "b";

export const rarity = "rare";
