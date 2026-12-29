import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twlifeng", "twniwo"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//幻陆逊
	twlifeng: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 2 + player.countMark(skill + "_used");
		},
		onremove(player, skill) {
			player.removeTip(skill);
		},
		filter(event, player) {
			return player.countDiscardableCards(player, "he") > 1;
		},
		filterCard(card, player) {
			if (!lib.filter.cardDiscardable(card, player, "twlifeng")) return false;
			if (!ui.selected.cards?.length) return true;
			return get.number(card, player) != get.number(ui.selected.cards[0], player);
		},
		selectCard: 2,
		position: "he",
		filterTarget(card, player, target) {
			if (ui.selected.cards.length < 2) {
				return false;
			}
			let cards = ui.selected.cards,
				num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			return get.distance(target, player) <= num;
		},
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		check(card) {
			return 7 - get.value(card);
		},
		complexSelect: true,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			targets.sortBySeat();
			await player.discard(cards);
			await game.doAsyncInOrder(targets, async target => {
				await target.damage({ source: player, num: 1 });
			});
			const num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			player.addTip(event.name, `${get.translation(event.name)} ${num}`, "phaseAnyAfter");
			const history = player.getHistory("custom");
			const evt = event.getParent("phaseUse");
			history.push({ twlifeng: [evt, num] });
			const lifeng = history.filter(i => i.twlifeng?.[0] == evt);
			if (lifeng.length > 1 && num > lifeng[lifeng.length - 2].twlifeng[1]) {
				await player.draw();
				player.addTempSkill(event.name + "_used", "phaseAnyAfter");
				player.addMark(event.name + "_used", 1, false);
			}
		},
		group: "twlifeng_effect",
		ai: {
			order: 5,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, player);
				},
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			effect: {
				trigger: { source: "damageBegin3" },
				filter(event, player) {
					return event.getParent().name == "twlifeng" && event.player.hasCards("h");
				},
				async cost(event, trigger, player) {
					const target = trigger.player,
						cards = trigger.getParent().cards,
						num1 = get.number(cards[0]),
						num2 = get.number(cards[1]);
					event.result = await target
						.chooseCard({
							prompt: `砺锋：重铸一张手牌，若点数为${num1}或${num2}，则防止此伤害`,
							filterCard: lib.filter.cardRecastable,
							ai(card) {
								const player = get.player();
								if ([get.event().num1, get.event().num2].includes(get.number(card, player))) {
									return 10 - get.value(card);
								}
								return 7 - get.value(card);
							},
						})
						.set("num1", num1)
						.set("num2", num2)
						.forResult();
					if (event.result?.bool) {
						event.result.cost_data = [num1, num2];
					}
				},
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player,
						nums = event.cost_data;
					await target.recast(event.cards);
					if (nums.includes(get.number(event.cards[0], target))) {
						trigger.cancel();
					}
				},
			},
		},
	},
	old_twlifeng: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			let cardx = player.getCards("he").randomGet();
			return player.countCards("he", card => get.number(card, player) != get.number(cardx, player));
		},
		filterCard(card, player) {
			if (ui.selected.cards.length) {
				return get.number(card, player) != get.number(ui.selected.cards[0], player);
			}
			return true;
		},
		position: "he",
		selectCard: 2,
		filterTarget(card, player, target) {
			if (ui.selected.cards.length < 2) {
				return false;
			}
			let cards = ui.selected.cards,
				num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			return get.distance(player, target) <= num;
		},
		check(card) {
			return 7 - get.value(card);
		},
		complexSelect: true,
		async content(event, trigger, player) {
			await event.target.damage();
		},
		group: "old_twlifeng_effect",
		subSkill: {
			effect: {
				trigger: {
					source: "damageBegin3",
				},
				filter(event, player) {
					return event.getParent().name == "old_twlifeng";
				},
				async cost(event, trigger, player) {
					const target = trigger.player,
						cards = trigger.getParent().cards,
						num1 = get.number(cards[0]),
						num2 = get.number(cards[1]);
					if (target.countCards("h")) {
						let max = num1 > num2;
						const result = await target
							.chooseCard("是否重铸一张手牌？", `若此牌点数位于${num1}和${num2}之间，防止此伤害`)
							.set("ai", card => {
								const maxNum = get.event().maxNum,
									minNum = get.event().minNum;
								if (get.damageEffect(get.player(), get.event().getTrigger().source, get.player()) > 0) {
									return 0;
								}
								if (get.number(card) >= minNum && get.number(card) <= minNum) {
									return 15 - get.value(card);
								}
								return 8 - get.value(card);
							})
							.set("maxNum", max ? num1 : num2)
							.set("minNum", max ? num2 : num1)
							.forResult();
						event.result = {
							bool: result.bool,
							cards: result.cards,
						};
					} else {
						const result = await target.chooseBool("是否摸一张牌？", `若此牌点数位于${num1}和${num2}之间，防止此伤害`).forResult();
						event.result = {
							bool: result.bool,
						};
					}
					event.result.cost_data = [num1, num2];
					event.result.skill_popup = false;
				},
				async content(event, trigger, player) {
					let card,
						nums = event.cost_data,
						target = trigger.player;
					if (event.cards?.length > 0) {
						await target.recast(event.cards);
						card = event.cards[0];
					} else {
						const result = (await target.draw().forResult()).cards;
						card = result?.[0];
					}
					if (nums[0] > nums[1]) {
						nums.reverse();
					}
					if (nums[0] <= get.number(card) && nums[1] >= get.number(card)) {
						trigger.cancel();
						player.tempBanSkill("old_twlifeng");
					}
				},
			},
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, player);
				},
			},
		},
	},
	twniwo: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(current => current != player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, current) => {
					return current != player && current.hasCards("h");
				})
				.set("ai", target => {
					return -get.attitude(get.player(), target) / (target.countCards("h") + 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if ([player, target].some(current => !current.hasCards("h"))) {
				return;
			}
			const dialog = ["选择你与" + get.translation(target) + "的等量张手牌"];
			if (player.hasCards("h")) {
				dialog.add("你的手牌");
				dialog.add(player.getCards("h"));
			}
			if (target.hasCards("h")) {
				dialog.add(get.translation(target) + "的手牌");
				let hs = target.getCards("h");
				if (player.hasSkillTag("viewHandcard", null, target, true)) {
					dialog.add(hs);
				} else {
					dialog.add([hs, "blank"]);
				}
			}
			let result = await player
				.chooseButton(dialog, true, [2, Infinity])
				.set("filterOk", () => {
					const buttons = ui.selected.buttons;
					return buttons.filter(i => get.owner(i.link) == get.player()).length * 2 == buttons.length;
				})
				.set(
					"cards",
					(() => {
						let cards = player
							.getCards("h")
							.slice(0)
							.sort((a, b) => get.value(a) - get.value(b));
						let result = [];
						while (result.length < target.countCards("h")) {
							let card = cards.shift();
							if (card != null && get.value(card) <= 5) {
								result.push(card);
							} else {
								break;
							}
						}
						return result.concat(target.getCards("h").randomGets(result.length));
					})()
				)
				.set("ai", button => {
					return get.event().cards.includes(button.link);
				})
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			const links = result.links;
			result = await player
				.chooseControl({
					controls: ["选项一", "选项二"],
					choiceList: [`你与${get.translation(target)}本回合无法使用或打出这些牌`, `交换你与${get.translation(target)}选择的牌，然后〖砺锋〗本回合失效`],
					ai: () => get.event().controls.slice().randomGet(),
				})
				.forResult();
			if (typeof result?.control == "string") {
				if (result.control == "选项一") {
					for (const owner of [player, target]) {
						owner.addTempSkill("twniwo_block");
						owner.addGaintag(
							links.filter(i => get.owner(i) == owner),
							"twniwo"
						);
					}
				} else {
					await player.swapHandcards(
						target,
						links.filter(i => get.owner(i) == player),
						links.filter(i => get.owner(i) == target)
					);
					player.tempBanSkill("twlifeng");
				}
			}
		},
		subSkill: {
			block: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("twniwo");
				},
				mod: {
					cardEnabled2(card) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twniwo")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	huan_luxun: "幻陆逊",
	huan_luxun_prefix: "幻",
	twniwo: "逆涡",
	twniwo_info: `出牌阶段开始时，你可选择一名其他角色，然后选择你与其等量的手牌，然后你选择一项：1.直到本回合结束，你与其均无法使用或打出你以此法选择的牌；2.交换你与其以此法选择的牌，且${get.poptip("twlifeng")}失效直到回合结束。`,
	twlifeng: "砺锋",
	twlifeng_info: "出牌阶段限两次，你可以弃置两张不同点数的牌，然后对与你距离X以内的角色各造成1点伤害（X为两牌点数之差）。该角色因此受到伤害时，其可重铸一张手牌，若此牌点数与你弃置的两张牌点数相同，其防止此伤害。若你弃置牌点数的差大于本阶段上一次弃置牌点数的差，则你摸一张牌且此技能本阶段可发动次数+1。",
	old_twlifeng: "砺锋",
	old_twlifeng_info: `出牌阶段 你可弃置两张不同点数的牌，然后对一名距离X以内的角色造成1点伤害（X为你弃置牌点数的差）。该角色因此受到伤害时，其可重铸一张手牌（若没有手牌，则改为摸一张牌），若此牌点数与你弃置的两张牌点数相同，或处于两张牌点数之间，其防止此伤害，且此技能失效直到回合结束。`,
	"#twlifeng1": "十年磨一剑，今日欲以贼三军试锋！",
	"#twlifeng2": "业火炼锋，江水淬刃，方铸此师！",
	"#twniwo1": "疲敌而取之以逸，其势易也。",
	"#twniwo2": "吊其心、疲其势，则可以静制动，以弱胜强。",
	"#huan_luxun:die": "但为大吴万世基业，臣死亦不改匡谏之心！",
};

export const characterTitle = {
	huan_luxun: "审机而行",
};

export const rank = "bm";

export const rarity = "rare";
