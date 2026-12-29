import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_nanhualaoxian: {
		sex: "male",
		group: "qun",
		hp: 3,
		names: "庄|周",
		skills: ["jsrgshoushu", "jsrgxundao", "jsrglinghua"],
	},
};

export const skill = {
	//南华老仙
	jsrgshoushu: {
		locked: true,
		trigger: {
			//player:'enterGame',
			//global:'phaseBefore',
			global: "roundStart",
		},
		filter(event, player) {
			if (
				game.hasPlayer(function (current) {
					return current.countCards("hej", "taipingyaoshu");
				})
			) {
				return false;
			}
			return true;
			//return event.name!='phase'||game.phaseNumber==0;
		},
		group: "jsrgshoushu_destroy",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("jsrgshoushu"),
					prompt2: "将【太平要术】置入一名角色的装备区",
					filterTarget(card, player, target) {
						return target.canEquip(get.event().cardx, true);
					},
					ai(target) {
						return target.getUseValue(get.event().cardx) * get.attitude(get.player(), target);
					},
				})
				.set("cardx", get.autoViewAs({ name: "taipingyaoshu" }))
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			if (!lib.inpile.includes("taipingyaoshu")) {
				lib.inpile.push("taipingyaoshu");
			}
			const card = game.createCard2("taipingyaoshu", "heart", 3);
			if (card) {
				await event.targets[0].equip(card);
			}
		},
		subSkill: {
			destroy: {
				audio: "jsrgshoushu",
				trigger: {
					global: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
				},
				forced: true,
				filter(event, player) {
					return game.hasPlayer(current => {
						let evt = event.getl(current);
						if (evt && evt.es) {
							return evt.es.some(i => i.name == "taipingyaoshu");
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					const cards = game
						.filterPlayer()
						.map(current => trigger.getl(current))
						.filter(evt => Array.isArray(evt?.es))
						.flatMap(evt => evt.es.filter(card => card.name === "taipingyaoshu"));
					await game.cardsGotoSpecial(cards);
					game.log(cards, "被销毁了");
				},
			},
		},
	},
	jsrgxundao: {
		trigger: { player: "judge" },
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `${get.translation(player)}（你）的${trigger.judgestr || ""}判定为${get.translation(player.judging[0])}，是否令至多两名角色依次弃置一张牌，然后选择其中一张作为新判定牌？`, [1, 2], (card, player, target) => {
					return target.countCards("he");
				})
				.set("ai", target => {
					const { player, todiscard } = get.event();
					if (!todiscard) {
						return 0;
					}
					if (todiscard != "all") {
						if (target == todiscard) {
							return 100;
						}
					}
					return get.effect(target, { name: "guohe_copy2" }, player, player) / 2;
				})
				.set(
					"todiscard",
					(() => {
						if (trigger.judgestr == "闪电" && get.damageEffect(player, null, player, "thunder") >= 0) {
							return "all";
						}
						let friends = game.filterPlayer(i => get.attitude(i, player) > 0);
						for (let friend of friends) {
							let cardsx = friend.getCards("he", card => trigger.judge(card) > 0);
							cardsx.sort((a, b) => {
								return get.value(a) - get.value(b);
							});
							if (cardsx.length) {
								let card = cardsx[0];
								if (trigger.judge(player.judging[0]) >= 0) {
									if (get.value(card) > 4) {
										return false;
									}
								}
								return get.owner(card);
							}
						}
						return "all";
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			let cards = [];
			for (const target of event.targets.sortBySeat(_status.currentPhase)) {
				if (!target.countDiscardableCards(target, "he")) {
					continue;
				}
				const result = await target
					.chooseToDiscard(`寻道：请弃置一张牌${target == player ? "" : "，可能被作为新判定牌"}`, "he", true)
					.set("ai", card => {
						const trigger = get.event().getTrigger();
						const { player, judging } = get.event();
						const result = trigger.judge(card) - trigger.judge(judging);
						const attitude = get.attitude(player, trigger.player);
						if (attitude == 0 || result == 0) {
							return 0.1;
						}
						if (attitude > 0) {
							return result + 0.01;
						} else {
							return 0.01 - result;
						}
					})
					.set("judging", player.judging[0])
					.forResult();
				if (result?.cards?.length) {
					cards.addArray(result.cards);
				}
			}
			cards = cards.filterInD("d");
			if (!cards.length) {
				return;
			}
			const result =
				cards.length == 1
					? { bool: true, links: cards }
					: await player
							.chooseButton(["寻道：选择一张作为新判定牌", cards], true)
							.set("ai", button => {
								return get.event().getTrigger().judge(button.link);
							})
							.forResult();
			if (!result?.links?.length) {
				return;
			}
			const [card] = result.links;
			await game.cardsGotoOrdering(card).set("relatedEvent", trigger);
			if (player.judging[0].clone) {
				game.broadcastAll(
					function (card, card2, player) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
						let node = player.$throwordered(card2.copy(), true);
						node.classList.add("thrownhighlight");
						ui.arena.classList.add("thrownhighlight");
					},
					player.judging[0],
					card,
					player
				);
				game.addVideo("deletenode", player, get.cardsInfo([player.judging[0].clone]));
			}
			await game.cardsDiscard(player.judging[0]);
			player.judging[0] = card;
			trigger.orderingCards.add(card);
			game.log(player, "的判定牌改为", card);
			await game.delay(2);
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
	jsrglinghua: {
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		prompt2(event, player) {
			let zhunbei = event.name == "phaseZhunbei";
			return "进行目标为你" + (zhunbei ? "" : "且效果反转") + "的【闪电】判定。若你未因此受到伤害，你可以" + (zhunbei ? "令一名角色回复1点体力" : "对一名角色造成1点雷电伤害");
		},
		check(event, player) {
			let e2 = player.getEquip(2);
			if (e2 && e2.name == "taipingyaoshu") {
				return true;
			}
			if (
				event.name == "phaseZhunbei" &&
				game.hasPlayer(current => {
					return get.recoverEffect(current, player, player) >= 0;
				})
			) {
				return true;
			}
			if (
				event.name == "phaseJieshu" &&
				game.hasPlayer(current => {
					return get.damageEffect(current, player, player, "thunder") >= 0;
				}) &&
				player.hasSkillTag("rejudge") &&
				player.hasCard(card => {
					return lib.card.shandian.judge(card) < 0;
				}, "he")
			) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const next = player.executeDelayCardEffect("shandian");
			if (trigger.name == "phaseJieshu") {
				next.judge = card => -lib.card.shandian.judge(card) - 4;
				next.judge2 = result => !lib.card.shandian.judge2(result);
			}
			await next;
			if (!player.hasHistory("damage", evt => evt.getParent(2) == next)) {
				let result;
				if (trigger.name == "phaseJieshu") {
					result = await player
						.chooseTarget("灵化：是否对一名角色造成1点雷电伤害？")
						.set("ai", target => {
							const player = get.player();
							return get.damageEffect(target, player, player, "thunder");
						})
						.forResult();
				} else if (game.hasPlayer(current => current.isDamaged())) {
					result = await player
						.chooseTarget("灵化：是否令一名角色回复1点体力？", (card, player, target) => {
							return target.isDamaged();
						})
						.set("ai", target => {
							const player = get.player();
							return get.recoverEffect(target, player, player);
						})
						.forResult();
				}
				if (result?.targets?.length) {
					const [target] = result.targets;
					player.line(target);
					if (trigger.name == "phaseZhunbei") {
						await target.recover();
					} else {
						await target.damage("thunder");
					}
				}
			}
		},
		ai: { threaten: 2.8 },
	},
};

export const translate = {
	jsrg_nanhualaoxian: "起南华老仙",
	jsrg_nanhualaoxian_prefix: "起",
	jsrgshoushu: "授术",
	jsrgshoushu_info: "锁定技。①每轮开始时，若场上没有【太平要术】，你可以从游戏外将【太平要术】置于一名角色的装备区内。②当【太平要术】离开一名角色的装备区后，你令此牌销毁。",
	jsrgxundao: "寻道",
	jsrgxundao_info: "当你的判定牌生效前，你可以令至多两名角色依次弃置一张牌，然后你选择一张以此法弃置且位于弃牌堆中的牌代替此判定牌。",
	jsrglinghua: "灵化",
	jsrglinghua_info: "①准备阶段，你可以执行目标角色为你的【闪电】效果。若你未因此受到伤害，你可以令一名角色回复1点体力。②结束阶段，你可以执行目标角色为你且判定效果反转的【闪电】效果。若你未因此受到伤害，你可以对一名角色造成1点雷电伤害。",
};

export const characterTitle = {
	jsrg_nanhualaoxian: "冯虚御风",
};

export const rank = "c";

export const rarity = "rare";
