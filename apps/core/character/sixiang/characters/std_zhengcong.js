import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhengcong: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["stdqiyue", "stdjieji"],
	},
};

export const skill = {
	//郑聪
	stdqiyue: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && player.hasEquipableSlot(1);
		},
		async content(event, trigger, player) {
			const card = game.createCard2("xuanhuafu", "diamond", 5);
			await player.gain(card, "gain2");
		},
	},
	xuanhuafu_skill: {
		equipSkill: true,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			const card = event.card;
			if (card.name != "sha" || !event.isFirstTarget) {
				return false;
			}
			return game.hasPlayer(target => get.distance(target, event.target) == 1 && lib.filter.targetInRange(card, player, target) && lib.filter.targetEnabled2(card, player, target) && !event.targets.includes(target));
		},
		async cost(event, trigger, player) {
			const card = trigger.card;
			const targets = game.filterPlayer(target => get.distance(target, trigger.target) == 1 && lib.filter.targetInRange(card, player, target) && lib.filter.targetEnabled2(card, player, target) && !trigger.targets.includes(target));
			if (targets.length == 1) {
				event.result = { bool: true, targets: targets };
			} else {
				event.result = await player
					.chooseTarget(`宣花斧：为${get.translation(card)}额外指定一个目标`, true, (card, player, target) => {
						return get.event().targetsx.includes(target);
					})
					.set("targetsx", targets)
					.set("ai", target => get.effect(target, get.event().getTrigger().card, get.player(), get.player()))
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const { targets } = event;
			trigger.targets.addArray(targets);
		},
	},
	stdjieji: {
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.player != player && event.player.isIn() && event.card?.name == "sha" && player.getHistory("useCard", evt => evt.card.name == "sha").indexOf(event.getParent("useCard")) == 0 && event.player.countGainableCards(player, "he");
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.gainPlayerCard(target, "he", true);
			const card = get.autoViewAs({ name: "sha", isCard: true });
			if (target.canUse(card, player, false, false)) {
				await target.useCard(card, player, false, "noai");
			}
		},
	},
};

export const translate = {
	std_zhengcong: "标郑聪",
	std_zhengcong_prefix: "标",
	stdqiyue: "起钺",
	stdjieji: "劫击",
	stdqiyue_info: "锁定技，游戏开始时，你从游戏外获得【宣花斧】。",
	stdjieji_info: "锁定技，你每回合使用的首张【杀】对一名其他角色造成伤害后，你获得其一张手牌，然后其视为对你使用一张无距离限制的【杀】。",
	xuanhuafu_skill: "宣花斧",
};

export const characterTitle = {
	std_zhengcong: "蟒绽凶蛇",
};

export const rank = "bm";

export const rarity = "rare";
