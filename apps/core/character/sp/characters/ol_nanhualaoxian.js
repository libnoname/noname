import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_nanhualaoxian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olqingshu", "olshoushu", "olhedao"],
		names: "庄|周",
	},
};

export const skill = {
	//OL南华老仙
	olhedao: {
		audio: 3,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "dyingAfter"],
		},
		filter(event, player) {
			if (event.name === "dying") {
				return game.getAllGlobalHistory("everything", evt => evt.name === "dying" && evt.player === player).indexOf(event) === 0;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		priority: 12, //本体御用优先级
		async content(event, trigger, player) {
			player.storage[event.name] = 2 + (trigger.name === "dying");
			player.markSkill(event.name);
		},
		intro: { content: "至多拥有#册“天书”" },
		getLimit(player) {
			const num = player.storage.olhedao;
			return typeof num === "number" ? num : 1;
		},
		//时机
		tianshuTrigger: [
			//用牌相关
			{
				fromIndex: 1,
				name: "当你使用牌后",
				effect: {
					trigger: { player: "useCardAfter" },
				},
			},
			{
				fromIndex: 2,
				name: "当你使用或打出【闪】时",
				effect: {
					trigger: { player: ["useCard", "respond"] },
					filter(event, player) {
						return event.card.name === "shan";
					},
				},
			},
			{
				fromIndex: 2,
				name: "当你成为【杀】的目标时",
				effect: {
					trigger: { target: "useCardToTarget" },
					filter(event, player) {
						return event.card.name === "sha";
					},
				},
			},
			{
				fromIndex: 2,
				name: "当你成为普通锦囊牌的目标后",
				effect: {
					trigger: { target: "useCardToTargeted" },
					filter(event, player) {
						return get.type(event.card) === "trick";
					},
				},
			},
			{
				fromIndex: 1,
				name: "其他角色对你使用牌后",
				effect: {
					trigger: { global: "useCardAfter" },
					filter(event, player) {
						return event.player !== player && event.targets?.includes(player);
					},
				},
			},
			{
				fromIndex: 3,
				name: "一名角色使用【南蛮入侵】或【万箭齐发】后",
				effect: {
					trigger: { global: "useCardAfter" },
					filter(event, player) {
						return ["nanman", "wanjian"].includes(event.card?.name);
					},
				},
			},
			{
				fromIndex: 2,
				name: "当你使用牌被抵消后",
				effect: {
					trigger: { player: ["eventNeutralized", "shaMiss"] },
					filter(event, player) {
						return event.type === "card";
					},
				},
			},
			//失去牌相关
			{
				fromIndex: 1,
				name: "当你失去手牌后",
				effect: {
					trigger: {
						player: "loseAfter",
						global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
					},
					filter(event, player) {
						return event.getl?.(player)?.hs?.length;
					},
				},
			},
			{
				fromIndex: 3,
				name: "当你失去装备牌后",
				effect: {
					trigger: {
						player: "loseAfter",
						global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
					},
					filter(event, player) {
						return event.getl?.(player)?.cards2?.some(i => get.type(i, null, player) === "equip");
					},
				},
			},
			{
				fromIndex: 2,
				name: "当你于回合外失去红色牌后",
				effect: {
					trigger: {
						player: "loseAfter",
						global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
					},
					filter(event, player) {
						return _status.currentPhase !== player && event.getl?.(player)?.cards2?.some(i => get.color(i, player) === "red");
					},
				},
			},
			{
				fromIndex: 3,
				name: "一名角色失去最后的手牌后",
				effect: {
					trigger: {
						global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
					},
					filter(event, player) {
						return game.hasPlayer(target => !target.countCards("h") && event.getl?.(target)?.hs?.length);
					},
				},
			},
			//判定相关
			{
				fromIndex: 2,
				name: "当一张判定牌生效前",
				effect: {
					trigger: { global: "judge" },
				},
			},
			{
				fromIndex: 2,
				name: "当一张判定牌生效后",
				effect: {
					trigger: { global: "judgeAfter" },
				},
			},
			//阶段相关
			{
				fromIndex: 2,
				name: "每轮开始时",
				effect: {
					trigger: { global: "roundStart" },
				},
			},
			{
				fromIndex: 2,
				name: "准备阶段",
				effect: {
					trigger: { player: "phaseZhunbeiBegin" },
				},
			},
			{
				fromIndex: 2,
				name: "摸牌阶段开始时",
				effect: {
					trigger: { player: "phaseDrawBegin" },
				},
			},
			{
				fromIndex: 2,
				name: "出牌阶段开始时",
				effect: {
					trigger: { player: "phaseUseBegin" },
				},
			},
			{
				fromIndex: 2,
				name: "弃牌阶段开始时",
				effect: {
					trigger: { player: "phaseDiscardBegin" },
				},
			},
			{
				fromIndex: 2,
				name: "结束阶段",
				effect: {
					trigger: { player: "phaseJieshuBegin" },
				},
			},
			//伤害相关
			{
				fromIndex: 2,
				name: "当你造成伤害后",
				effect: {
					trigger: { source: "damageSource" },
				},
			},
			{
				fromIndex: 2,
				name: "当你受到伤害后",
				effect: {
					trigger: { player: "damageEnd" },
				},
			},
			{
				fromIndex: 2,
				name: "当你的体力值变化后",
				effect: {
					trigger: { player: "changeHpEnd" },
					filter(event, player) {
						return event.changedHp != 0;
					},
				},
			},
			{
				fromIndex: 3,
				name: "当你使用【杀】造成伤害后",
				effect: {
					trigger: { source: "damageSource" },
					filter(event, player) {
						return event.card?.name === "sha";
					},
				},
			},
			{
				fromIndex: 2,
				name: "一名角色受到【杀】造成的伤害后",
				effect: {
					trigger: { global: "damageEnd" },
					filter(event, player) {
						return event.card?.name === "sha";
					},
				},
			},
			{
				fromIndex: 2,
				name: "一名角色造成伤害时",
				effect: {
					trigger: { global: "damageBegin3" },
					filter(event, player) {
						return event.source?.isIn();
					},
				},
			},
			{
				fromIndex: 2,
				name: "一名角色受到伤害时",
				effect: {
					trigger: { global: "damageBegin4" },
				},
			},
			{
				fromIndex: 3,
				name: "一名角色受到属性伤害后",
				effect: {
					trigger: { global: "damageEnd" },
					filter(event, player) {
						return event.hasNature();
					},
				},
			},
			//其他
			{
				fromIndex: 3,
				name: "一名角色进入濒死状态时",
				effect: {
					trigger: { global: "dying" },
				},
			},
			{
				fromIndex: 3,
				name: "其他角色死亡后",
				effect: {
					trigger: { global: "dieAfter" },
					filter(event, player) {
						return event.player !== player;
					},
				},
			},
			{
				fromIndex: 2,
				name: "一名角色进入连环状态后",
				effect: {
					trigger: { global: "linkAfter" },
					filter(event, player) {
						return event.player.isLinked();
					},
				},
			},
		],
		//执行
		tianshuContent: [
			{
				toIndex: 1,
				name: "你可以摸一张牌",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.draw();
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以弃置一名角色区域内的一张牌",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target.hasCards("hej"));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
								return target.hasCards("hej");
							})
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "guohe" }, player, player);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.discardPlayerCard(event.targets[0], "hej", true);
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以观看牌堆顶三张牌，然后将这些牌以任意顺序置于牌堆顶或牌堆底",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.chooseToGuanxing(3);
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以弃置任意张牌并摸等量张牌",
				effect: {
					filter(event, player) {
						return player.hasCards("he", card => {
							if (get.position(card) === "h" && _status.connectMode) {
								return true;
							}
							return lib.filter.cardDiscardable(card, player);
						});
					},
					async cost(event, trigger, player) {
						const name = event.skill;
						event.result = await player.chooseToDiscard(get.prompt2(name), "he", [1, Infinity], "chooseonly", "allowChooseAll").set("ai", lib.skill.zhiheng.check).forResult();
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.discard(event.cards);
						await player.draw(event.cards.length);
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以获得造成伤害的牌",
				filter: item => item.includes("伤害"),
				effect: {
					filter(event, player) {
						return get.itemtype(event.cards) === "cards" && event.cards.someInD();
					},
					prompt2(event, player) {
						return "获得" + get.translation(event.cards.filterInD());
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.gain(trigger.cards.filterInD(), "gain2");
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以视为使用一张无距离和次数限制的【杀】",
				effect: {
					filter(event, player) {
						const card = new lib.element.VCard({ name: "sha", isCard: true });
						return player.hasUseTarget(card, false);
					},
					direct: true,
					async content(event, trigger, player) {
						const card = new lib.element.VCard({ name: "sha", isCard: true });
						await player
							.chooseUseTarget(get.prompt2(event.name), card, false, "nodistance")
							.set("oncard", () => {
								const event = _status.event.getParent(2);
								lib.skill.olhedao.tianshuClear(event.name, event.player);
							})
							.set("logSkill", event.name);
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以获得一名角色区域内的一张牌",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target.hasCards("hej"));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
								return target.hasCards("hej");
							})
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "shunshou" }, player, player);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.gainPlayerCard(event.targets[0], "hej", true);
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以回复1点体力",
				effect: {
					filter(event, player) {
						return player.isDamaged();
					},
					check(event, player) {
						return get.recoverEffect(player, player, player) > 0;
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.recover();
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以摸三张牌，然后弃置一张牌",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.draw(3);
						await player.chooseToDiscard("he", true);
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以将手牌摸至体力上限（至多摸五张）",
				effect: {
					filter(event, player) {
						return player.countCards("h") < player.maxHp;
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.drawTo(Math.min(player.maxHp, player.countCards("h") + 5));
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以令一名角色的非锁定技失效直到其下个回合开始",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => !target.hasSkill("fengyin"));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
								return !target.hasSkill("fengyin");
							})
							.set("ai", target => {
								const player = get.player();
								return (
									-get.sgn(get.attitude(player, target)) *
									(target.getSkills(null, false, false).filter(skill => {
										return !get.is.locked(skill);
									}).length +
										1) *
									(target === _status.currentPhase ? 10 : 1)
								);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const target = event.targets[0];
						lib.skill.olhedao.tianshuClear(event.name, player);
						target.addTempSkill("fengyin", { player: "phaseBegin" });
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以令一名角色摸两张牌并将武将牌翻面",
				effect: {
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill))
							.set("ai", target => {
								const player = get.player(),
									draw = 2;
								if (target.hasSkillTag("noturn")) {
									return 0;
								}
								const att = get.attitude(player, target),
									current = _status.currentPhase;
								const dis = current ? get.distance(current, target, "absolute") : 1;
								if (att == 0) {
									return target.hasJudge("lebu") ? Math.random() / 3 : Math.sqrt(get.threaten(target)) / 5 + Math.random() / 2;
								}
								if (att > 0) {
									if (target.isTurnedOver()) {
										return att + draw;
									}
									if (current && target.getSeatNum() > current.getSeatNum()) {
										return att + draw / 3;
									}
									return (10 * Math.sqrt(Math.max(0.01, get.threaten(target)))) / (3.5 - draw) + dis / (2 * game.countPlayer());
								} else {
									if (target.isTurnedOver()) {
										return att - draw;
									}
									if (current && target.getSeatNum() <= current.getSeatNum()) {
										return -att + draw / 3;
									}
									return (4.25 - draw) * 10 * Math.sqrt(Math.max(0.01, get.threaten(target))) + (2 * game.countPlayer()) / dis;
								}
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const target = event.targets[0];
						lib.skill.olhedao.tianshuClear(event.name, player);
						await target.draw(2);
						await target.turnOver();
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以令此牌对你无效",
				filter: item => item.includes("你成为") && (item.includes("的目标时") || item.includes("的目标后")),
				effect: {
					prompt2(event, player) {
						return "令" + get.translation(event.card) + "对你无效";
					},
					check(event, player) {
						return get.effect(player, event.card, event.player, player) < 0;
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						trigger.getParent().excluded.add(player);
						game.log(trigger.card, "对", player, "无效");
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以令一名其他角色判定，若判定结果为黑桃，则其受到2点雷属性伤害",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target !== player);
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
							.set("ai", target => {
								const player = get.player();
								if (target.hasSkill("hongyan")) {
									return 0;
								}
								return get.damageEffect(target, player, player, "thunder");
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const target = event.targets[0];
						lib.skill.olhedao.tianshuClear(event.name, player);
						const result = await target
							.judge(card => {
								return get.suit(card) === "spade" ? -4 : 0;
							})
							.set("judge2", result => (result.bool === false ? true : false))
							.forResult();
						if (result?.bool === false) {
							await target.damage(2, "thunder");
						}
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以打出一张手牌替换此判定牌",
				filter: item => item.includes("判定牌生效前"),
				effect: {
					filter(event, player) {
						return player.countCards("hs");
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hs", card => {
								const player = get.player();
								const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
								if (mod2 != "unchanged") {
									return mod2;
								}
								const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
								if (mod != "unchanged") {
									return mod;
								}
								return true;
							})
							.set("ai", card => {
								const trigger = get.event().getTrigger();
								const { player, judging } = get.event();
								const result = trigger.judge(card) - trigger.judge(judging);
								const attitude = get.attitude(player, trigger.player);
								if (attitude == 0 || result == 0) {
									return 0;
								}
								if (attitude > 0) {
									return result - get.value(card) / 2;
								} else {
									return -result - get.value(card) / 2;
								}
							})
							.set("judging", trigger.player.judging[0])
							.forResult();
					},
					popup: false,
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
						await next;
						const { cards } = next;
						if (cards?.length) {
							if (trigger.player.judging[0].clone) {
								trigger.player.judging[0].clone.classList.remove("thrownhighlight");
								game.broadcast(card => {
									if (card.clone) {
										card.clone.classList.remove("thrownhighlight");
									}
								}, trigger.player.judging[0]);
								game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
							}
							player.$gain2(trigger.player.judging);
							await player.gain(trigger.player.judging);
							trigger.player.judging[0] = cards[0];
							trigger.orderingCards.addArray(cards);
							game.log(trigger.player, "的判定牌改为", cards);
							await game.delay(2);
						}
					},
					ai: {
						rejudge: true,
						tag: { rejudge: 1 },
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以获得此判定牌",
				filter: item => item.includes("判定牌生效后"),
				effect: {
					filter(event, player) {
						return get.position(event.result.card, true) === "o";
					},
					check(event, player) {
						return get.value(event.result.card) > 0;
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.gain(trigger.result.card, "gain2");
					},
				},
			},
			{
				toIndex: 2,
				name: "若你不是体力上限唯一最高的角色，则你可以增加1点体力上限",
				filter: item => item.includes("判定牌生效后"),
				effect: {
					filter(event, player) {
						return !player.isMaxMaxHp(true);
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.gainMaxHp();
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以与一名已受伤角色拼点，若你赢，你获得其两张牌",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target.isDamaged() && player.canCompare(target));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
								return target.isDamaged() && player.canCompare(target);
							})
							.set("ai", target => {
								if (!get.event().goon) {
									return 0;
								}
								const player = get.player();
								return -get.attitude(player, target) * (1 + target.countCards("he"));
							})
							.set(
								"goon",
								player.hasCard(card => {
									const val = get.value(card);
									if (val < 0) {
										return true;
									}
									if (val <= 5) {
										return card.number >= 12;
									}
									if (val <= 6) {
										return card.number >= 13;
									}
									return false;
								}, "h")
							)
							.forResult();
					},
					async content(event, trigger, player) {
						const target = event.targets[0];
						lib.skill.olhedao.tianshuClear(event.name, player);
						const result = await player.chooseToCompare(target).forResult();
						if (result?.bool) {
							await player.gainPlayerCard(target, 2, "he", true);
						}
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以令至多两名角色各摸一张牌",
				effect: {
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), [1, 2])
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "draw" }, player, player);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const { targets } = event;
						lib.skill.olhedao.tianshuClear(event.name, player);
						if (targets.length === 1) {
							await targets[0].draw();
						} else {
							await game.asyncDraw(targets);
							await game.delayx();
						}
					},
				},
			},
			{
				toIndex: 1,
				name: "你可以令一名角色的手牌上限+2直到其回合结束",
				effect: {
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill))
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "draw" }, player, player) * (1 + target.countCards("h"));
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const target = event.targets[0];
						lib.skill.olhedao.tianshuClear(event.name, player);
						target.addTempSkill("olhedao_hand", { player: "phaseEnd" });
						target.addMark("olhedao_hand", 2, false);
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以获得两张非基本牌",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						let list = [];
						while (list.length < 2) {
							const card = get.cardPile(card => get.type(card) !== "basic" && !list.includes(card));
							if (card) {
								list.push(card);
							} else {
								break;
							}
						}
						if (list.length) {
							await player.gain(list, "gain2");
						}
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以获得两张锦囊牌",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						let list = [];
						while (list.length < 2) {
							const card = get.cardPile(card => get.type2(card) === "trick" && !list.includes(card));
							if (card) {
								list.push(card);
							} else {
								break;
							}
						}
						if (list.length) {
							await player.gain(list, "gain2");
						}
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以摸三张牌并将武将牌翻面",
				effect: {
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.draw(3);
						await player.turnOver();
					},
				},
			},
			{
				toIndex: 3,
				name: "你可令你对一名角色使用牌无距离和任何次数限制直到回合结束",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => !player.getStorage("olhedao_effect").includes(target));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
								return !player.getStorage("olhedao_effect").includes(target);
							})
							.set("ai", target => {
								const player = get.player();
								return 1145141919810 - get.attitude(player, target);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						player.addTempSkill("olhedao_effect", { player: "phaseEnd" });
						player.markAuto("olhedao_effect", event.targets);
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以弃置两张牌，令你与一名其他角色各回复1点体力",
				effect: {
					filter(event, player) {
						return (
							player.countCards("he", card => {
								if (get.position(card) === "h" && _status.connectMode) {
									return true;
								}
								return lib.filter.cardDiscardable(card, player);
							}) >= 2 && game.hasPlayer(target => target != player)
						);
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseCardTarget({
								prompt: get.prompt2(event.skill),
								filterTarget: lib.filter.notMe,
								filterCard: lib.filter.cardDiscardable,
								selectCard: 2,
								position: "he",
								ai1(card) {
									return 7 - get.value(card);
								},
								ai2(target) {
									const player = get.player();
									return get.recoverEffect(target, player, player) + get.recoverEffect(player, player, player);
								},
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const { targets, cards } = event,
							[target] = targets;
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.discard(cards);
						await player.recover();
						await target.recover();
					},
				},
			},
			{
				toIndex: 2,
				name: "你可令此伤害+1",
				filter: item => item.includes("伤害时"),
				effect: {
					logTarget: "player",
					check(event, player) {
						const target = event.player;
						return get.damageEffect(target, event.source, player) > 0 && !target.hasSkillTag("filterDamage", null, { player: event.source, card: event.card });
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						trigger.num++;
						game.log(trigger.player, "受到的伤害", "#y+1");
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以失去1点体力并摸三张牌",
				effect: {
					check(event, player) {
						return player.countCards("hs", card => player.canSaveCard(card, player)) + player.getHp() - 1 > 0;
					},
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						await player.loseHp();
						await player.draw(3);
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以交换两名角色的手牌",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target.countCards("h"));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(
								get.prompt2(event.skill),
								(card, player, target) => {
									if (!ui.selected.targets.length) {
										return true;
									}
									return target.countCards("h") + ui.selected.targets[0].countCards("h") > 0;
								},
								2
							)
							.set("complexTarget", true)
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, "dimeng", player, player);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const { targets } = event;
						lib.skill.olhedao.tianshuClear(event.name, player);
						await targets[0].swapHandcards(targets[1]);
					},
				},
			},
			{
				toIndex: 3,
				name: "你可以交换两名角色装备区的牌",
				effect: {
					filter(event, player) {
						return game.hasPlayer(target => target.countVCards("e"));
					},
					async cost(event, trigger, player) {
						event.result = await player
							.chooseTarget(
								get.prompt2(event.skill),
								(card, player, target) => {
									if (!ui.selected.targets.length) {
										return true;
									}
									return target.countVCards("e") + ui.selected.targets[0].countVCards("e") > 0;
								},
								2
							)
							.set("complexTarget", true)
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, "ganlu", player, player);
							})
							.forResult();
					},
					async content(event, trigger, player) {
						const { targets } = event;
						lib.skill.olhedao.tianshuClear(event.name, player);
						await targets[0].swapEquip(targets[1]);
					},
				},
			},
			{
				toIndex: 2,
				name: "你可以防止此伤害，令伤害来源摸三张牌",
				filter: item => item.includes("伤害时"),
				effect: {
					filter(event, player) {
						return event.source?.isIn();
					},
					check(event, player) {
						if (get.attitude(player, event.player) > 0) {
							return true;
						}
						if (get.effect(event.source, { name: "draw" }, player, player) * 3 + event.num * get.damageEffect(player, event.source, player, event.nature) > 0) {
							return true;
						}
						return event.source.hasSkillTag("nogain");
					},
					logTarget: "source",
					async content(event, trigger, player) {
						lib.skill.olhedao.tianshuClear(event.name, player);
						trigger.cancel();
						await trigger.source.draw(3);
					},
				},
			},
		],
		//清理
		tianshuClear(skill, player, num = 1) {
			if (num > 0 && get.info(skill)?.nopop) {
				game.broadcastAll(
					(player, skill) => {
						delete lib.skill[skill].nopop;
						lib.skill[skill].markimage = "image/card/tianshu1.png";
						if (player.marks[skill]) {
							player.marks[skill].setBackgroundImage(lib.skill[skill].markimage);
						}
					},
					player,
					skill
				);
				player.update();
			}
			player.storage[skill][0] -= num;
			player[player.storage[skill][0] <= 0 ? "removeSkill" : "markSkill"](skill);
		},
		subSkill: {
			hand: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				mod: { maxHandcard: (player, num) => num + player.countMark("olhedao_hand") },
				intro: {
					name: "天书",
					content: "手牌上限+#",
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("olhedao_effect").includes(target)) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (player.getStorage("olhedao_effect").includes(target)) {
							return Infinity;
						}
					},
				},
				intro: {
					name: "天书",
					content: "对$使用牌无距离和任何次数限制",
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.addCount !== false && Array.isArray(event.targets) && event.targets.some(target => player.getStorage("olhedao_effect").includes(target));
				},
				forced: true,
				popup: false,
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
		},
		ai: {
			threaten: 4,
			combo: "olqingshu",
		},
	},
	olqingshu: {
		audio: 3,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			let { tianshuTrigger: fromItems, tianshuContent: toItems } = get.info("olhedao");
			fromItems = fromItems.randomGets(3);
			const froms = await player
				.chooseButton(
					[
						'###青书：请选择“天书”时机###<div class="text center">时机触发等级将决定后续效果词条的等级</div>',
						[
							dialog => {
								const { fromItems } = get.event();
								dialog.css({ top: get.is.phoneLayout() ? "20%" : "25%" });
								dialog.addNewRow(
									...fromItems.map((item, index) => {
										return {
											item: [`${item.name}<br>（触发等级：${item.fromIndex}）`],
											custom(itemContainer) {
												itemContainer.link = index;
												itemContainer.classList.add("button");
												dialog.buttons.add(itemContainer);
											},
											clickItemContainer(itemContainer, 棍, 母, e) {
												ui.click.button.call(itemContainer, e);
											},
										};
									})
								);
							},
							"handle",
						],
					],
					true
				)
				.set("fromItems", fromItems)
				.set("ai", () => 1 + Math.random())
				.forResult();
			if (!froms?.links?.length) {
				return;
			}
			const from = fromItems[froms.links[0]];
			const items = toItems.filter(item => !item.filter || item.filter(from.name));
			toItems = items.filter(item => from.fromIndex === item.toIndex).randomGets(3);
			if (get.isLuckyStar(player) || Math.random() > 0.5) {
				let levelItem = items.filter(item => from.fromIndex + 1 === item.toIndex).randomGet();
				if (levelItem) {
					toItems[get.rand(0, toItems.length - 1)] = levelItem;
				}
			}
			const tos = await player
				.chooseButton(
					[
						'###青书：请选择“天书”效果###<div class="text center">' + from.name + "</div>",
						[
							dialog => {
								const { toItems, from } = get.event();
								dialog.css({ top: get.is.phoneLayout() ? "20%" : "25%" });
								dialog.addNewRow(
									...toItems.map((item, index) => {
										return {
											item: [`${["", '<span style="color: #EEC900; text-shadow: 0.5px 0.5px 0.5px white, 0.5px 0.5px 0.5px white, 0.5px 0.5px 0.5px white, 0.5px 0.5px 0.5px white;">'][item.toIndex - from.fromIndex]}${item.name}${["", "</span>"][item.toIndex - from.fromIndex]}`],
											custom(itemContainer) {
												itemContainer.link = index;
												itemContainer.classList.add("button");
												dialog.buttons.add(itemContainer);
											},
											clickItemContainer(itemContainer, 棍, 母, e) {
												ui.click.button.call(itemContainer, e);
											},
										};
									})
								);
							},
							"handle",
						],
					],
					true
				)
				.set("toItems", toItems)
				.set("from", from)
				.set("ai", () => 1 + Math.random())
				.forResult();
			if (!tos?.links?.length) {
				return;
			}
			const to = toItems[tos.links[0]];
			let skill;
			while (true) {
				skill = "olhedao_tianshu_" + Math.random().toString(36).slice(-8);
				if (!lib.skill[skill]) {
					break;
				}
			}
			game.broadcastAll(
				(skill, from, to) => {
					const { filter: filterFrom, ...otherFrom } = from.effect;
					const { filter: filterTo, ...otherTo } = to.effect;
					lib.skill[skill] = {
						nopop: true,
						olhedao: true,
						charlotte: true,
						init(player, skill) {
							player.storage[skill] ??= [0, []];
						},
						onremove: true,
						filter(...args) {
							return (filterFrom ? filterFrom(...args) : true) && (filterTo ? filterTo(...args) : true);
						},
						markimage: "image/card/tianshu2.png",
						intro: {
							markcount: (storage = [0]) => storage[0],
							content(storage = [0, []], player, book) {
								const [count, targets] = storage;
								if (!book) {
									return "查无此书";
								}
								return [
									`此书还可使用${count}次`,
									(() => {
										if (!get.info(book)?.nopop || [player, ...targets].some(i => i.isUnderControl(true) || i.isFriendOf(game.me))) {
											return lib.translate[`${book}_info`];
										}
										return "此书仍是个秘密";
									})(),
								]
									.map(str => `<li>${str}`)
									.join("<br>");
							},
						},
						...otherFrom,
						...otherTo,
					};
					lib.translate[skill] = "天书";
					lib.translate[`${skill}_info`] = `${from.name}，${to.name}。`;
					game.finishSkill(skill);
				},
				skill,
				from,
				to
			);
			player.addSkill(skill);
			lib.skill.olhedao.tianshuClear(skill, player, -2);
			const skills = player.getSkills(null, false, false).filter(skill => get.info(skill)?.olhedao);
			const num = skills.length - lib.skill.olhedao.getLimit(player);
			if (num > 0) {
				const result =
					num < skills.length
						? await player
								.chooseButton(
									[
										"青书：选择失去" + get.cnNumber(num) + "册多余的“天书”",
										[
											dialog => {
												const { player, skills } = get.event();
												dialog.css({ top: get.is.phoneLayout() ? "20%" : "25%" });
												dialog.addNewRow(
													...skills.map(item => {
														return {
															item: [`${lib.translate[`${item}_info`]}<br>（剩余${player.storage[item][0]}次）`],
															custom(itemContainer) {
																itemContainer.link = item;
																itemContainer.classList.add("button");
																dialog.buttons.add(itemContainer);
															},
															clickItemContainer(itemContainer, 棍, 母, e) {
																ui.click.button.call(itemContainer, e);
															},
														};
													})
												);
											},
											"handle",
										],
									],
									true,
									num
								)
								.set("skills", skills)
								.set("ai", () => 1 + Math.random())
								.forResult()
						: { bool: true, links: skills };
				if (result?.bool && result.links?.length) {
					player.removeSkill(result.links);
				}
			}
		},
		ai: { threaten: 4 },
	},
	olshoushu: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return (
				player.getSkills(null, false, false).some(skill => {
					return get.info(skill)?.olhedao && get.info(skill).nopop;
				}) && game.hasPlayer(target => target !== player)
			);
		},
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const skills = player.getSkills(null, false, false).filter(skill => {
				return get.info(skill)?.olhedao && get.info(skill).nopop;
			});
			if (!skills.length) {
				return;
			}
			const result =
				skills.length > 1
					? await player
							.chooseButton(
								[
									"授术：请选择你要授予" + get.translation(target) + "的天书",
									[
										dialog => {
											const { skills } = get.event();
											dialog.css({ top: get.is.phoneLayout() ? "20%" : "25%" });
											dialog.addNewRow(
												...skills.map(item => {
													return {
														item: [lib.translate[`${item}_info`]],
														custom(itemContainer) {
															itemContainer.link = item;
															itemContainer.classList.add("button");
															dialog.buttons.add(itemContainer);
														},
														clickItemContainer(itemContainer, 棍, 母, e) {
															ui.click.button.call(itemContainer, e);
														},
													};
												})
											);
										},
										"handle",
									],
								],
								true
							)
							.set("skills", skills)
							.set("ai", () => 1 + Math.random())
							.forResult()
					: { bool: true, links: skills };
			if (result?.bool && result.links?.length) {
				const [skill] = result.links;
				player.removeSkill(skill);
				target.addSkill(skill);
				target.storage[skill][1].add(player);
				lib.skill.olhedao.tianshuClear(skill, target, -1);
				let skills = target.getSkills(null, false, false).filter(skill => get.info(skill)?.olhedao);
				const num = skills.length - lib.skill.olhedao.getLimit(target);
				skills = skills.slice(0, Math.max(0, num));
				if (skills.length) {
					target.removeSkill(skills);
				}
			}
		},
		ai: {
			order: 1,
			result: { target: 1 },
			combo: "olqingshu",
		},
	},
};

