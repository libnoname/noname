import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_fanyufeng: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olzhuoyue", "olqiaowu"],
		names: "樊|玉凤",
	},
};

export const skill = {
	//Ol樊氏
	olzhuoyue: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return !get.is.damageCard(event.card) && !event.card.storage?.olzhuoyue && game.hasPlayer(target => target.hasUseTarget({ name: "jiu", isCard: true }));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.hasUseTarget({ name: "jiu", isCard: true });
				})
				.set("ai", target => get.effect(target, { name: "jiu", isCard: true }, target, get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.chooseUseTarget(get.autoViewAs({ name: "jiu", isCard: true, storage: { olzhuoyue: true } }), true);
		},
		group: ["olzhuoyue_tao"],
		subSkill: {
			tao: {
				audio: "olzhuoyue",
				trigger: { global: "useCardToTargeted" },
				filter(event, player) {
					return get.is.damageCard(event.card) && event.target.hasSkill("jiu") && event.target.hasUseTarget({ name: "tao", isCard: true }, false, false);
				},
				logTarget: "target",
				prompt2(event, player) {
					return `移除其【酒】状态并令其视为使用【桃】`;
				},
				async content(event, trigger, player) {
					const { target } = trigger;
					game.broadcastAll(function (player) {
						player.removeSkill("jiu");
					}, target);
					game.addVideo("jiuNode", target, false);
					await target.chooseUseTarget({ name: "tao", isCard: true, storage: { olzhuoyue: true } }, true, false);
				},
			},
		},
	},
	olqiaowu: {
		audio: 2,
		usable: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const names = ["sha", "shan"].removeArray(player.getStorage("olqiaowu_used"));
			return names.includes(event.card.name) && lib.skill.olqiaowu.logTarget(event, player).length > 0;
		},
		logTarget(event, player) {
			return game.filterPlayer(target => target.hasSkill("jiu"));
		},
		check(event, player) {
			return lib.skill.olqiaowu.logTarget(event, player).some(target => get.attitude(player, target) > 0);
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, trigger.card.name);
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const result = await target
					.chooseToUse({
						prompt: "俏舞：是否使用一张【杀】？",
						filterCard(card, player, event) {
							if (get.name(card) != "sha") {
								return false;
							}
							return lib.filter.filterCard.call(this, card, player, event);
						},
					})
					.set("complexSelect", true)
					.set("targetRequired", true)
					.forResult();
				if (!result?.bool) {
					await target.draw();
				}
			});
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已触发：$",
				},
			},
		},
	},
};

export const translate = {
	ol_fanyufeng: "OL樊氏",
	ol_fanyufeng_prefix: "OL",
	olzhuoyue: "酌乐",
	olzhuoyue_info: "①当你不因此技能成为非伤害牌的目标后，你可令一名角色视为使用【酒】。②处于【酒】状态的角色成为伤害牌的目标后，你可移除其【酒】状态并令其视为使用【桃】。",
	olqiaowu: "俏舞",
	olqiaowu_info: "每回合各限一次，当你使用的【杀】或【闪】结算完毕后，你可令所有处于【酒】状态的角色使用一张【杀】，若其未使用则摸一张牌。",
};

export const characterTitle = {
	ol_fanyufeng: "红鸾寡宿",
};
