import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_huangzhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinliegong", "tyyizhuang"],
	},
};

export const skill = {
	//黄忠
	tyyizhuang: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("j");
		},
		check(event, player) {
			return player.hp > 1 && player.countCards("j", card => card.viewAs || card.name !== "xumou_jsrg");
		},
		async content(event, trigger, player) {
			await player.damage();
			await player.discardPlayerCard(player, "j", true, player.countCards("j"));
		},
	},
};

export const translate = {
	ty_huangzhong: "桃黄忠",
	ty_huangzhong_prefix: "桃",
	tyyizhuang: "益壮",
	tyyizhuang_info: "准备阶段，若你的判定区里有牌，你可以对自己造成1点伤害，然后弃置判定区里的所有牌。",
};

export const characterTitle = {
	ty_huangzhong: "炎汉后将军 ",
};

export const rank = "b";

export const rarity = "rare";
