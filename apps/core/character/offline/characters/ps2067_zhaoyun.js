import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2067_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["longdan", "pshuiqiang", "pshuntu"],
	},
};

export const skill = {
	//官盗S赵云·一版
	pshuiqiang: {
		trigger: { player: ["shaMiss", "eventNeutralized"] },
		direct: true,
		clearTime: true,
		filter(event, player) {
			if (!event.card || event.card.name !== "sha") {
				return false;
			}
			return event.target.isIn() && player.canUse("sha", event.target, false) && (player.hasSha() || (_status.connectMode && player.hasCards("h")));
		},
		async content(event, trigger, player) {
			await player
				.chooseToUse({
					prompt: get.prompt2("pshuiqiang", trigger.target),
					filterCard(card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					filterTarget: trigger.target,
					selectTarget: -1,
				})
				.set("addCount", false)
				.set("logSkill", "pshuiqiang");
		},
	},
	pshuntu: {
		trigger: { source: "damageSource" },
		usable: 1,
		filter(event, player) {
			return event.card && event.card.name === "sha" && event.getParent(2).player === player && event.notLink() && player.isPhaseUsing();
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToUse({
					prompt: get.prompt2("pshuntu", trigger.player),
					filterCard(card, player, event) {
						return get.name(card) === "sha" && lib.filter.filterCard.apply(this, arguments);
					},
					filterTarget: trigger.player,
					selectTarget: -1,
				})
				.set("addCount", false)
				.set("logSkill", "pshuntu")
				.forResult();
			if (!result.bool) {
				player.storage.counttrigger.pshuntu--;
			}
		},
	},
};

export const translate = {
	ps2067_zhaoyun: "武将传赵云",
	ps2067_zhaoyun_prefix: "武将传",
	pshuiqiang: "回枪",
	pshuiqiang_info: "当你使用的【杀】被【闪】抵消后，你可以对其使用一张【杀】。",
	pshuntu: "魂突",
	pshuntu_info: "出牌阶段限一次。当你使用【杀】对目标角色造成伤害后，你可以对其使用一张【杀】。",
};

export const characterTitle = {
	//储备皮肤没有定称号，暂且用晋司马懿原皮作称号
	ps2067_zhaoyun: "战场游龙",
};

export const rank = "bm";

export const rarity = "junk";
