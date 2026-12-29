import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wangyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdyunji", "stdzongji"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//王允
	stdyunji: {
		audio: "jingong",
		enable: "chooseToUse",
		filterCard(card, player) {
			return get.type(card) == "equip";
		},
		position: "hes",
		viewAs: { name: "jiedao" },
		viewAsFilter(player) {
			return player.countCards("hes", { type: "equip" });
		},
		prompt: "将一张装备牌当借刀杀人使用",
		check(card) {
			const val = get.value(card);
			return 5 - val;
		},
	},
	stdzongji: {
		audio: "wylianji",
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			if (!event.card || !["sha", "juedou"].includes(event.card.name)) {
				return false;
			}
			if (!event.player.isIn() || !event.source || !event.source.isIn()) {
				return false;
			}
			return event.player.countCards("he") || event.source.countCards("he");
		},
		check(event, player) {
			let eff1 = get.effect(event.player, { name: "guohe_copy2" }, player, player),
				eff2 = get.effect(event.source, { name: "guohe_copy2" }, player, player);
			return eff1 + eff2 > 0;
		},
		logTarget(event) {
			return [event.player, event.source];
		},
		async content(event, trigger, player) {
			if (trigger.player.countCards("he")) {
				await player.discardPlayerCard(trigger.player, "he", true);
			}
			if (trigger.source.countCards("he")) {
				await player.discardPlayerCard(trigger.source, "he", true);
			}
		},
	},
};

export const translate = {
	std_wangyun: "标王允",
	std_wangyun_prefix: "标",
	stdyunji: "运机",
	stdyunji_info: "你可以将一张装备牌当【借刀杀人】使用。",
	stdzongji: "纵计",
	stdzongji_info: "当一名角色受到【杀】或【决斗】造成的伤害后，你可以弃置其与伤害来源的各一张牌。",
};

export const characterTitle = {
	std_wangyun: "借刀予曹",
};

export const rank = "b";

export const rarity = "rare";
