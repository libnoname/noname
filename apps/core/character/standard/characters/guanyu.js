import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["wusheng"],
	},
};

export const skill = {
	wusheng: {
		audio: 2,
		audioname2: {
			old_guanzhang: "wusheng_old_guanzhang",
			old_guanyu: "wusheng_re_guanyu",
			guanzhang: "wusheng_guanzhang",
			guansuo: "wusheng_guansuo",
		},
		audioname: ["re_guanyu", "jsp_guanyu", "re_guanzhang", "dc_jsp_guanyu"],
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard(card, player) {
			if (get.zhu(player, "shouyue")) {
				return true;
			}
			return get.color(card) === "red";
		},
		position: "hes",
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			if (get.zhu(player, "shouyue")) {
				if (!player.hasCards("hes")) {
					return false;
				}
			} else {
				if (!player.hasCards("hes", { color: "red" })) {
					return false;
				}
			}
		},
		prompt: "将一张红色牌当杀使用或打出",
		check(card) {
			const val = get.value(card);
			if (get.event().name === "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		ai: {
			skillTagFilter(player) {
				if (get.zhu(player, "shouyue")) {
					if (!player.hasCards("hes")) {
						return false;
					}
				} else {
					if (!player.hasCards("hes", { color: "red" })) {
						return false;
					}
				}
			},
			respondSha: true,
		},
	},
	wusheng_re_guanyu: { audio: 2 },
	zhongyi: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		filterCard: true,
		position: "he",
		filter(event, player) {
			return player.hasCards("he");
		},
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill("zhongyi2", "roundStart");
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "give",
				gaintag: ["zhongyi2"],
			});
		},
	},
	zhongyi2: {
		trigger: { global: "damageBegin1" },
		forced: true,
		popup: false,
		logTarget: "source",
		sourceSkill: "zhongyi",
		filter(event, player) {
			return event.source?.isFriendOf(player) && event.getParent()?.name === "sha";
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		intro: { content: "expansion", markcount: "expansion" },
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
	},
};

export const translate = {
	guanyu: "关羽",
	wusheng: "武圣",
	wusheng_info: "你可以将一张红色牌当做【杀】使用或打出。",
	zhongyi: "忠义",
	zhongyi2: "忠义",
	zhongyi_info: `限定技，出牌阶段，你可以将一张牌置于武将牌上，称为“忠义”牌。你的武将牌上有“忠义”牌时，己方角色使用【杀】造成的伤害+1。下轮游戏开始时，你将“忠义”牌置入弃牌堆。`,
	"#wusheng1": "关羽在此，尔等受死！",
	"#wusheng2": "看尔乃插标卖首！",
	"#guanyu:die": "什么？此地名叫麦城？",
	"#zhongyi1": "忠义是为将之本。",
	"#zhongyi2": "为国尽忠，天经地义。",
};

export const characterTitle = {
	guanyu: "美髯公",
};

export const characterIntro = {
	guanyu: "字云长，本字长生，并州河东解州人。五虎上将之首，爵至汉寿亭侯，谥曰“壮缪侯”。被奉为“关圣帝君”，崇为“武圣”。",
};

export const rank = "d";

export const rarity = "junk";
