import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jieyuan", "fenxin_old"],
		names: "吕|null",
	},
};

export const skill = {
	fenxin_old: {
		mode: ["identity"],
		trigger: { source: "dieBegin" },
		init(player) {
			player.storage.fenxin = false;
		},
		intro: {
			content: "limited",
		},
		skillAnimation: "epic",
		animationColor: "fire",
		unique: true,
		limited: true,
		audio: "fenxin",
		mark: true,
		filter(event, player) {
			if (player.storage.fenxin) {
				return false;
			}
			return event.player.identity != "zhu" && player.identity != "zhu" && player.identity != "mingzhong" && event.player.identity != "mingzhong";
		},
		check(event, player) {
			if (player.identity == event.player.identity) {
				return Math.random() < 0.5;
			}
			var stat = get.situation();
			switch (player.identity) {
				case "fan":
					if (stat < 0) {
						return false;
					}
					if (stat == 0) {
						return Math.random() < 0.6;
					}
					return true;
				case "zhong":
					if (stat > 0) {
						return false;
					}
					if (stat == 0) {
						return Math.random() < 0.6;
					}
					return true;
				case "nei":
					if (event.player.identity == "fan" && stat < 0) {
						return true;
					}
					if (event.player.identity == "zhong" && stat > 0) {
						return true;
					}
					if (stat == 0) {
						return Math.random() < 0.7;
					}
					return false;
			}
			return false;
		},
		prompt(event, player) {
			return "焚心：是否与" + get.translation(event.player) + "交换身份？";
		},
		async content(event, trigger, player) {
			game.broadcastAll(
				function (player, target, shown) {
					const identity = player.identity;
					player.identity = target.identity;
					if (shown || player == game.me) {
						player.setIdentity();
					}
					target.identity = identity;
				},
				player,
				trigger.player,
				trigger.player.identityShown
			);
			player.line(trigger.player, "green");
			player.storage.fenxin = true;
			player.awakenSkill(event.name);
		},
	},
};

export const translate = {
	old_lingju: "SP灵雎",
	old_lingju_prefix: "SP",
	fenxin_old: "焚心",
	fenxin_old_info: "限定技，若你的身份不为主公，当你杀死一名非主公角色时，你可以与其交换未翻开的身份牌。",
};

export const characterTitle = {
	old_lingju: "艳艳无双",
};

export const characterFilter = {
	old_lingju(mode) {
		return mode == "identity";
	},
};

export const rank = "bp";

export const rarity = "epic";
