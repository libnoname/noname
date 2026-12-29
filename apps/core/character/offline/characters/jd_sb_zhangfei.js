import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jdsbpaoxiao", "sbxieji"],
		dieAudios: ["sb_zhangfei"],
	},
};

export const skill = {
	//九鼎-张飞
	jdsbpaoxiao: {
		audio: "sbpaoxiao",
		inherit: "sbpaoxiao",
		async content(event, trigger, player) {
			if (!trigger.card.storage) {
				trigger.card.storage = {};
			}
			trigger.card.storage.jdsbpaoxiao = true;
			trigger.baseDamage++;
			trigger.directHit.addArray(game.players);
			player.addTempSkill(`${event.name}_effect`, "phaseUseAfter");
		},
		subSkill: {
			effect: {
				inherit: "sbpaoxiao_effect",
				filter(event, player) {
					return event.card.storage && event.card.storage.jdsbpaoxiao && event.target.isIn();
				},
				group: "jdsbpaoxiao_recoil",
			},
			recoil: {
				inherit: "sbpaoxiao_recoil",
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.jdsbpaoxiao && event.player.isIn();
				},
				async content(event, trigger, player) {
					await player.loseHp();
					if (player.countDiscardableCards(trigger.player, "h")) {
						await trigger.player.discardPlayerCard(player, "h", true);
					}
				},
			},
		},
	},
};

export const translate = {
	jd_sb_zhangfei: "九鼎张飞",
	jd_sb_zhangfei_prefix: "九鼎",
	jdsbpaoxiao: "咆哮",
	jdsbpaoxiao_info: "锁定技。①你使用【杀】无次数限制。②若你的装备区内有武器牌，则你使用【杀】无距离限制。③当你于出牌阶段内使用第二张及以后【杀】时，你获得如下效果：{此【杀】不可被响应且伤害值基数+1；此【杀】指定目标后，目标角色的非锁定技于本回合内失效；此【杀】造成伤害后，若目标角色存活，则你失去1点体力且其弃置你一张手牌。}",
};

export const characterTitle = {
	jd_sb_zhangfei: "武动乾坤",
};

export const rank = "bp";

export const rarity = "rare";
