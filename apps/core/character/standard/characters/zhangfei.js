import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["paoxiao"],
	},
};

export const skill = {
	paoxiao: {
		audio: 2,
		firstDo: true,
		audioname: ["re_zhangfei", "xiahouba"],
		audioname2: {
			old_guanzhang: "paoxiao_old_guanzhang",
			guanzhang: "paoxiao_guanzhang",
		},
		trigger: { player: "useCard1" },
		forced: true,
		filter(event, player) {
			return !event.audioed && event.card.name === "sha" && player.countUsed("sha", true) > 1 && event.getParent()?.type === "phase";
		},
		async content(event, trigger, player) {
			trigger.audioed = true;
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return Infinity;
				}
			},
		},
		ai: {
			unequip: true,
			skillTagFilter(player, tag, arg) {
				if (!get.zhu(player, "shouyue")) {
					return false;
				}
				if (arg && arg.name == "sha") {
					return true;
				}
				return false;
			},
		},
	},
	paoxiao_xiahouba: { audio: 2 },
};

export const translate = {
	zhangfei: "张飞",
	paoxiao: "咆哮",
	paoxiao_info: "锁定技，出牌阶段，你使用【杀】没有数量限制。",
	"#paoxiao1": "燕人张飞在此！",
	"#paoxiao2": "啊~~~！",
	"#zhangfei:die": "实在是，杀不动了……",
};

export const characterTitle = {
	zhangfei: "万夫不当",
};

export const characterIntro = {
	zhangfei: "字翼德，涿郡人，燕颔虎须，豹头环眼。有诗云：“长坂坡头杀气生，横枪立马眼圆睁。一声好似轰雷震，独退曹家百万兵”。",
};

export const rank = "d";

export const rarity = "junk";
