import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_pangde: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dragtaiguan", "mashu"],
	},
};

export const skill = {
	//龙起襄樊
	//龙庞德
	dragtaiguan: {
		audio: "juesi",
		enable: "phaseUse",
		usable(skill, player) {
			return Math.max(1, player.getDamagedHp());
		},
		filterCard: true,
		filterTarget(card, player, target) {
			return player.inRange(target) && target.countDiscardableCards(target, "he");
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target.chooseToDiscard("he", true).forResult();
			if (result.cards[0].name !== "sha" && player.getHp() <= target.getHp()) {
				await player.chooseUseTarget("juedou", true, [target]);
			}
		},
	},
};

export const translate = {
	drag_pangde: "龙庞德",
	drag_pangde_prefix: "龙",
	dragtaiguan: "抬棺",
	dragtaiguan_info: "出牌阶段限X次，你可以弃置一张牌并令攻击范围内的一名其他角色弃置一张牌，若其弃置的不为【杀】且你的体力不大于其，你视为对其使用一张【决斗】（X为你损失的体力且至少为1）。",
};

export const characterTitle = {
	drag_pangde: "义怒气壮",
};

export const rank = "bp";

export const rarity = "rare";
