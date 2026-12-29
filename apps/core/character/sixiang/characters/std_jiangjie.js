import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_jiangjie: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["stdfengzhan", "stdruixi"],
	},
};

export const skill = {
	//姜婕
	stdfengzhan: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && player.hasEquipableSlot(1);
		},
		async content(event, trigger, player) {
			const card = game.createCard2("baipishuangbi", "spade", 2);
			await player.gain(card, "gain2");
		},
	},
	baipishuangbi_skill: {
		trigger: { player: "useCardToPlayered" },
		equipSkill: true,
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" && player.differentSexFrom(event.target) && !player.countCards("h");
		},
		async content(event, trigger, player) {
			trigger.getParent().baseDamage++;
		},
	},
	stdruixi: {
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.countCards("hes") && player.hasUseTarget(get.autoViewAs({ name: "sha" }, "unsure"), false, false) && player.hasHistory("lose");
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse()
				.set("openskilldialog", `###${get.prompt(event.name)}###将一张牌当作无距离限制的【杀】使用`)
				.set("norestore", true)
				.set("_backupevent", `${event.name}_backup`)
				.set("custom", {
					add: {},
					replace: { window() {} },
				})
				.backup(`${event.name}_backup`)
				.set("targetRequired", true)
				.set("complexTarget", true)
				.set("complexSelect", true)
				.set("addCount", false)
				.set("logSkill", event.name);
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				filterTarget(card, player, target) {
					return lib.filter.targetEnabled.apply(this, arguments);
				},
				viewAs: {
					name: "sha",
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					return 7 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	std_jiangjie: "标姜婕",
	std_jiangjie_prefix: "标",
	stdfengzhan: "锋展",
	stdruixi: "锐袭",
	stdfengzhan_info: "锁定技，游戏开始时，你从游戏外获得【百辟双匕】。",
	stdruixi_info: "每个回合的结束阶段，若你于本回合内失去过牌，你可以将一张牌当做无距离限制的【杀】使用。",
	baipishuangbi_skill: "百辟双匕",
};

export const characterTitle = {
	std_jiangjie: "率然藏艳",
};

export const rank = "bm";

export const rarity = "rare";
