import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zhongyao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["rehuomo", "mbzuoding"],
		clans: ["颍川钟氏"],
		dieAudios: ["zhongyao"],
	},
};

export const skill = {
	//钟繇
	mbzuoding: {
		audio: "zuoding",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (event.getParent()?.triggeredTargets3.length > 1) {
				return false;
			}
			return get.suit(event.card) == "spade" && event.targets?.length > 0 && event.player != player && event.player.isPhaseUsing() && [player, ...event.targets].some(target => !target.hasHistory("damage", evt => evt.num > 0 && evt.getParent("phaseUse") == event.getParent("phaseUse")));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令一名目标角色摸一张牌",
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					ai(target) {
						return get.attitude(get.event().player, target);
					},
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
		ai: {
			expose: 0.2,
		},
	},
};

export const translate = {
	mb_zhongyao: "手杀钟繇",
	mb_zhongyao_prefix: "手杀",
	mbzuoding: "佐定",
	mbzuoding_info: "当其他角色于其出牌阶段内使用♠️牌指定目标后，若你或者目标角色于此阶段内没有受到过伤害，你可以令其中一名目标角色摸一张牌。",
};

export const characterTitle = {
	mb_zhongyao: "正楷萧曹",
};

export const rank = "bm";

export const rarity = "rare";
