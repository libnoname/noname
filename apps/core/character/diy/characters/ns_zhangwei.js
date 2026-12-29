import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zhangwei: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["nsqiyue", "nsxuezhu"],
	},
};

export const skill = {
	nsqiyue: {
		trigger: {
			global: ["turnOverEnd", "linkEnd", "showCharacterEnd", "hideCharacterEnd", "removeCharacterEnd"],
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	nsxuezhu: {
		trigger: { player: "damageEnd", source: "damageSource" },
		filter(event, player) {
			return event.player.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw(2);
			await trigger.player.turnOver();
		},
		check(event, player) {
			return !event.player.isTurnedOver() || get.attitude(player, event.player) > 0;
		},
	},
};

export const translate = {
	ns_zhangwei: "张葳",
	nsqiyue: "骑钺",
	nsqiyue_info: "锁定技，当有角色的武将牌状态改变后，你摸一张牌。",
	nsxuezhu: "血逐",
	nsxuezhu_info: "当你受到伤害或造成伤害后，你可以令受到伤害的角色摸两张牌并翻面。",
};

export const characterIntro = {
	ns_zhangwei: "血骑教习·张葳，三国杀集换式卡牌游戏《阵面对决》中的帝畿系列卡牌。游卡桌游官方原创的三国时期女性角色。",
};

export const rank = "s";

export const rarity = "legend";
