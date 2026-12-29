import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	feifeigongzhu: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["conghui", "wubang"],
		names: "null|null",
	},
};

export const skill = {
	conghui: {
		audio: 2,
		trigger: {
			player: "useCard",
			global: "phaseEnd",
		},
		getSuits() {
			return game
				.getGlobalHistory("useCard")
				.map(evt => get.suit(evt.card, evt.player))
				.filter(suit => lib.suit.includes(suit));
		},
		filter(event, player) {
			const suits = lib.skill.conghui.getSuits();
			if (event.name == "useCard") {
				const suit = get.suit(event.card, player);
				return suits.filter(value => value === suit).length === 1;
			}
			return event.name == "phase" && suits.unique().length >= 4;
		},
		frequent: true,
		async cost(event, trigger, player) {
			if (trigger.name == "useCard") {
				event.result = await player
					.chooseBool({
						prompt: "聪慧：你可以摸一张牌",
						ai: () => true,
						frequentSkill: event.skill,
					})
					.forResult();
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			const num = trigger.name == "useCard" ? 1 : 2;
			await player.draw(num);
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				trigger: { global: "useCard" },
				init(player, skill) {
					const suits = lib.skill.conghui.getSuits().unique();
					if (suits.length) {
						suits.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
						player.addTip(skill, `${get.translation(skill)}${suits.map(suit => get.translation(suit)).join("")}`, "phaseAfter");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				},
			},
		},
	},
	wubang: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return player.hasDiscardableCards(player, "he") && get.is.damageCard(event.card) && !player.hasSkill("wubang_used") && player.isPhaseUsing();
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill),
					position: "he",
					selectCard: [1, Infinity],
					complexCard: true,
					filterCard(card, player) {
						if (!lib.filter.cardDiscardable(card, player, "wubang")) {
							return false;
						}
						return !(ui.selected.cards ?? []).some(cardx => get.suit(cardx, player) == get.suit(card, player));
					},
					chooseonly: true,
					ai(card) {
						const trigger = get.event().getTrigger();
						const player = get.player();
						if (!ui.selected.cards?.length) return 8 - get.value(card);
						if (game.hasPlayer(current => !trigger.targets.includes(current) && player.canUse(trigger.card, current)) && ui.selected.cards.length < 2) return 7 - get.value(card);
						return 5.5 - get.value(card);
					},
				})
				.forResult();
			if (event.result?.bool) {
				event.result.targets = [trigger.target];
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_used", "phaseAnyAfter");
			await player.discard(event.cards);
			const num = event.cards.length;
			const { targets, card } = trigger;
			if (num >= 1) {
				for (const target of targets) {
					const suits = player
						.getCards("h")
						.map(card => get.suit(card))
						.unique();
					const cardx = target
						.getCards("h")
						.filter(card => !suits.includes(get.suit(card)))
						.randomGet();
					if (cardx) {
						await player.gain({ cards: [cardx], animate: "giveAuto", source: target });
					}
				}
			}
			if (num >= 2 && game.hasPlayer(current => !targets.includes(current) && player.canUse(card, current))) {
				const result = await player
					.chooseTarget({
						prompt: `舞棒：你可为${get.translation(card)}额外选择一个目标`,
						filterTarget(card, player, target) {
							const trigger = get.event().getTrigger();
							return !trigger.targets.includes(target) && player.canUse(trigger.card, target, false);
						},
						ai(target) {
							const trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, get.player(), get.player());
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					player.line(result.targets);
					targets.addArray(result.targets);
				}
			}
			if (num >= 3) {
				trigger.getParent().baseDamage ??= 1;
				trigger.getParent().baseDamage++;
			}
			if (num >= 4) {
				player.addTempSkill(event.name + "_effect");
				const cardx = player.getCards("h").filter(card => {
					const cards = player.getHistory("gain").reduce((list, evt) => list.addArray(evt.cards), []);
					return cards.includes(card);
				});
				player.addGaintag(cardx, "wubang_effect");
			}
		},
		subSkill: {
			used: { charlotte: true },
			effect: {
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card) {
						if (card.hasGaintag("wubang_effect")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("wubang_effect")) {
							return false;
						}
					},
				},
				silent: true,
				popup: false,
				charlotte: true,
				firstDo: true,
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					return event.getg?.(player)?.length;
				},
				async content(event, trigger, player) {
					player.addGaintag(trigger.getg(player), event.name);
				},
			},
		},
	},
};

export const translate = {
	feifeigongzhu: "菲菲公主",
	conghui: "聪慧",
	conghui_info: "你使用牌时，若此牌花色是本回合第一次被使用，你可以摸一张牌。每个回合结束时，若本回合已有四种花色的牌被使用过，你摸两张牌。",
	wubang: "舞棒",
	wubang_info: "出牌阶段限一次，你使用伤害牌指定目标时，可弃置任意张花色不同的牌，然后根据你弃置的牌数依次执行以下选项：不少于1张，随机获得目标角色手牌中一张你没有的花色的牌；不少于2张，可多选一个目标（无距离限制）；不少于3张，此牌伤害+1；不少于4张，你本回合获得的牌不计手牌上限。",
	"#conghui1": "我有一个计划，一个大计划。",
	"#conghui2": "小猪猪，打人是不对的。",
	"#wubang1": "你要和我跳支舞吗？",
	"#wubang2": "谁说女生打起人来不疼的？",
	"#feifeigongzhu:die": "小猪猪，我找不到你了……",
};

export const characterTitle = {
	feifeigongzhu: "善良浪漫",
};

export const characterIntro = {
	feifeigongzhu: "菲菲（菲菲公主），国产3D动画《猪猪侠》女主角，年龄8岁，生日2月8日，性格美丽善良、温柔又勇敢。常为校长阿托士之女，前期为望子成龙小学学生，后期成长为五灵卫核心成员，拥有火焰鹤、黑羽怪等变身形态，掌握火灵之力等技能。爱好制作棒棒糖，喜欢粉红色，与猪猪侠是彼此最重要的伙伴与荧幕CP，口头禅是“小猪猪……你们不要吵架”。",
};

export const rank = "a";

export const rarity = "legend";
