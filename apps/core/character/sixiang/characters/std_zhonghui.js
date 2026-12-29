import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdxingfa"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//钟会
	stdxingfa: {
		audio: "gzpaiyi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return (
				player.getHp() <= player.countCards("h") &&
				game.hasPlayer(function (current) {
					return current != player;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "对一名其他角色造成1点伤害", function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].damage("nocard");
		},
		ai: {
			expose: 0.25,
			threaten: 1.7,
		},
	},
};

export const translate = {
	std_zhonghui: "标钟会",
	std_zhonghui_prefix: "标",
	stdxingfa: "兴伐",
	stdxingfa_info: "准备阶段，若你的手牌数不小于体力值，你可以对一名其他角色造成1点伤害。",
};

export const characterTitle = {
	std_zhonghui: "一将功成",
};

export const rank = "bp";

export const rarity = "epic";
