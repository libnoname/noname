import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_panfeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdkuangfu"],
		dieAudios: ["re_panfeng"],
	},
};

export const skill = {
	stdkuangfu: {
		audio: "xinkuangfu",
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			if (player.hasSkill("stdkuangfu_used")) {
				return false;
			}
			return player.isPhaseUsing() && event.card && event.card.name === "sha" && event.player !== player && event.player.isIn();
		},
		async content(event, trigger, player) {
			player.addTempSkill("stdkuangfu_used", "phaseChange");
			if (trigger.player.hp < player.hp) {
				await player.draw(2);
			} else {
				await player.loseHp();
			}
		},
		ai: {
			halfneg: true,
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	std_panfeng: "标潘凤",
	std_panfeng_prefix: "标",
	stdkuangfu: "狂斧",
	stdkuangfu_info: "锁定技，出牌阶段限一次。当你使用【杀】对其他角色造成伤害后，若其体力值：小于你，你摸两张牌；不小于你，你失去1点体力。",
};

export const characterTitle = {
	std_panfeng: "桀骜不驯",
};

export const rank = "d";

export const rarity = "junk";
