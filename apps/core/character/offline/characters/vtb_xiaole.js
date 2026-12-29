import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	vtb_xiaole: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["vtbleyu", "vtbyuanli"],
		names: "null|乐",
	},
};

export const skill = {
	//小乐
	vtbleyu: {
		audio: 1,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return player.countCards("he") >= 3;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2("vtbleyu", trigger.player),
					selectCard: 3,
					position: "he",
					chooseonly: true,
					ai: card => {
						if (ui.selected.cards.length === 2) {
							return 10 - get.value(card);
						}
						if (get.event().effect > 0) {
							return 6 - get.value(card);
						}
						return 0;
					},
				})
				.set("effect", trigger.player.hasJudge("lebu") ? 0 : get.effect(trigger.player, { name: "lebu" }, player, player))
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			const judgeResult = await trigger.player
				.judge({
					judge: lib.card.lebu.judge,
					judge2: lib.card.lebu.judge2,
				})
				.forResult();
			if (!judgeResult.bool) {
				trigger.player.skip("phaseUse");
			}
		},
		ai: {
			expose: 0.3,
			threaten: 2.9,
		},
	},
	vtbyuanli: {
		audio: 1,
		trigger: { global: ["phaseUseSkipped", "phaseUseCancelled"] },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("vtbyuanli"),
					filterTarget: lib.filter.notMe,
					ai: target => get.attitude(player, target) + 1,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await game.asyncDraw([player, target].sortBySeat(_status.currentPhase));
		},
		ai: {
			expose: 0.1,
		},
	},
};

export const translate = {
	vtb_xiaole: "小乐",
	vtbleyu: "乐虞",
	vtbleyu_info: "一名角色的回合开始时，你可以弃置三张牌令其判定。若结果不为♥，其跳过本回合的出牌阶段。",
	vtbyuanli: "媛丽",
	vtbyuanli_info: "一名角色跳过出牌阶段后，你可以与一名其他角色各摸一张牌。",
	"#vtbleyu1": "虞歌爱晚，此间为乐。",
	"#vtbyuanli1": "媛媛相携，心有灵犀。",
	"#vtb_xiaole:die": "呜呜……你欺负人家……",
};

export const characterTitle = {
	vtb_xiaole: "虚拟偶像",
};

export const rank = "s";

export const rarity = "legend";
