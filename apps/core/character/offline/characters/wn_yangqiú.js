import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_yangqiú: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["wn_qifeng"],
	},
};

export const skill = {
	wn_qifeng: {
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (!player.getHistory("lose").length) {
				return false;
			}
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			return player.canUse(card, event.player, false);
		},
		check(event, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			return get.effect(event.player, card, player, player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const next = player.useCard(card, trigger.player);
			next.oncard = () => {
				const num = get
					.player()
					.getHistory("lose", evt => evt?.cards2?.length)
					.reduce((sum, evt) => sum + evt.cards2.length, 0);
				get.event().baseDamage = num;
			};
			await next;
		},
	},
};

export const translate = {
	wn_yangqiú: "杨秋",
	wn_qifeng: "齐锋",
	wn_qifeng_info: "一名角色的回合结束时，若你本回合失去过牌，你可以视为对其使用一张伤害为X的【杀】（X为你本回合失去的牌数）。",
};

export const characterTitle = {
	wn_yangqiú: "似若无敌",
};

export const rank = "b";

export const rarity = "rare";
