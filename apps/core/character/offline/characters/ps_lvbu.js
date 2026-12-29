import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_lvbu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["wushuang", "pssheji"],
	},
};

export const skill = {
	//官盗S吕布
	pssheji: {
		enable: "phaseUse",
		filterCard: true,
		selectCard: -1,
		position: "h",
		locked: false,
		filter(event, player) {
			if (player.hasSkill("pssheji_used")) {
				return false;
			}
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (const card of hs) {
				if (game.checkMod(card, player, "unchanged", "cardEnabled2", player) === false) {
					return false;
				}
			}
			return event.filterCard(get.autoViewAs({ name: "sha" }, hs));
		},
		viewAs: {
			name: "sha",
			storage: { pssheji: true },
		},
		onuse(links, player) {
			player.addTempSkill("pssheji_used", "phaseUseAfter");
		},
		ai: {
			order: 1,
			threaten: 1.1,
		},
		mod: {
			targetInRange(card, player, target) {
				if (card.storage && card.storage.pssheji) {
					return true;
				}
			},
		},
		subSkill: {
			used: {
				audio: "pssheji",
				trigger: { source: "damageSource" },
				charlotte: true,
				forced: true,
				popup: false,
				logTarget: "player",
				filter(event, player) {
					return event.card.storage && event.card.storage.pssheji && event.player.hasCard(card => lib.filter.canBeGained(card, player, event.player) && ["equip1", "equip3", "equip4", "equip6"].includes(get.subtype(card)), "e");
				},
				async content(event, trigger, player) {
					const cards = trigger.player.getCards("e", card => lib.filter.canBeGained(card, player, trigger.player) && ["equip1", "equip3", "equip4", "equip6"].includes(get.subtype(card)));
					if (!cards.length) {
						return;
					}
					await player.gain({ cards, source: trigger.player, animate: "giveAuto" });
				},
			},
		},
	},
};

export const translate = {
	ps_lvbu: "★吕布",
	ps_lvbu_prefix: "★",
	pssheji: "射戟",
	pssheji_info: "出牌阶段限一次。你可以将所有手牌当一张无距离限制的【杀】使用，然后当此【杀】对目标角色造成伤害后，你获得其装备区里的所有武器牌和坐骑牌。",
};

export const characterTitle = {
	ps_lvbu: "虓虎之勇",
};

export const rank = "c";

export const rarity = "rare";
