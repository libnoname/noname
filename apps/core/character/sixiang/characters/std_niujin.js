import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_niujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdcuorui"],
	},
};

export const skill = {
	//牛金
	stdcuorui: {
		audio: "cuorui",
		trigger: {
			global: ["phaseBefore"],
			source: ["die"],
			player: ["enterGame"],
		},
		check: () => true,
		frequent: true,
		filter(event, player, name) {
			if (player.countCards("h") >= Math.min(7, game.players.length)) {
				return false;
			}
			if (event.name != "die") {
				return game.phaseNumber == 0 || event.name != "phase";
			}
			return !event.reserveOut;
		},
		async content(event, trigger, player) {
			const num = Math.min(7, game.players.length);
			await player.drawTo(num);
		},
	},
};

export const translate = {
	std_niujin_prefix: "标",
	std_niujin: "标牛金",
	stdcuorui: "挫锐",
	stdcuorui_info: "游戏开始时和当你杀死其他角色时，你可以将手牌摸至X张（X为场上角色数且至多为7）。",
};

export const rank = "bp";
