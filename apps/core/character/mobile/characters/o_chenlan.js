import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_chenlan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jujun"],
	},
};

export const skill = {
	// OP陈兰
	jujun: {
		audio: 1,
		trigger: { global: "phaseAnyEnd" },
		filter(event, player) {
			if (!player.hasUseTarget({ name: "wanjian", isCard: true })) {
				return false;
			}
			return game.getGlobalHistory("changeHp", evt => evt.player == player && evt.getParent(event.name) == event && evt.changedHp !== 0).length > 0 && game.getGlobalHistory("useCard", evt => evt.targets?.includes(player) && evt.getParent(event.name) == event).length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseUseTarget({ name: "wanjian", isCard: true }, true, "据峻：请选择【万箭齐发】的目标");
		},
	},
};

export const translate = {
	o_chenlan: "缘陈兰",
	o_chenlan_prefix: "缘",
	jujun: "据峻",
	jujun_info: "锁定技，你成为过牌的目标且体力值变化过的阶段结束时，你视为使用一张【万箭齐发】。",
	"#jujun1": "我等万箭齐下，敌军安可上得山来！",
	"#o_chenlan:die": "天柱虽险，难挡真虎将…",
};

export const rank = "am";

export const rarity = "rare";
