import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_caoanmin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["nskuishe"],
	},
};

export const skill = {
	//曹安民
	nskuishe: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cardResult = await player
				.choosePlayerCard({
					target,
					position: "he",
					forced: true,
					ai(button) {
						return get.buttonValue(button);
					},
				})
				.forResult();
			if (!cardResult.bool || !cardResult.cards?.length) {
				return;
			}
			const card = cardResult.cards[0];
			const targetResult = await player
				.chooseTarget({
					prompt: `将${get.translation(target)}的${get.position(card) === "h" && !player.hasSkillTag("viewHandcard", null, target, true) ? "手牌" : get.translation(card)}交给一名角色`,
					filterTarget(card, player, target) {
						return target !== _status.event.getParent()?.target;
					},
					forced: true,
					ai(target) {
						const att = get.attitude(_status.event.player, target);
						if (_status.event.du) {
							return target.hasSkillTag("nodu") ? 0 : -att;
						}
						if (target.hasSkillTag("nogain")) {
							return 0.1;
						}
						if (att > 0) {
							return att + Math.max(0, 5 - target.countCards("h"));
						}
						return att;
					},
				})
				.set("du", card.name === "du")
				.forResult();
			if (!targetResult.bool || !targetResult.targets?.length) {
				return;
			}
			const target2 = targetResult.targets[0];
			target.line(target2, "green");
			const gainEvent = target2.gain({
				cards: [card],
				source: target,
				animate: "giveAuto",
			});
			gainEvent.giver = player;
			await gainEvent;
			await target
				.chooseToUse({
					prompt: `是否对${get.translation(player)}使用一张杀？`,
					filterCard: (card, player, event) => get.name(card) === "sha" && lib.filter.filterCard(card, player, event),
				})
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", (card, player, target) => (target === _status.event.sourcex || ui.selected.targets.includes(_status.event.sourcex)) && lib.filter.filterTarget(card, player, target))
				.set("sourcex", player);
		},
		ai: {
			order: 6,
			expose: 0.2,
			result: {
				target: -1.5,
				player(player, target) {
					if (!target.canUse("sha", player)) {
						return 0;
					}
					if (target.countCards("h") === 1) {
						return 0.1;
					}
					if (player.hasShan()) {
						return -0.5;
					}
					if (player.hp <= 1) {
						return -2;
					}
					if (player.hp <= 2) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ns_caoanmin: "战役篇曹安民",
	ns_caoanmin_prefix: "战役篇",
	nskuishe: "窥舍",
	nskuishe_info: "出牌阶段限一次，你可以选择一名其他角色A的一张牌，并将此牌交给不为A的一名角色。然后A可以对你使用一张【杀】。",
};

export const characterTitle = {
	ns_caoanmin: "瓢取祸水",
};

export const rank = "c";

export const rarity = "junk";
