import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_diaochan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["lijian", "rebiyue"],
		names: "null|null",
	},
};

export const skill = {
	rebiyue: {
		audio: 2,
		audioname2: { sp_diaochan: "biyue" },
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(player.countCards("h") ? 1 : 2);
		},
	},
};

export const translate = {
	re_diaochan: "界貂蝉",
	re_diaochan_prefix: "界",
	rebiyue: "闭月",
	rebiyue_info: "结束阶段，你可以摸一张牌，若你没有手牌，则改为摸两张牌。",
	"#rebiyue1": "梦蝶幻月，如沫虚妄。",
	"#rebiyue2": "水映月明，芙蓉照倩影。",
	"#re_diaochan:die": "我的任务，终于完成了……",
	"#lijian_re_diaochan1": "赢家，才能得到我~",
	"#lijian_re_diaochan2": "这场比赛，将军可要赢哦~",
};

export const characterTitle = {
	re_diaochan: "千舞风华",
};

export const rank = "b";

export const rarity = "rare";
