import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_luotong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["scls_qinzheng"],
		dieAudios: ["luotong"],
	},
};

export const skill = {
	scls_qinzheng: {
		audio: "qinzheng",
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			const num = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
			return num % 3 === 0 || num % 5 === 0 || num % 8 === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			let num = 0;
			const total = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
			if (total % 3 === 0) {
				num++;
			}
			if (total % 5 === 0) {
				num++;
			}
			if (total % 8 === 0) {
				num++;
			}
			if (num) {
				await player.draw(num);
			}
		},
		group: "scls_qinzheng_count",
		intro: {
			content: "本局游戏已使用或打出过#张牌",
		},
		subSkill: {
			count: {
				trigger: {
					player: ["useCard1", "respond"],
				},
				silent: true,
				firstDo: true,
				noHidden: true,
				async content(event, trigger, player) {
					player.storage.scls_qinzheng = player.getAllHistory("useCard").length + player.getAllHistory("respond").length;
					player.markSkill("scls_qinzheng");
				},
			},
		},
	},
};

export const translate = {
	scl_luotong: "SCL骆统",
	scl_luotong_prefix: "SCL",
	scls_qinzheng: "勤政",
	scls_qinzheng_info: "锁定技，当你使用或打出牌时，你摸X张牌（X为你符合的条件数：本局游戏你使用或打出过的牌数可以整除3/5/8）。",
};

export const characterTitle = {
	scl_luotong: "仁政爱民",
};

export const rank = "bp";

export const rarity = "epic";
