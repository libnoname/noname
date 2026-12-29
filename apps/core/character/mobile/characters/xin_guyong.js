import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_guyong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinshenxing", "xinbingyi"],
	},
};

export const skill = {
	//顾雍
	xinshenxing: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.hp;
		},
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		selectCard: 2,
		position: "he",
		check(card) {
			if (!ui.selected.cards.length || get.color(card) != get.color(ui.selected.cards[0])) {
				return 6.5 - get.value(card);
			}
			return 6.5 - get.value(card) - get.value(ui.selected.cards[0]);
		},
		filterCard: lib.filter.cardDiscardable,
		async content(event, trigger, player) {
			const { cards } = event;
			player.draw(get.color(cards) == "none" ? 2 : 1);
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
	xinbingyi: {
		audio: "bingyi",
		audioname: ["xin_guyong"],
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterx(event, player) {
			const cards = player.getCards("h");
			if (cards.length == 1) {
				return true;
			}
			const colors = cards.map(card => get.color(card, player)).unique();
			const types = cards.map(card => get.type2(card, player)).unique();
			return colors?.length == 1 || types?.length == 1;
		},
		prompt2(event, player) {
			if (lib.skill.xinbingyi.filterx(event, player)) {
				return `展示所有手牌，并选择至多${get.cnNumber(player.countCards("h"))}名角色各摸一张牌`;
			}
			return "展示所有手牌，然后无事发生！！";
		},
		async content(event, trigger, player) {
			await player.showHandcards(get.translation(player) + "发动了〖秉壹〗");
			if (lib.skill.xinbingyi.filterx(trigger, player)) {
				const result = await player
					.chooseTarget(`秉壹：选择至多${get.cnNumber(player.countCards("h"))}名角色各摸一张牌`, [1, player.countCards("h")])
					.set("ai", function (target) {
						return get.attitude(get.player(), target);
					})
					.forResult();
				if (result.bool) {
					const targets = result.targets.sortBySeat();
					player.line(targets, "green");
					await game.asyncDraw(targets);
				}
			}
		},
		ai: {
			expose: 0.1,
		},
	},
};

export const translate = {
	xin_guyong: "手杀界顾雍",
	xin_guyong_prefix: "手杀界",
	xinshenxing: "慎行",
	xinshenxing_info: "出牌阶段限X次（X为你的体力值），你可以弃置两张牌，然后摸一张牌。若这两张牌颜色不同，则改为摸两张牌。",
	xinbingyi: "秉壹",
	xinbingyi_info: "结束阶段，你可展示所有手牌。若这些牌的颜色或类型均相同，则你可以令至多X名角色各摸一张牌（X为你的手牌数）。",
	"#xinshenxing1": "事前多思，事后少悔。",
	"#xinshenxing2": "权衡斟酌，再虑一番。",
	"#xin_guyong:die": "陛下厚爱，雍……",
};

export const characterTitle = {
	xin_guyong: "庙堂的玉磐",
};

export const rank = "bm";

export const rarity = "rare";
