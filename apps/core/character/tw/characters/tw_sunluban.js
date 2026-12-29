import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twzenhui", "xinjiaojin"],
		dieAudios: ["xin_sunluban"],
	},
};

export const skill = {
	//TW孙鲁班
	twzenhui: {
		audio: "xinzenhui",
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length !== 1) {
				return false;
			}
			const card = event.card;
			if (card.name !== "sha" && (get.type(card, null, false) !== "trick" || get.color(card, false) !== "black")) {
				return false;
			}
			if (!player.isPhaseUsing() || player.hasSkill("twzenhui2")) {
				return false;
			}
			return game.hasPlayer(current => current !== player && current !== event.target && lib.filter.targetEnabled2(card, player, current) && lib.filter.targetInRange(card, player, current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => {
						if (player === target) {
							return false;
						}
						const evt = _status.event.getTrigger();
						return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
					},
					ai: target => {
						const trigger = _status.event.getTrigger();
						const player = _status.event.player;
						return Math.max(target.hasGainableCards(player, "hej") ? get.effect(target, { name: "shunshou" }, player, player) : 0, get.effect(target, trigger.card, player, player));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("twzenhui2", "phaseUseAfter");
			const target = event.targets[0];
			const str = get.translation(target);
			event.target = target;
			let index = 0;
			if (target.hasGainableCards(player, "hej")) {
				const controlResult = await player
					.chooseControl({
						choiceList: [`令${str}也成为${get.translation(trigger.card)}的目标`, `获得${str}区域里的一张牌，然后${str}成为${get.translation(trigger.card)}的使用者`],
						ai: () => {
							const trigger = _status.event.getTrigger();
							const player = _status.event.player;
							const target = _status.event.getParent().target;
							return (target.hasGainableCards(player, "hej") ? get.effect(target, { name: "shunshou" }, player, player) : 0) > get.effect(target, trigger.card, player, player) ? 1 : 0;
						},
					})
					.forResult();
				index = controlResult.index;
			}
			if (index === 1) {
				trigger.untrigger();
				trigger.getParent().player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
				await player.gainPlayerCard({
					target,
					forced: true,
					position: "hej",
				});
			} else {
				game.log(target, "成为了", trigger.card, "的额外目标");
				trigger.getParent().targets.push(target);
			}
		},
	},
	twzenhui2: { charlotte: true },
};

export const translate = {
	tw_sunluban: "TW孙鲁班",
	tw_sunluban_prefix: "TW",
	twzenhui: "谮毁",
	twzenhui_info: "出牌阶段限一次，当你使用【杀】或黑色普通锦囊牌指定目标时，你可选择另一名能成为此牌目标的其他角色并选择一项：①令其也成为此牌的目标。②获得其区域里的一张牌，然后将此牌的使用者改为该角色。",
};

export const characterTitle = {
	//称号和原画来自阵面对决
	tw_sunluban: "宫邻金虎",
};

export const rank = "bm";

export const rarity = "rare";
