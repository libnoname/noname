import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_fengxí: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twqingkou"],
	},
};

export const skill = {
	//冯习
	twqingkou: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => player.canUse("juedou", current, false));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "视为对一名其他角色使用一张【决斗】",
					filterTarget: (card, player, target) => player.canUse("juedou", target, false),
					ai: target => get.effect(target, { name: "juedou" }, player, player),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.addTempSkill("twqingkou_after");
			await player.useCard({
				card: { name: "juedou", isCard: true, storage: { twqingkou: true } },
				targets: [target],
				addCount: false,
			});
		},
		subSkill: {
			after: {
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return event.card.storage && event.card.storage.twqingkou;
				},
				charlotte: true,
				direct: true,
				async content(event, trigger, player) {
					const targets = game
						.filterPlayer(current => {
							return current.hasHistory("sourceDamage", evt => {
								return evt.card === trigger.card;
							});
						})
						.sortBySeat();
					for (const target of targets) {
						target.draw();
						if (target === player) {
							player.skip("phaseJudge");
							game.log(player, "跳过了", "#y判定阶段");
							player.skip("phaseDiscard");
							game.log(player, "跳过了", "#y弃牌阶段");
						}
					}
				},
			},
		},
	},
};

export const translate = {
	tw_fengxí: "冯习",
	twqingkou: "轻寇",
	twqingkou_info: "准备阶段，你可以视为对一名其他角色使用一张【决斗】。然后此牌的伤害来源摸一张牌，若伤害来源包括你，你跳过本回合的判定阶段和弃牌阶段。",
	"#twqingkou1": "哈哈哈哈，鼠辈岂能当我大汉雄师？",
	"#twqingkou2": "凛凛汉将，岂畏江东鼠辈？",
	"#tw_fengxí:die": "陛下，速退白帝……",
};

export const characterTitle = {
	tw_fengxí: "赤胆的忠魂",
};

export const rank = "b";

export const rarity = "rare";
