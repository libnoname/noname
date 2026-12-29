import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_meicheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["bixian"],
	},
};

export const skill = {
	// OP梅成
	bixian: {
		audio: 1,
		trigger: { global: "phaseAnyEnd" },
		filter(event, player) {
			if (!player.hasUseTarget({ name: "juedou", isCard: true })) {
				return false;
			}
			return !game.getGlobalHistory("changeHp", evt => evt.player == player && evt.getParent(event.name) == event && evt.changedHp !== 0).length && game.getGlobalHistory("useCard", evt => evt.targets?.includes(player) && evt.getParent(event.name) == event).length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseUseTarget({ name: "juedou", isCard: true }, true, "壁险：请选择【决斗】的目标");
		},
	},
};

export const translate = {
	o_meicheng: "缘梅成",
	o_meicheng_prefix: "缘",
	bixian: "壁险",
	bixian_info: "锁定技，你成为过牌的目标且体力值未变化过的阶段结束时，你视为使用一张【决斗】。",
	"#bixian1": "今日形势危急，少不得要出全力！",
	"#o_meicheng:die": "这张辽，果是一把好手…",
};

export const rank = "am";

export const rarity = "rare";
