import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_ganfuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcshushen", "dcshenzhi"],
		names: "甘|null",
		dieAudios: ["ganfuren"],
	},
};

export const skill = {
	//散装版甘夫人
	dcshushen: {
		audio: "shushen",
		trigger: { player: "recoverEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player) && event.num > 0;
		},
		getIndex: event => event.num,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return get.recoverEffect(target, player, player) / 2 + get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let result;
			if (target.isDamaged()) {
				result = await player
					.chooseControl("选项一", "选项二")
					.set("choiceList", [`令${get.translation(target)}回复1点体力`, `你与${get.translation(target)}各摸一张牌`])
					.set("prompt", "淑慎：请选择一项")
					.set("ai", () => {
						return get.event().choice;
					})
					.set(
						"choice",
						(() => {
							if (target.hp <= 2 || get.recoverEffect(target, player, player) > 20) {
								return "选项一";
							}
							return "选项二";
						})()
					)
					.forResult();
			} else {
				result = { control: "选项二" };
			}
			if (result?.control === "选项一") {
				await target.recover();
			} else if (result?.control === "选项二") {
				const drawers = [player, target].sortBySeat(_status.currentPhase);
				await game.asyncDraw(drawers);
			}
		},
	},
	dcshenzhi: {
		audio: "shenzhi",
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("h") > player.hp;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill), "弃置一张手牌，然后回复1点体力")
				.set("logSkill", event.skill)
				.set("ai", card => {
					return get.event().recover - get.value(card);
				})
				.set("recover", get.recoverEffect(player, player, player))
				.forResult();
			event.result.skill_popup = false;
		},
		async content(event, trigger, player) {
			await player.recover();
		},
	},
};

export const translate = {
	dc_ganfuren: "甘夫人",
	dcshushen: "淑慎",
	dcshushen_info: "当你回复1点体力后，你可以选择一名其他角色并选择一项：1.令其回复1点体力；2.你与其各摸一张牌。",
	dcshenzhi: "神智",
	dcshenzhi_info: "准备阶段，若你的手牌数大于体力值，你可以弃置一张手牌，然后回复1点体力。",
};

export const characterTitle = {
	dc_ganfuren: "昭烈皇后",
};

export const rank = "bp";

export const rarity = "epic";
