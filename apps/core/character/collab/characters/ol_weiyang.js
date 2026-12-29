import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_weiyang: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olweiyang"],
	},
};

export const skill = {
	olweiyang: {
		audio: true,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCard(card => lib.filter.cardDiscardable(card, player), "he")) {
				return false;
			}
			return game.hasPlayer(target => target.isDamaged());
		},
		filterCard(card, player) {
			if (!lib.filter.cardDiscardable(card, player)) {
				return false;
			}
			return !ui.selected.cards?.some(cardx => get.type2(card) === get.type2(cardx));
		},
		selectCard: [1, Infinity],
		position: "he",
		complexCard: true,
		check(card) {
			var player = _status.event.player;
			var count = game.filterPlayer(function (current) {
				return current.isDamaged() && get.attitude(player, current) > 2;
			}).length;
			if (ui.selected.cards.length >= count) {
				return -1;
			}
			return 8 - get.value(card);
		},
		filterTarget(card, player, target) {
			return target.isDamaged();
		},
		selectTarget() {
			return ui.selected.cards.length;
		},
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			await target.recover();
		},
		ai: {
			order: 6,
			result: {
				player(player, target) {
					return get.recoverEffect(target, player, player);
				},
			},
		},
	},
};

export const translate = {
	ol_weiyang: "未羊",
	olweiyang: "未羊",
	olweiyang_info: "出牌阶段限一次，你可以弃置任意张不同类型的牌，然后令至多等量角色回复1点体力。",
	"#olweiyang": "共享绵泽，同甘共苦。",
	"#ol_weiyang:die": "看不到青草翠绿时……",
};

export const characterTitle = {
	ol_weiyang: "十二生肖",
};

export const rank = "ap";

export const rarity = "legend";
