import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["reguanxing", "kongcheng"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	reguanxing: {
		audio: "guanxing",
		audioname: ["jiangwei", "re_jiangwei", "re_zhugeliang", "ol_jiangwei"],
		audioname2: { gexuan: "guanxing_gexuan" },
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		frequent: true,
		filter(event, player, name) {
			if (name == "phaseJieshuBegin") {
				return player.hasSkill("reguanxing_on");
			}
			return true;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseToGuanxing(game.countPlayer() < 4 ? 3 : 5)
				.set("prompt", "观星：点击或拖动将牌移动到牌堆顶或牌堆底")
				.forResult();
			if ((!result.bool || !result.moved[0].length) && event.triggername == "phaseZhunbeiBegin") {
				player.addTempSkill(["reguanxing_on", "guanxing_fail"]);
			}
		},
		subSkill: {
			on: { charlotte: true },
		},
		ai: {
			guanxing: true,
		},
	},
};

export const translate = {
	re_zhugeliang: "界诸葛亮",
	re_zhugeliang_prefix: "界",
	reguanxing: "观星",
	reguanxing_info: `准备阶段，你可以观看牌堆顶的五张牌（存活角色小于4时改为三张），并将其以任意顺序置于牌堆顶或牌堆底，若你此次将观看的牌都置于牌堆底，则你可以在结束阶段再次发动此技能。`,
	"#re_zhugeliang:die": "穷尽毕生，有憾无悔……",
	"#guanxing_re_zhugeliang1": "天星之变，吾窥探一二。",
	"#guanxing_re_zhugeliang2": "星途莫测，细细推敲。",
	"#kongcheng1_re_zhugeliang1": "淡然相对，转危为安。",
	"#kongcheng1_re_zhugeliang2": "绝处逢生，此招慎用。",
};

export const characterTitle = {
	re_zhugeliang: "鞠躬尽瘁",
};

export const rank = "bm";

export const rarity = "rare";
