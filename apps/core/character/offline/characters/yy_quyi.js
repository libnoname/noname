import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_quyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yyfuqi", "jiaozi"],
		dieAudios: ["quyi"],
	},
};

export const skill = {
	//麴义
	yyfuqi: {
		audio: "fuqi",
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return get.distance(player, event.target) > 1;
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			await player.draw();
		},
		group: "yyfuqi_fuqi",
		subSkill: { fuqi: { audio: "fuqi", inherit: "fuqi" } },
	},
};

export const translate = {
	yy_quyi: "燕幽麴义",
	yy_quyi_prefix: "燕幽",
	yyfuqi: "伏骑",
	yyfuqi_info: "锁定技。①当你使用牌时，与你距离不大于1的角色无法响应此牌。②当你使用牌指定距离大于1的角色时，摸一张牌。",
};

export const characterTitle = {
	yy_quyi: "界桥先登",
};

export const rank = "bp";

export const rarity = "epic";
