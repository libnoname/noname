import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_jiakui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdzhongzuo", "stdwanlan"],
	},
};

export const skill = {
	//贾逵
	stdzhongzuo: {
		audio: "zhongzuo",
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return ["damage", "sourceDamage"].some(key => player.hasHistory(key));
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await game.asyncDraw([trigger.player, player].sortBySeat());
		},
	},
	stdwanlan: {
		audio: "wanlan",
		inherit: "wanlan",
		filter(event, player) {
			return event.player != player && event.player.hp <= 0 && player.countCards("h");
		},
		check(event, player) {
			if (get.attitude(player, event.player) < 4) {
				return false;
			}
			if (player.countCards("hs", card => player.canSaveCard(card, event.player)) >= 1 - event.player.hp) {
				return false;
			}
			if (event.player == player || event.player == get.zhu(player)) {
				return true;
			}
			if (get.recoverEffect(event.player, player, player) <= 0) {
				return false;
			}
			return !player.hasUnknown();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { player: target } = trigger;
			if (player.countCards("h")) {
				await player.give(player.getCards("h"), target);
			}
			await target.recoverTo(1);
		},
	},
};

export const translate = {
	std_jiakui: "标贾逵",
	std_jiakui_prefix: "标",
	stdzhongzuo: "忠佐",
	stdzhongzuo_info: "锁定技，一名角色的回合结束时，若你本回合造成或受到过伤害，你与其各摸一张牌。",
	stdwanlan: "挽澜",
	stdwanlan_info: "限定技，其他角色进入濒死时，你可以交给其所有手牌，然后其回复体力至1点。",
};

export const characterTitle = {
	std_jiakui: "力挽狂澜",
};

export const rank = "b";

export const rarity = "rare";
