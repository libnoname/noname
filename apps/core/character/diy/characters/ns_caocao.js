import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["nscaiyi", "nsgefa", "nshaoling"],
	},
};

export const skill = {
	nshaoling: {
		skillAnimation: true,
		animationColor: "water",
		limited: true,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return target !== player;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			let targets = game
				.filterPlayer(cur => {
					return cur !== player && cur !== target;
				})
				.sortBySeat();
			while (targets.length) {
				const current = targets.shift();
				if (target.isAlive() && current.countCards("he")) {
					const result = await current
						.chooseToUse({ name: "sha" }, target, -1, "号令")
						.set("prompt2", "选择一项：1. 对" + get.translation(target) + "使用一张【杀】；2. 取消并交给" + get.translation(player) + "一张牌，然后其视为对你使用一张【杀】")
						.forResult();
					if (result.bool) {
						continue;
					}
					if (current.countCards("he")) {
						const { cards } = await current.chooseCard("he", true, "交给" + get.translation(player) + "一张牌").forResult();
						if (cards) {
							await current.give(cards, player);
						}
					}
					await player.useCard({ name: "sha" }, current, false);
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					var players = game.filterPlayer();
					if (player.hp > 1) {
						if (game.phaseNumber < game.players.length) {
							return 0;
						}
						if (player.hasUnknown()) {
							return 0;
						}
					}
					var effect = 0;
					for (var i = 0; i < players.length; i++) {
						if (players[i] != target && players[i] != player && players[i].countCards("he")) {
							effect += get.effect(target, { name: "sha" }, players[i], target);
						}
					}
					return effect;
				},
			},
		},
	},
	nsgefa: {
		enable: "chooseToUse",
		filter(event, player) {
			return player.hp <= 0;
		},
		filterCard: { suit: "club" },
		position: "hse",
		viewAs: { name: "tao" },
		prompt: "将一张梅花牌当桃使用",
		check(card) {
			return 15 - get.value(card);
		},
		ai: {
			skillTagFilter(player) {
				return player.countCards("hes", { suit: "club" }) > 0;
			},
			threaten: 1.5,
			save: true,
			respondTao: true,
		},
	},
	nscaiyi: {
		trigger: { global: "drawAfter" },
		check(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			if (get.effect(event.player, { name: "sha" }, player, player) <= 0) {
				return false;
			}
			if (get.effect(player, { name: "sha" }, event.player, player) >= 0) {
				return true;
			}
			return player.hasShan() && player.hp >= event.player.hp;
		},
		filter(event, player) {
			return player != event.player && Array.isArray(event.result) && event.result.length > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.viewCards(get.translation(trigger.player) + "摸到的牌", trigger.result);
			if (!event.isMine()) {
				await game.delayx();
			}
			const list = [];
			for (const card of trigger.result) {
				if (card.name == "sha") {
					list.push(card);
				}
			}
			if (list.length) {
				await player.useCard({ name: "sha" }, trigger.player);
			} else {
				await trigger.player.useCard({ name: "sha" }, player);
			}
		},
	},
};

export const translate = {
	ns_caocao: "曹操",
	nscaiyi: "猜疑",
	nscaiyi_info: "其他角色摸牌后，你可以观看其摸到的牌，若其中有【杀】，则视为你对其使用一张【杀】，若其中没有【杀】，则视为其对你使用一张【杀】（计入出【杀】次数）。",
	nsgefa: "割发",
	nsgefa_info: "当你的体力值等于0或更低时，你可以将任意一张♣牌当【桃】使用。",
	nshaoling: "号令",
	nshaoling_info: "限定技，出牌阶段，你可以指定一名其他角色，令除其外所有其他角色选择一项：1、对该角色使用一张【杀】；2、交给你一张牌，然后视为你对其使用一张【杀】。",
};

export const characterTitle = {
	ns_caocao: "#r一瞬间丶遗忘",
};

export const rank = "bm";

export const rarity = "rare";
