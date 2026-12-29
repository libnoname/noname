import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["guanxing", "kongcheng"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	guanxing_fail: {},
	guanxing: {
		audio: 2,
		audioname: ["jiangwei", "re_jiangwei", "re_zhugeliang", "ol_jiangwei"],
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			const num = player.hasSkill("yizhi") && player.hasSkill("guanxing") ? 5 : Math.min(5, game.countPlayer());
			const result = await player.chooseToGuanxing(num).set("prompt", "观星：点击或拖动将牌移动到牌堆顶或牌堆底").forResult();
			if (!result.bool || !result.moved[0].length) {
				player.addTempSkill("guanxing_fail");
			}
		},
		ai: {
			threaten: 1.2,
			guanxing: true,
		},
	},
	kongcheng: {
		mod: {
			targetEnabled(card, player, target, now) {
				if (!target.hasCards("h")) {
					if (card.name === "sha" || card.name === "juedou") {
						return false;
					}
				}
			},
		},
		group: "kongcheng1",
		audio: "kongcheng1",
		audioname: ["re_zhugeliang"],
		ai: {
			noh: true,
			skillTagFilter(player, tag) {
				if (tag === "noh") {
					if (player.countCards("h") != 1) {
						return false;
					}
				}
			},
		},
	},
	kongcheng1: {
		audio: 2,
		trigger: { player: "loseEnd" },
		forced: true,
		firstDo: true,
		audioname: ["re_zhugeliang"],
		sourceSkill: "kongcheng",
		filter(event, player) {
			if (player.hasCards("h")) {
				return false;
			}
			for (const card of event.cards) {
				if (card.original === "h") {
					return true;
				}
			}
			return false;
		},
		async content() {},
	},
};

export const translate = {
	zhugeliang: "诸葛亮",
	guanxing: "观星",
	kongcheng: "空城",
	kongcheng1: "空城",
	guanxing_info: "准备阶段，你可以观看牌堆顶的X张牌，并将其以任意顺序置于牌堆顶或牌堆底（X为存活角色数且至多为5）。",
	kongcheng_info: "锁定技，当你没有手牌时，你不能成为【杀】或【决斗】的目标。",
	"#guanxing1": "观今夜天象，知天下大事。",
	"#guanxing2": "知天易，逆天难。",
	"#kongcheng11": "（抚琴声）",
	"#kongcheng12": "（抚琴声）",
	"#zhugeliang:die": "将星陨落，天命难违……",
};

export const characterTitle = {
	zhugeliang: "迟暮的丞相",
};

export const characterIntro = {
	zhugeliang: "字孔明，号卧龙，琅琊阳都人，蜀汉丞相。在世时被封为武乡侯，谥曰忠武侯。著有《出师表》、《诫子书》等。怀不世之才，以空城戏司马，能观星象而通鬼神。",
};

export const rank = "d";

export const rarity = "junk";
