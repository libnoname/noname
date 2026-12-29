import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jsrg_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		names: "皇甫|嵩",
		skills: ["jsrgguanhuo", "twjuxia"],
		img: "image/character/jsrg_huangfusong.jpg",
		dieAudios: ["jsrg_huangfusong"],
	},
};

export const skill = {
	twjuxia: {
		audio: "jsrgjuxia",
		trigger: {
			player: "phaseZhunbeiBegin",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name === "phaseZhunbei") {
				return !player.hasSkill("jsrgguanhuo", null, false, false);
			} else if (player.hasSkill("twjuxia_used")) {
				return false;
			}
			return event.player !== player && lib.skill.jsrgjuxia.countSkill(event.player) > lib.skill.jsrgjuxia.countSkill(player);
		},
		logTarget: "player",
		derivation: "jsrgguanhuo",
		prompt2(event, player) {
			if (event.name !== "phaseZhunbei") {
				return `令${get.translation(event.card)}对你无效，然后你摸两张牌`;
			}
			return `获得技能〖观火〗`;
		},
		frequent(event, player) {
			return event.name === "phaseZhunbei";
		},
		check(event, player) {
			return event.name === "phaseZhunbei" || get.effect(player, { name: "draw" }, player, player) * 2 - get.effect(player, event.card, event.player, player) > 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				await player.addSkills("jsrgguanhuo");
			} else {
				player.addTempSkill("twjuxia_used");
				trigger.excluded.add(player);
				game.log(trigger.card, "对", player, "无效");
				await player.draw(2);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (lib.skill.jsrgjuxia.countSkill(target) >= lib.skill.jsrgjuxia.countSkill(player)) {
						return;
					}
					if (card && (card.cards || card.isCard) && !target.hasSkill("twjuxia_used")) {
						return [0, 0.5, 0, 0.5];
					}
				},
			},
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
};

export const translate = {
	tw_jsrg_huangfusong: "TW起皇甫嵩",
	tw_jsrg_huangfusong_prefix: "TW|起",
	twjuxia: "居下",
	twjuxia_info: `①每回合限一次，其他角色使用牌指定你为目标后，若其技能数多于你，则你可以令此牌对你无效，然后你摸两张牌。②准备阶段，若你没有${get.poptip("jsrgguanhuo")}，则你可以获得之。`,
};

export const characterTitle = {
	//跟上面的何进同理
	tw_jsrg_huangfusong: "安危定倾",
};

export const rank = "s";

export const rarity = "legend";
