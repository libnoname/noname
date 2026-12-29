import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["yanxiao", "anxian"],
		names: "桥|null",
	},
};

export const skill = {
	yanxiao: {
		audio: 2,
		enable: "phaseUse",
		filterCard: { suit: "diamond" },
		filterTarget(card, player, target) {
			return target.canAddJudge({ name: "yanxiao_card" });
		},
		check(card) {
			return 7 - get.value(card);
		},
		position: "he",
		filter(event, player) {
			return player.hasCards("he", { suit: "diamond" });
		},
		discard: false,
		lose: false,
		delay: false,
		prepare: "give",
		async content(event, trigger, player) {
			const { target, cards } = event;
			game.addGlobalSkill("yanxiao_global");
			await target.addJudge({ name: "yanxiao_card" }, cards);
			await game.delay();
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					const harmfulJudge = target.hasCards(
						"j",
						card =>
							get.effect(
								target,
								{
									name: card.viewAs || card.name,
									cards: [card],
								},
								target,
								target
							) < 0
					);
					return harmfulJudge ? 1 : 0;
				},
			},
		},
	},
	yanxiao_global: {
		trigger: { player: "phaseJudgeBegin" },
		forced: true,
		filter(event, player) {
			return player.hasCards("j") && player.hasJudge("yanxiao_card");
		},
		async content(event, trigger, player) {
			await player.gain({ cards: player.getCards("j"), animate: "gain2" });
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (get.type(card) === "delay" && target.hasJudge("yanxiao_card")) {
						return [0, 0.1];
					}
				},
			},
		},
	},
	anxian: {
		audio: 2,
		group: ["anxian_source", "anxian_target"],
		subSkill: {
			source: {
				audio: "anxian",
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					return event.card && event.card.name === "sha";
				},
				check(event, player) {
					return get.damageEffect(event.player, player, player) <= 0;
				},
				async content(event, trigger, player) {
					if (trigger.player.hasCards("h")) {
						await trigger.player.chooseToDiscard({ forced: true });
					}
					const drawEvent = player.draw();
					trigger.cancel();
					await drawEvent;
				},
			},
			target: {
				audio: "anxian",
				trigger: { target: "useCardToTargeted" },
				direct: true,
				filter(event, player) {
					return event.card.name === "sha" && player.hasCards("h");
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard({
							prompt: get.prompt2("anxian"),
							ai: card => {
								if (get.attitude(player, trigger.player) > 0) {
									return 9 - get.value(card);
								}
								if (player.hasCards("h", { name: "shan" })) {
									return -1;
								}
								return 7 - get.value(card);
							},
						})
						.set("logSkill", "anxian")
						.forResult();
					if (!result.bool) {
						return;
					}
					const drawEvent = trigger.player.draw();
					trigger.getParent()?.excluded.push(player);
					await drawEvent;
				},
			},
		},
	},
};

export const translate = {
	sp_daqiao: "☆SP大乔",
	sp_daqiao_prefix: "☆SP",
	yanxiao: "言笑",
	yanxiao_info: `出牌阶段，你可以将一张♦牌置于一名角色的判定区内，称为“言笑”牌。判定区内有“言笑”牌的角色下个判定阶段开始时，其获得判定区里的所有牌。`,
	anxian: "安娴",
	anxian_info: "当你使用【杀】对目标角色造成伤害时，你可以防止此伤害，令其弃置一张手牌，然后你摸一张牌；当你成为【杀】的目标后，你可以弃置一张手牌，令此【杀】对你无效，然后此【杀】的使用者摸一张牌。",
	"#yanxiao1": "倾心一笑，愿君驻足。",
	"#yanxiao2": "英雄壮志，红颜无怨。",
	"#anxian1": "大恩不言谢哦~",
	"#anxian2": "伯符，不用担心我！",
};

export const characterTitle = {
	sp_daqiao: "韶光易逝",
};

export const rank = "bm";

export const rarity = "rare";
