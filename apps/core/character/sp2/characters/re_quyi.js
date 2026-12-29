import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_quyi: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["refuqi", "jiaozi"],
		dieAudios: ["quyi"],
	},
};

export const skill = {
	refuqi: {
		audio: "fuqi",
		forced: true,
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return event.card && (get.type(event.card) === "trick" || (get.type(event.card) === "basic" && !["shan", "tao", "jiu", "du"].includes(event.card.name))) && game.hasPlayer(current => current !== player && get.distance(player, current) <= 1);
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.filterPlayer(current => current !== player && get.distance(player, current) <= 1));
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return get.distance(player, arg.target) <= 1;
			},
		},
	},
};

export const translate = {
	re_quyi: "新杀麴义",
	re_quyi_prefix: "新杀",
	refuqi: "伏骑",
	refuqi_info: "锁定技，当你使用牌时，你令所有距离为1的其他角色不能使用或打出牌响应此牌。",
};

export const characterTitle = {
	re_quyi: "名门的骁将",
};

export const rank = "b";

export const rarity = "rare";
