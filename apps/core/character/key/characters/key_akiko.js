import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_akiko: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["akiko_dongcha"],
		names: "水濑|秋子",
	},
};

export const skill = {
	//水濑秋子
	akiko_dongcha: {
		trigger: { global: "phaseBefore" },
		forced: true,
		filter(event, player) {
			return get.mode() == "identity" && game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const func = function () {
				game.countPlayer(current => {
					current.setIdentity();
				});
			};
			if (player == game.me) {
				func();
			} else if (player.isOnline()) {
				player.send(func);
			}
			if (!player.storage.zhibi) {
				player.storage.zhibi = [];
			}
			player.storage.zhibi.addArray(game.players);
		},
		ai: {
			viewHandcard: true,
			skillTagFilter(player, tag, arg) {
				if (player == arg) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	key_akiko: "水濑秋子",
	akiko_dongcha: "洞察",
	akiko_dongcha_info_identity: "锁定技，其他角色的手牌对你可见。游戏开始时，你令其他角色的身份牌对你可见。",
	akiko_dongcha_info: "锁定技，其他角色的手牌对你可见。",
};

export const rank = "b";

export const rarity = "epic";
