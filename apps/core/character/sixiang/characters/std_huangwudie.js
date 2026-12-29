import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_huangwudie: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["stdshuangrui"],
	},
};

export const skill = {
	//四象封印·朱雀
	//黄舞蝶
	stdshuangrui: {
		audio: "dcshuangrui",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("h");
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse()
				.set("openskilldialog", `###${get.prompt(event.name)}###将任意张手牌当作【杀】使用`)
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
		/*ai: {
			effect: {
				player_use(card, player, target) {
					const hs = player.countCards("h"),
						evt = _status.event,
						selected = ui.selected.cards;
					if (evt.name == "chooseToUse" && evt.player == player && evt.skill == "stdshuangrui_backup") {
						if (hs.length - selected.length == target.countCards("h")) {
							return [1, 0.3];
						}
					}
				},
			},
		},*/
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				viewAs: {
					name: "sha",
				},
				selectCard: [1, Infinity],
				position: "h",
				async precontent(event, trigger, player) {
					player
						.when("useCard")
						.filter(evt => evt.getParent() === event.getParent())
						.step(async (event, trigger, player) => {
							const num = player.countCards("h");
							if (trigger.targets?.some(target => target.countCards("h") === num)) {
								trigger.directHit.addArray(game.players);
								game.log(trigger.card, "不可被响应");
							}
						});
				},
				ai1(card) {
					if (ui.selected.cards.length) {
						return 0;
					}
					return 5 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	std_huangwudie: "标黄舞蝶",
	std_huangwudie_prefix: "标",
	stdshuangrui: "双锐",
	stdshuangrui_info: "准备阶段，你可以将任意张手牌当一张【杀】使用，若目标角色手牌数与你相同，此【杀】不能被响应。",
};

export const characterTitle = {
	//std_kebineng: "",
	//std_niujin: "",
	//std_ganfuren: "",
	//std_wangshen: "",
	//std_caojinyu: "",
	//std_lvboshe: "",
	//std_wuke: "",
	//std_simahui: "",
	//std_zhengxuan: "",
	//std_miheng: "",
	//std_majun: "",
	//std_zhangfen: "",
	//std_zhaoyan: "",
	//std_liuli: "",
	std_huangwudie: "刀弓双绝",
};

export const rank = "bm";

export const rarity = "rare";
