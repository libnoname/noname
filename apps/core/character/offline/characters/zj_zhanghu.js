import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhanghu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zj_cuijian"],
		dieAudios: ["zhanghu"],
	},
};

export const skill = {
	//绝代智将
	//张虎乐綝
	zj_cuijian: {
		audio: "cuijian",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.zj_cuijian.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const { cards } = await target.showHandcards().forResult();
			const gains = cards.filter(card => get.name(card, target) === "shan" || get.subtype(card) === "equip2");
			if (gains?.length) {
				await player.gain(gains, "give", target, "bySelf");
			}
			if (!player.hasHistory("gain", evt => evt.getParent() === event)) {
				await player.draw(2);
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					return target.countCards("h") * -0.5;
				},
			},
		},
	},
};

export const translate = {
	zj_zhanghu: "智将张虎",
	zj_zhanghu_prefix: "智将",
	zj_cuijian: "摧坚",
	zj_cuijian_info: "出牌阶段限一次，你可以令一名其他角色展示所有手牌，交给你其中所有的防具牌和【闪】；若你未以此法得到牌，你摸两张牌。",
};

export const characterTitle = {
	zj_zhanghu: "晋阳侯",
};

export const rank = "bp";

export const rarity = "rare";
