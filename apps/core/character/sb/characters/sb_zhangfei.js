import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbpaoxiao", "sbxieji"],
	},
};

export const skill = {
	//张飞
	sbpaoxiao: {
		audio: 2,
		mod: {
			cardUsable(card) {
				if (card.name === "sha") {
					return Infinity;
				}
			},
			targetInRange(card, player, target) {
				if (card.name === "sha" && player.getEquips(1).length > 0) {
					return true;
				}
			},
		},
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) {
				return false;
			}
			return player.hasHistory("useCard", evtx => evtx !== event && evtx.card.name === "sha" && evtx.getParent("phaseUse") === evt, event);
		},
		async content(event, trigger, player) {
			if (!trigger.card.storage) {
				trigger.card.storage = {};
			}
			trigger.card.storage.sbpaoxiao = true;
			trigger.baseDamage++;
			trigger.directHit.addArray(game.players);
			player.addTempSkill("sbpaoxiao_effect", "phaseUseAfter");
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCardToPlayered" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card.storage && event.card.storage.sbpaoxiao && event.target.isIn();
				},
				async content(event, trigger, player) {
					trigger.target.addTempSkill("fengyin");
				},
				group: "sbpaoxiao_recoil",
			},
			recoil: {
				audio: "sbpaoxiao",
				charlotte: true,
				trigger: { source: "damageSource" },
				forced: true,
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.sbpaoxiao && event.player.isIn();
				},
				async content(event, trigger, player) {
					await player.loseHp();
					const hs = player.getCards("h", card => lib.filter.cardDiscardable(card, player, "sbpaoxiao_recoil"));
					if (!hs.length) {
						return;
					}
					await player.discard({ cards: [hs.randomGet()] });
				},
			},
		},
	},
	sbxieji: {
		audio: 3,
		trigger: { player: "phaseZhunbeiBegin" },
		logAudio: () => 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					filterTarget: lib.filter.notMe,
					prompt: get.prompt(event.skill),
					prompt2: "和一名其他角色进行“协力”",
					ai: target => get.threaten(target) * Math.sqrt(1 + target.countCards("h")) * (target.isTurnedOver() || target.hasJudge("lebu") ? 0.1 : 1),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			//保证技能cooperation被移除之后 失去该技能
			player.addAdditionalSkill("cooperation", "sbxieji_effect");
			//选择对方的协击条件
			await player.chooseCooperationFor({ target, reason: "sbxieji" }).set("ai", button => {
				let base = 0;
				switch (button.link) {
					case "cooperation_damage":
						base = 0.8;
						break;
					case "cooperation_draw":
						base = 0.1;
						break;
					case "cooperation_discard":
						base = 0.1;
						break;
					case "cooperation_use":
						base = 0.1;
						break;
				}
				return base + Math.random();
			});
			await game.delayx();
		},
		subSkill: {
			effect: {
				audio: "sbxieji3.mp3",
				charlotte: true,
				trigger: { global: "phaseJieshuBegin" },
				direct: true,
				filter(event, player) {
					//判断自己是否有目标为该角色 且已经完成的协力记录
					return player.checkCooperationStatus(event.player, "sbxieji");
				},
				async content(event, trigger, player) {
					game.log(player, "和", trigger.player, "的协力成功");
					const result = await player
						.chooseTarget({
							prompt: "协击：请选择【杀】的目标",
							prompt2: `你和${get.translation(trigger.player)}协力成功，可以视为对至多三名其他角色使用一张【杀】，且此【杀】造成伤害时，你摸等同于伤害值的牌`,
							selectTarget: [1, 3],
							filterTarget: (card, player, target) => player.canUse("sha", target),
							ai: target => {
								const player = _status.event.player;
								return get.effect(target, { name: "sha" }, player, player);
							},
						})
						.forResult();
					if (!result.bool || !result.targets?.length) {
						return;
					}
					player.addTempSkill("sbxieji_reward", "sbxieji_effectAfter");
					await player.useCard({
						card: get.autoViewAs({
							name: "sha",
							isCard: true,
							storage: { sbxieji: true },
						}),
						skill: "sbxieji_effect",
						targets: result.targets,
					});
				},
			},
			reward: {
				charlotte: true,
				trigger: { source: "damageSource" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.sbxieji && event.getParent().type === "card";
				},
				async content(event, trigger, player) {
					await player.draw(trigger.num);
				},
			},
		},
	},
};

export const translate = {
	sb_zhangfei_prefix: "谋",
	sb_zhangfei: "谋张飞",
	sbpaoxiao: "咆哮",
	sbpaoxiao_info: "锁定技。①你使用【杀】无次数限制。②若你的装备区内有武器牌，则你使用【杀】无距离限制。③当你于出牌阶段内使用第二张及以后【杀】时，你获得如下效果：{此【杀】不可被响应且伤害值基数+1；此【杀】指定目标后，目标角色的非锁定技于本回合内失效；此【杀】造成伤害后，若目标角色存活，则你失去1点体力并随机弃置一张手牌。}",
	sbxieji: "协击",
	sbxieji_info: `准备阶段开始时，你可以和一名其他角色进行${get.poptip("rule_xieli")}。其的下个结束阶段开始时，若你与其协力成功，则你可以选择至多三名其他角色。你对这些角色视为使用一张【杀】，且当此【杀】因执行牌面效果造成伤害后，你摸X张牌（X为伤害值）。`,
	"#sbpaoxiao1": "我乃燕人张飞，尔等休走！",
	"#sbpaoxiao2": "战又不战，退又不退，却是何故！",
	"#sbxieji1": "兄弟三人协力，破敌只在须臾！",
	"#sbxieji2": "二哥，俺来助你！",
	"#sbxieji3": "吴贼害我手足，此仇今日当报！",
	"#sb_zhangfei:die": "不恤士卒，终为小人所害！",
};

export const characterTitle = {
	sb_zhangfei: "义付桃园",
};

export const rank = "b";

export const rarity = "legend";
