import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shuimianzhishen: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["dckeshui"],
		names: "null|null",
	},
};

export const skill = {
	//睡眠之神
	dckeshui: {
		trigger: {
			player: ["phaseAnyBefore"],
		},
		usable: 1,
		check(event, player) {
			if (event.name == "phaseJudge") {
				return player.countCards("j") > 0;
			}
			if (event.name == "phaseDiscard") {
				return player.needsToDiscard();
			}
			return false;
		},
		filter(event, player) {
			return !["phaseZhunbei", "phaseJieshu"].includes(event.name) && !event.skipped;
		},
		prompt2(event, player) {
			return `跳过${get.translation(event.name)}，然后你使用牌堆顶一张牌，此牌结算后对随机一个目标额外结算一次，若此牌不可使用，你获得此牌并跳过本回合你的下个阶段且可再次发动此技能`;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			let card = get.cards(1, true)[0];
			if (player.hasUseTarget(card, void 0, false) || (get.info(card).notarget && lib.filter.cardEnabled(card, player))) {
				let next = player.chooseUseTarget(card, true, false);
				await next;
				let cardx = get.autoViewAs({ name: card.name });
				let useEvent = player.getHistory("useCard", evt => evt.getParent() == next)?.[0];
				if (useEvent?.targets?.length && ["basic", "trick"].includes(get.type(card))) {
					let useNext = player.useCard(cardx, useEvent.targets.slice().randomGet(), false).set("animate", false).set("throw", false);
					useNext.set("_triggered", null);
					await useNext;
				}
			} else {
				await player.gain(card, "draw");
				player.addTempSkill("dckeshui_effect");
				player.getStat().triggerSkill.dckeshui--;
			}
		},
		subSkill: {
			effect: {
				trigger: {
					player: ["phaseAnyBefore"],
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.cancel();
					//trigger.skipped = true;
				},
			},
		},
	},
};

export const translate = {
	shuimianzhishen: "睡眠之神",
	dckeshui: "瞌睡",
	dckeshui_info: "你的回合限一次，你的每个阶段开始时你可跳过此阶段（准备与结束阶段除外），然后你使用牌堆顶一张牌，此牌结算后对随机一个目标额外结算一次，若此牌不可使用，你获得此牌并跳过本回合你的下个阶段且可再次发动此技能。",
};

export const characterTitle = {
	shuimianzhishen: "七七",
};

export const rank = "bm";

export const rarity = "rare";