export const translate = {
	ol_nanhualaoxian: "OL南华老仙",
	ol_nanhualaoxian_prefix: "OL",
	olhedao: "合道",
	olhedao_info: `锁定技。①游戏开始时，你可至多拥有两册${get.poptip("olhedao_faq")}。②你的首次濒死结算后，你可至多拥有三册${get.poptip("olhedao_faq")}。`,
	olhedao_faq: "“天书”",
	olhedao_faq_info: "关于“天书”：<br>" + ["“天书”为随机三个时机和三个效果中各选择一个组成的技能，且时机等级越高，效果等级越高", "“天书”初始为未翻开状态，发动一次后翻开此“天书”（未翻开的“天书”技能对其他角色不可见）", "“天书”至多可发动两次，交给其他角色后至多可发动一次，“天书”次数用尽后失去此“天书”", "一名角色可至多拥有一册“天书”"].map(str => `<li>${str}`).join("<br>"),
	olqingshu: "青书",
	olqingshu_info: `锁定技，游戏开始时/准备阶段/结束阶段，你书写一册${get.poptip("olhedao_faq")}。`,
	olshoushu: "授术",
	olshoushu_info: `出牌阶段限一次，你可以将一册未翻开的${get.poptip("olhedao_faq")}交给一名其他角色。`,
	"#olqingshu1": "赤子青荒，唯记万变其一。",
	"#olqingshu2": "天地万法，皆在此书之中。",
	"#olqingshu3": "以小篆记大道，则道可道。",
	"#olshoushu1": "此书载天地至理，望汝珍视如命。",
	"#olshoushu2": "天书非凡物，字字皆玄机。",
	"#olshoushu3": "我得道成仙，当出世化生人中。",
	"#olhedao1": "不参黄泉，难悟大道。",
	"#olhedao2": "道者，亦置之死地而后生。",
	"#olhedao3": "因果开茅塞，轮回似醍醐。",
	"#ol_nanhualaoxian:die": "尔生异心，必获恶报。",
};

export const characterTitle = {
	ol_nanhualaoxian: "逍遥仙游",
};

export const rank = "s";

export const rarity = "legend";
