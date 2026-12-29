import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jsrgyansha", "jsrgqingping"],
	},
};

export const skill = {
	//刘表
	jsrgyansha: {
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "你可以选择任意名角色，视为对这些角色使用【五谷丰登】，然后未被选择的角色依次可以将一张装备牌当作【杀】对目标角色使用。", [1, Infinity], (card, player, target) => {
					return player.canUse({ name: "wugu", isCard: true }, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.slice(0).sortBySeat();
			await player.useCard({ name: "wugu", isCard: true }, targets);
			const players = game.filterPlayer(current => !targets.includes(current)).sortBySeat();
			for (const current of players) {
				const aliveTargets = targets.filter(current => current.isIn());
				if (!aliveTargets.length) {
					break;
				}
				// if (
				// 	current.isIn() &&
				// 	(current.countCards("e") > 0 ||
				// 		current.hasCard(card => {
				// 			if (_status.connectMode) {
				// 				return true;
				// 			}
				// 			return get.type(card) === "trick";
				// 		}, "hs"))
				// ) {
				// }
				const result = await current
					.chooseCardTarget({
						prompt: `是否将一张装备牌当作【杀】对${get.translation(targets)}${targets.length > 1 ? "中的一名角色" : ""}使用？`,
						position: "hes",
						filterCard(card) {
							return get.type(card) === "equip";
						},
						filterTarget(card, player, target) {
							if (!get.event().targets.includes(target)) {
								return false;
							}
							card = get.autoViewAs({ name: "sha" }, ui.selected.cards);
							return player.canUse(card, target, false);
						},
						ai1(card) {
							return 7 - get.value(card);
						},
						ai2(target) {
							const player = get.player(),
								card = get.autoViewAs({ name: "sha" }, ui.selected.cards);
							return get.effect(target, card, player, player);
						},
						targets: aliveTargets,
					})
					.forResult();
				if (result.bool) {
					await current.useCard(get.autoViewAs({ name: "sha" }, result.cards), result.cards, result.targets);
				}
			}
		},
	},
	jsrgqingping: {
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			const targets = game.filterPlayer(current => player.inRange(current)),
				hs = player.countCards("h");
			return targets.length > 0 && targets.every(current => current.countCards("h") <= hs);
		},
		async content(event, trigger, player) {
			await player.draw(game.countPlayer(current => player.inRange(current)));
		},
	},
};

export const translate = {
	jsrg_liubiao: "衰刘表",
	jsrg_liubiao_prefix: "衰",
	jsrgyansha: "宴杀",
	jsrgyansha_info: "准备阶段，你可以视为对任意名角色使用【五谷丰登】。此牌结算结束后，所有非目标角色可以依次将一张装备牌当作【杀】对其中一名目标角色使用。",
	jsrgqingping: "清平",
	jsrgqingping_info: "结束阶段，若你攻击范围内的角色均有手牌且手牌数均不大于你，则你可以摸等同于这些角色数的牌。",
};

export const characterTitle = {
	jsrg_liubiao: "单骑入荆",
};

export const rank = "a";

export const rarity = "legend";
