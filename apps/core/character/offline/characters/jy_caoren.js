import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jybeirong", "jyyujun"],
	},
};

export const skill = {
	// 曹仁
	jybeirong: {
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardRecastable,
		selectCard: [1, Infinity],
		check(card) {
			return 6.5 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards } = event;
			const num = cards.map(card => get.suit(card)).toUniqued().length;
			await player.recast(cards);
			if (num >= player.getHp()) {
				await player.link();
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
	},
	jyyujun: {
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return event.player.isLinked() && event.hasNature();
		},
		check(event, player) {
			return get.damageEffect(event.player, event.source, player, event.nature) * event.num < get.effect(player, { name: "losehp" }, player, player) + get.effect(player, { name: "draw" }, player, player) * 3;
		},
		async content(event, trigger, player) {
			await player.turnOver();
			await player.loseHp();
			await player.draw(3);
			trigger.cancel();
		},
	},
};

export const translate = {
	jy_caoren: "荆扬曹仁",
	jy_caoren_prefix: "荆扬",
	jybeirong: "备戎",
	jybeirong_info: "出牌阶段限一次。你可以重铸任意张手牌，若你以此法重铸的花色数不小于你的体力值，你横置。",
	jyyujun: "御军",
	jyyujun_info: "一名横置角色受到属性伤害时，你可以翻面并失去1点体力，然后摸三张牌，若如此做，你防止此伤害。",
};

export const characterTitle = {
	jy_caoren: "星流霆击",
};

export const rank = "c";

export const rarity = "rare";
