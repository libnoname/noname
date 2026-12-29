import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhuran: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["oldanshou"],
	},
};

export const skill = {
	//OL界朱然 by WeiqiaoCode
	oldanshou: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("he") && lib.skill.oldanshou.getChoices(player).length > 0;
		},
		getChoices(player) {
			const used = player.getStorage("oldanshou_used");
			const choices = [];
			if (!used.includes(1) && game.hasPlayer(target => target.hasDiscardableCards(player, "he"))) {
				choices.push(["弃置其一张牌", 1]);
			}
			if (!used.includes(2) && game.hasPlayer(target => target != player && target.hasGainableCards(player, "he"))) {
				choices.push(["获得其一张牌", 2]);
			}
			if (!used.includes(3)) {
				choices.push(["对其造成1点伤害", 3]);
			}
			if (!used.includes(4)) {
				choices.push(["你与其各摸两张牌", 4]);
			}
			return choices;
		},
		async content(event, trigger, player) {
			const choices = lib.skill.oldanshou.getChoices(player);
			if (!choices.length) {
				return;
			}
			const controls = choices.map(choice => choice[0]);
			const controlResult = await player
				.chooseControl(controls)
				.set("prompt", "胆守：请选择一项")
				.set("ai", () => get.event().controls[0])
				.forResult();
			const choice = choices.find(item => item[0] == controlResult.control);
			if (!choice) {
				return;
			}
			const index = choice[1];
			const targetResult = await player
				.chooseTarget("胆守：请选择一名角色", true, (card, player, target) => {
					const index = get.event().index;
					if (index == 1) {
						return target.hasDiscardableCards(player, "he");
					}
					if (index == 2) {
						return target != player && target.hasGainableCards(player, "he");
					}
					return true;
				})
				.set("index", index)
				.set("ai", target => {
					const player = get.player();
					const index = get.event().index;
					if (index == 1) {
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					}
					if (index == 2) {
						return get.attitude(player, target) < 0 ? 6 : 3;
					}
					if (index == 3) {
						return get.damageEffect(target, player, player);
					}
					return get.attitude(player, target);
				})
				.forResult();
			if (!targetResult.bool || !targetResult.targets?.length) {
				return;
			}
			const target = targetResult.targets[0];
			player.addTempSkill("oldanshou_used", "phaseUseEnd");
			player.markAuto("oldanshou_used", [index]);
			player.line(target);
			if (index == 1) {
				await player.discardPlayerCard(target, "he", true);
			} else if (index == 2) {
				await player.gainPlayerCard(target, "he", true);
			} else if (index == 3) {
				await target.damage(player);
			} else {
				await player.draw(2);
				if (target.isIn()) {
					await target.draw(2);
				}
			}
			const num = Math.min(index, player.countCards("he"));
			if (num > 0) {
				await player.chooseToDiscard(num, "he", true);
			}
		},
		ai: {
			order: 6,
			result: { player: 1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	ol_zhuran: "OL界朱然",
	ol_zhuran_prefix: "OL界",
	oldanshou: "胆守",
	oldanshou_info: "出牌阶段每项限一次，若你有牌，你可以选择一名角色执行以下一项：1.你弃置其一张牌；2.你获得其一张牌；3.你对其造成1点伤害；4.你与其各摸两张牌。然后你弃置本次执行序号数张牌（不足则全弃）。",
};

export const characterTitle = {
	ol_zhuran: "不动之督",
};
