import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_zhangkai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xy_luejin"],
	},
};

export const skill = {
	//张闿
	xy_luejin: {
		trigger: {
			global: "phaseDrawEnd",
		},
		check(event, player) {
			return get.effect(event.player, { name: "sha", isCard: true }, player, player) > 0;
		},
		filter(event, player) {
			let num = 0;
			event.player.getHistory("gain", evt => {
				if (evt.getParent()?.name !== "draw") {
					return false;
				}
				if (evt.getParent(event.name) !== event) {
					return false;
				}
				if (!evt?.cards?.length) {
					return false;
				}
				num += evt.cards.length;
			});
			return num > 2;
		},
		async content(event, trigger, player) {
			if (!player.canUse({ name: "sha", isCard: true }, trigger.player, false)) {
				return;
			}
			const next = player.useCard({ name: "sha", isCard: true }, trigger.player, false);
			await next;
			if (!trigger.player.hasHistory("damage", evt => evt.card === next.card)) {
				player.recover();
			}
		},
	},
};

export const translate = {
	xy_zhangkai_prefix: "徐兖",
	xy_zhangkai: "徐兖张闿",
	xy_luejin: "掠金",
	xy_luejin_info: "一名角色摸牌阶段结束时，若其此阶段因摸牌获得了超过两张牌，你可以视为对该角色使用一张【杀】，若该【杀】未造成伤害，你回复1点体力。",
};

export const characterTitle = {
	xy_zhangkai: "财靡欲壑",
};

export const rank = "c";

export const rarity = "rare";
