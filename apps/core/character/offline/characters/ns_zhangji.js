import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zhangji: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nslulve"],
	},
};

export const skill = {
	nslulve: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("e") > 0 && current.countCards("e") <= player.countCards("he"));
		},
		filterCard() {
			if (ui.selected.targets.length) {
				return false;
			}
			return true;
		},
		position: "he",
		selectCard: [1, Infinity],
		complexSelect: true,
		complexCard: true,
		filterTarget(card, player, target) {
			return target !== player && target.countCards("e") > 0 && ui.selected.cards.length === target.countCards("e");
		},
		check(card) {
			const player = _status.event.player;
			if (game.hasPlayer(current => current !== player && current.countCards("e") > 0 && ui.selected.cards.length === current.countCards("e") && get.damageEffect(current, player, player) > 0)) {
				return 0;
			}
			switch (ui.selected.cards.length) {
				case 0:
					return 8 - get.value(card);
				case 1:
					return 6 - get.value(card);
				case 2:
					return 3 - get.value(card);
				default:
					return 0;
			}
		},
		async content(event, trigger, player) {
			event.target.damage({ nocard: true });
		},
		ai: {
			damage: true,
			order: 2,
			result: {
				target(player, target) {
					return get.damageEffect(target, player);
				},
			},
			expose: 0.3,
		},
	},
};

export const translate = {
	ns_zhangji: "SP张济",
	ns_zhangji_prefix: "SP",
	nslulve: "掳掠",
	nslulve_info: "出牌阶段限一次，你可以弃置X张牌并选择一名装备区内有牌的其他角色，然后对其造成1点伤害（X为其装备区内的牌数）。",
};

export const characterTitle = {
	ns_zhangji: "文和乱武",
};

export const rank = "bm";

export const rarity = "rare";
