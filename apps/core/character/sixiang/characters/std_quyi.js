import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_quyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdfuqi", "stdjiaozi"],
	},
};

export const skill = {
	//麴义
	stdfuqi: {
		audio: "fuqi",
		global: "stdfuqi_ai",
		subSkill: {
			ai: {
				directHit_ai: true,
				skillTagFilter(player, tag, arg) {
					if (arg.card?.name == "sha") {
						if (player.hasSkill("stdfuqi")) {
							return get.distance(arg.target, player) == 1;
						}
						if (arg.target.hasSkill("stdfuqi")) {
							return get.distance(player, arg.target) == 1;
						}
					}
				},
			},
		},
		forced: true,
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (event.player == player) {
				return event.targets.some(target => get.distance(target, player) == 1);
			}
			return event.targets.includes(player) && get.distance(event.player, player) == 1;
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			game.log(trigger.card, "不可被响应");
		},
	},
	stdjiaozi: {
		audio: "jiaozi",
		forced: true,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player.isMaxHandcard() && game.getGlobalHistory("everything", evt => evt.name == "damage" && evt.source == player).indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
};

export const translate = {
	std_quyi: "标麴义",
	std_quyi_prefix: "标",
	stdfuqi: "伏骑",
	stdjiaozi: "骄恣",
	stdfuqi_info: "锁定技，你和与你距离为1的角色互相使用的【杀】不能被响应。",
	stdjiaozi_info: "锁定技，你每回合首次造成伤害时，若你的手牌为全场最多，你令此伤害+1。",
};

export const characterTitle = {
	std_quyi: "名门的骁将",
};

export const rank = "bm";

export const rarity = "rare";
