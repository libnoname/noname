import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_simazhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbxiezheng", "mbqiantun", "mbweisi", "mbzhaoxiong"],
		img: "image/character/jsrg_simazhao.jpg",
		names: "司马|昭",
		dieAudios: ["jsrg_simazhao"],
		groupBorder: "jin",
		doubleGroup: ["wei", "qun"],
	},
};

export const skill = {
	//玄司马昭
	//若为？若为！若为~
	mbxiezheng: {
		audio: "jsrgxiezheng",
		inherit: "jsrgxiezheng",
		initGroup: "wei",
		async cost(event, trigger, player) {
			const mode = get.mode();
			event.result = await player
				.chooseTarget(
					get.prompt2(event.skill),
					(card, player, target) => {
						return target.countCards("h");
					},
					mode === "doudizhu" ? [1, 2] : 1
				)
				.set("ai", target => {
					const player = get.player();
					if (!player.hasValueTarget({ name: "binglinchengxiax", isCard: true, mbxiezheng: true })) {
						return 0;
					}
					let val = 0;
					if (ui.selected.targets.length) {
						val -= get.sgnAttitude(player, target);
					}
					val += get.sgnAttitude(player, target);
					if (target.mayHaveSha(player, null, null, "odds") > 0.5) {
						val *= 2;
					}
					return val;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const mode = get.mode();
			if (mode === "doudizhu") {
				player.tempBanSkill(event.name, "forever", false);
			}
			for (const target of event.targets.sortBySeat()) {
				if (target.countCards("h")) {
					const cards = target.getCards("h").randomGets(1);
					target.$throw(1, 1000);
					game.log(target, "将", "#y一张手牌", "置于了牌堆顶");
					await target.lose(cards, ui.cardPile, "insert");
					game.updateRoundNumber();
				}
			}
			const card = { name: "binglinchengxiax", isCard: true, mbxiezheng: true };
			if (player.hasUseTarget(card)) {
				await player.chooseUseTarget(card, true);
			}
			if (
				!game.hasPlayer2(current => {
					return current.hasHistory("damage", evt => evt.getParent(card.name)?.card?.mbxiezheng);
				}, true)
			) {
				await player.loseHp();
			}
		},
		locked: false,
		mod: {
			playerEnabled(card, player, target) {
				const mode = get.mode();
				if (mode !== "identity" || !card.mbxiezheng || player.storage.mbzhaoxiong || target.group === player.group) {
					return;
				}
				if (game.hasPlayer(current => current.group === player.group && player.canUse(card, current))) {
					return false;
				}
			},
		},
	},
	mbqiantun: {
		audio: "jsrgqiantun",
		logAudio: index => `jsrgqiantun${typeof index == "number" ? index : get.rand(1, 2)}.mp3`,
		inherit: "jsrgqiantun",
		filter(event, player) {
			return player.group === "wei" && game.hasPlayer(target => get.info("mbqiantun").filterTarget(null, player, target));
		},
		groupSkill: "wei",
		async content(event, trigger, player) {
			const target = event.target,
				cards = target.getCards("h").sort((a, b) => get.number(a, target) - get.number(b, target));
			const result = await target
				.chooseCard("展示任意张手牌，只能用这些牌拼点", [1, Infinity], "h", true, "allowChooseAll")
				.set("maxNum", get.number(cards[cards.length - 1], target))
				.set("minNum", get.number(cards[0], target))
				.set("ai", card => {
					const { player, maxNum, minNum } = get.event();
					if (maxNum > 12) {
						return 2;
					}
					if (minNum < 2) {
						if (get.number(card, player) == minNum) {
							return 2;
						}
						return 0;
					}
					if ([minNum, maxNum].some(num => get.number(card, player) == num)) {
						return 1;
					}
					return Math.random() - 0.5;
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			await target.showCards(result.cards);
			target.addGaintag(result.cards, "mbqiantun_tag");
			const next = player.chooseToCompare(target);
			next.set("filterCard", (card, player) => {
				const bool = cardx => cardx.hasGaintag("mbqiantun_tag");
				return !player?.countCards("h", bool) || bool(card);
			});
			if (target.countCards("h") + 1 > result.cards.length * 2) {
				next.set("small", true);
			}
			const result3 = await next.forResult();
			target.removeGaintag("mbqiantun_tag");
			const mode = get.mode();
			if (result3.winner == player) {
				player.logSkill("mbqiantun", [target], null, null, [3]);
				const cards = target.getCards("h", card => result.cards.includes(card));
				if (cards.length) {
					if (mode !== "doudizhu") {
						await target.give(cards, player);
					} else {
						const result2 =
							cards.length > 2
								? await player
										.chooseButton([get.translation(event.name) + "：请选择你要获得的牌", cards], 2, true)
										.set("ai", button => get.value(button.link))
										.forResult()
								: { bool: true, links: cards };
						if (result2?.bool && result2.links?.length) {
							await target.give(result2.links, player);
						}
					}
				}
			} else {
				player.logSkill("mbqiantun", [target], null, null, [4]);
				const cards = target.getCards("h", card => !result.cards.includes(card));
				if (cards.length) {
					if (mode !== "doudizhu") {
						await target.give(cards, player);
					} else {
						const result2 =
							cards.length > 2
								? await player
										.chooseButton(
											[
												get.translation(event.name) + "：请选择你要获得的牌",
												(() => {
													if (player.hasSkillTag("viewHandcard", null, target, true)) {
														return cards;
													}
													return [cards.slice().randomSort(), "blank"];
												})(),
											],
											2,
											true
										)
										.set("ai", button => get.value(button.link))
										.forResult()
								: { bool: true, links: cards };
						if (result2?.bool && result2.links?.length) {
							await target.give(result2.links, player);
						}
					}
				}
			}
			await player.showHandcards(get.translation(player) + "发动了【谦吞】");
		},
	},
	mbzhaoxiong: {
		audio: "jsrgzhaoxiong",
		inherit: "jsrgzhaoxiong",
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeSkin({ characterName: "mb_simazhao" }, "jin_jsrg_simazhao");
			await player.changeGroup("qun");
			//player.node.name.dataset.nature = get.groupnature("jin");
			await player.addSkills("mbdangyi");
		},
		persevereSkill: true,
		derivation: "mbdangyi",
	},
	mbweisi: {
		audio: "jsrgweisi",
		logAudio: index => `jsrgweisi${typeof index == "number" ? index : get.rand(1, 2)}.mp3`,
		inherit: "jsrgweisi",
		filter(event, player) {
			return player.group === "qun" && game.hasPlayer(target => get.info("mbweisi").filterTarget(null, player, target));
		},
		groupSkill: "qun",
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countCards("h")) {
				const result = await target
					.chooseCard("将任意张手牌移出游戏直到本回合结束", [1, Infinity], "h", "allowChooseAll")
					.set("ai", card => {
						const { numx, player } = get.event();
						if (player.countCards("h", "sha") <= numx) {
							return 9;
						}
						if (get.name(card, player) == "sha") {
							return 0;
						}
						return 5;
					})
					.set("numx", player.countCards("h") / 4)
					.forResult();
				if (result.bool) {
					const next = target.addToExpansion(result.cards, "giveAuto", target);
					next.gaintag.add("mbweisi");
					await next;
					target
						.when({
							global: ["phaseBefore", "phaseAfter"],
						})
						.step(async (event, trigger, player) => {
							const cards = player.getExpansions("mbweisi");
							if (cards.length) {
								await player.gain(cards, "draw");
								game.log(player, "收回了" + get.cnNumber(cards.length) + "张“威肆”牌");
							}
						});
				}
			}
			const card = { name: "juedou", isCard: true };
			player
				.when({
					source: "damageSource",
				})
				.filter(evt => evt.getParent(event.name) == event)
				.step(async (event, trigger, player) => {
					const cards = trigger.player.getCards("h");
					if (cards.length) {
						player.logSkill("mbweisi", [trigger.player], null, null, [3]);
						const mode = get.mode();
						if (mode !== "doudizhu") {
							await trigger.player.give(cards, player);
						} else {
							await player.gainPlayerCard(trigger.player, "h", true);
						}
					}
				});
			if (player.canUse(card, target)) {
				await player.useCard(card, target);
			}
		},
	},
	mbdangyi: {
		audio: "jsrgdangyi",
		inherit: "jsrgdangyi",
		filter(event, player) {
			return player.countMark("mbdangyi_used") < player.countMark("mbdangyi");
		},
		usable: 1,
		persevereSkill: true,
	},
};

export const translate = {
	mb_simazhao: "玄司马昭",
	mb_simazhao_ab: "司马昭",
	mbqiantun: "谦吞",
	mbqiantun_tag: "invisible",
	mbqiantun_info: "魏势力技。出牌阶段限一次，你可以令一名其他角色展示至少一张手牌，然后与其拼点，其本次拼点只能从展示牌中选择。若你赢，你获得其展示的手牌；若你没赢，你获得其未展示的手牌。然后你展示手牌。",
	mbqiantun_info_doudizhu: "魏势力技。出牌阶段限一次，你可以令一名其他角色展示至少一张手牌，然后与其拼点，其本次拼点只能从展示牌中选择。若你赢，你获得其展示的两张手牌；若你没赢，你获得其未展示的两张手牌。然后你展示手牌。",
	mbxiezheng: "挟征",
	mbxiezheng_info: "你的登场势力为魏。结束阶段，你可以令一名角色将随机一张手牌置于牌堆顶，然后你视为使用一张【兵临城下】。然后若此牌若未造成伤害，你失去1点体力。",
	mbxiezheng_info_identity: `你的登场势力为魏。结束阶段，你可以令一名角色将随机一张手牌置于牌堆顶，然后你视为使用一张【兵临城下】（若你未发动${get.poptip("mbzhaoxiong")}，则此牌须优先指定同势力角色）。然后若此牌未造成伤害，你失去1点体力。`,
	mbxiezheng_info_doudizhu: "你的登场势力为魏。每局游戏限一次。结束阶段，你可以令至多两名角色依次将随机一张手牌置于牌堆顶，然后你视为使用一张【兵临城下】。然后若此牌未造成伤害，你失去1点体力。",
	mbzhaoxiong: "昭凶",
	mbzhaoxiong_info: `${get.poptip("rule_chihengji")}，限定技。准备阶段，若你已受伤，你可以变更势力为群，然后获得技能${get.poptip("mbdangyi")}。`,
	mbweisi: "威肆",
	mbweisi_info: "群势力技。出牌阶段限一次，你可以选择一名其他角色，令其将任意张手牌移出游戏直到回合结束，然后视为对其使用一张【决斗】；此牌对其造成伤害后，你获得其所有手牌。",
	mbweisi_info_doudizhu: "群势力技。出牌阶段限一次，你可以选择一名其他角色，令其将任意张手牌移出游戏直到回合结束，然后视为对其使用一张【决斗】；此牌对其造成伤害后，你获得其一张手牌。",
	mbdangyi: "荡异",
	mbdangyi_info: `${get.poptip("rule_chihengji")}，主公技，每回合限一次，每局游戏限两次。当你造成伤害时，你可以令此伤害+1。`,
};

export const characterTitle = {
	mb_simazhao: "堕节肇业",
};

export const rank = "bp";

export const rarity = "epic";
