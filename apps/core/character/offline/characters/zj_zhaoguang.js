import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhaoguang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zj_yizan", "zj_zhengui"],
	},
};

export const skill = {
	zj_zhengui: {
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			const targets = get.info("zj_zhengui").logTarget(event, player);
			return targets?.length;
		},
		logTarget(event, player) {
			return game
				.filterPlayer(current => {
					if (!current.hasHistory("sourceDamage", evt => evt.player?.group === "shu")) {
						return false;
					}
					const card = new lib.element.VCard({ name: "juedou", isCard: true });
					return player.canUse(card, current);
				})
				.sortBySeat();
		},
		check(event, player) {
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			const targets = get.info("zj_zhengui").logTarget(event, player);
			return targets.reduce((eff, target) => eff + get.effect(target, card, player, player), 0) > 0;
		},
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const card = new lib.element.VCard({ name: "juedou", isCard: true });
				if (player.canUse(card, target)) {
					await player.useCard(card, target);
				}
			}
		},
	},
};

export const translate = {
	zj_zhaoguang: "赵广",
	zj_zhengui: "镇归",
	zj_zhengui_info: "一名角色的回合结束时，若蜀势力角色本回合受到过伤害，你可以依次视为对伤害来源使用一张【决斗】。",
};

export const characterTitle = {
	zj_zhaoguang: "沓中独断",
};

export const rank = "bp";

export const rarity = "rare";
