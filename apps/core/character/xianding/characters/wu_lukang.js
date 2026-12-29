import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wu_lukang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcshenduan", "dckegou", "dcdixian"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//武陆抗
	dcshenduan: {
		audio: 2,
		trigger: { global: "chooseToCompareBegin" },
		filter(event, player) {
			if (player === event.player) {
				return true;
			}
			return (event?.targets?.includes(player) || player === event.target) && player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(`###${get.prompt(event.skill)}###弃置一张牌，然后用牌堆中点数最大的牌拼点`, "he")
				.set("ai", card => {
					const player = get.player();
					const number = get.number(card);
					if (number >= 11 || player.hasCard(card => get.number(card) >= 12, "h")) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = lib.skill.dcshenduan.getExtreCard("max");
			await game.cardsGotoOrdering(cards);
			if (!trigger.fixedResult) {
				trigger.fixedResult = {};
			}
			trigger.fixedResult[player.playerid] = cards[0];
		},
		//获得牌堆X个点数不同且为极大或极小的牌各一张
		getExtreCard(str, count = 1) {
			const cards = [];
			if (!["max", "min"].includes(str) || count < 1) {
				return cards;
			}
			let num = str === "max" ? 13 : 1;
			while (num > 0 && num < 14) {
				const card = get.cardPile2(card => {
					return get.number(card, false) === num;
				});
				if (card) {
					cards.add(card);
					if (cards.length === count) {
						break;
					}
				}
				str === "max" ? num-- : num++;
			}
			return cards;
		},
		group: "dcshenduan_effect",
		subSkill: {
			effect: {
				audio: "dcshenduan",
				trigger: { global: ["chooseToCompareAfter", "compareMultipleAfter"] },
				filter(event, player, name) {
					if (event.preserve || event.result?.cancelled) {
						return false;
					}
					if (!lib.skill.dcshenduan_effect.logTarget(event, player).length) {
						return false;
					}
					if (event.name === "compareMultiple") {
						return true;
					}
					return !event.compareMultiple;
				},
				logTarget(event, player) {
					let list = [];
					if (event.targets?.length) {
						list.push([event.player, event.result.num1[0], event.result.player]);
						for (const i in event.targets) {
							list.push([event.targets[i], event.result.num2[i], event.result.targets[i]]);
						}
					} else {
						list = [
							[event.player, event.num1, event.card1],
							[event.target, event.num2, event.card2],
						];
					}
					event.set("dcshenduan_list", list);
					return list
						.filter(arr => arr[1] === 13)
						.map(arr => arr[0])
						.filter(target => target.isIn());
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const targets = event.targets.sortBySeat();
					const putter = trigger.name === "compareMultiple" ? trigger.winner : trigger.result.winner;
					if (putter?.isIn()) {
						const card = trigger.dcshenduan_list?.filter(arr => arr[0] === putter)[0][2];
						if (get.owner(card)) {
							return;
						}
						game.log(putter, "将", card, "置于牌堆底");
						await game.cardsGotoPile(card);
					}
					for (const target of targets) {
						const card = lib.skill.dcshenduan.getExtreCard("min");
						if (card) {
							game.log(target, "从牌堆获得一张牌");
							await target.gain(card, "draw");
						} else {
							break;
						}
					}
				},
			},
		},
	},
	dckegou: {
		audio: 2,
		trigger: {
			global: "phaseEnd",
			player: "phaseUseBegin",
		},
		filter(event, player) {
			if (!game.hasPlayer(target => player.canCompare(target))) {
				return false;
			}
			return event.name == "phaseUse" || player.hasHistory("useCard") || player.hasHistory("respond");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => player.canCompare(target))
				.set("ai", target => -get.attitude(get.player(), target) / target.countCards("h"))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let result;
			while (player.canCompare(target)) {
				result = await player.chooseToCompare(target).forResult();
				if (result?.bool) {
					const cards = lib.skill.dcshenduan.getExtreCard("min", 2);
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
					break;
				} else {
					if (target.canUse({ name: "sha", isCard: true }, player, false, false)) {
						result = await target
							.chooseBool({
								prompt: `克构：你可以视为对${get.translation(player)}使用一张【杀】`,
								ai: () => get.event().goon,
							})
							.set("goon", get.effect(player, { name: "sha" }, target, target) > 0)
							.forResult();
						if (result?.bool) {
							await target.useCard(get.autoViewAs({ name: "sha", isCard: true }), player, false);
						}
					}
					if (!player.canCompare(target)) {
						break;
					}
					result = await player
						.chooseBool(`克构：是否继续与${get.translation(target)}拼点`)
						.set("ai", () => get.attitude(get.player(), get.event().target) < 0)
						.set("target", target)
						.forResult();
					if (!result?.bool) {
						break;
					}
				}
			}
		},
	},
	dcdixian: {
		audio: 2,
		limited: true,
		enable: "phaseUse",
		chooseButton: {
			dialog(event, player) {
				const card = lib.skill.dcshenduan.getExtreCard("min")[0];
				const num = get.number(card, false);
				return ui.create.dialog(`${get.prompt2("dcdixian")}<span class=thundertext> 当前牌堆最小点数为：${get.strNumber(num)}</span>`);
			},
			chooseControl(event, player) {
				const choices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => get.strNumber(i));
				choices.push("cancel2");
				return choices;
			},
			check(event, player) {
				return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].randomGet();
			},
			backup(result, player) {
				return {
					audio: "dcdixian",
					skillAnimation: true,
					animationColor: "metal",
					num: result.control,
					async content(event, trigger, player) {
						player.awakenSkill("dcdixian");
						const num = get.numString(lib.skill.dcdixian_backup.num);
						const card = get.cardPile2(card => get.number(card, false) < num);
						if (!card) {
							await player.draw(num);
							player.addSkill("dcdixian_effect");
							player.markAuto("dcdixian_effect", [num]); //用数组存还是考虑到后续重置限定技的问题（）
						} else {
							const ej = game.filterPlayer().reduce((list, current) => list.addArray(current.getCards("ej", cardx => get.number(cardx, false) === 13)), []);
							const discard = Array.from(ui["discardPile"].childNodes).filter(cardx => get.number(cardx, false) === 13);
							const cards = Array.from(ui["cardPile"].childNodes)
								.filter(cardx => get.number(cardx, false) === 13)
								.concat(discard)
								.concat(ej);
							if (cards.length) {
								//照搬武陆逊的写法，父子在技能代码上也有联系，这很合理吧（）
								const next = player.gain(cards);
								next.shown_cards = discard;
								next.ej_cards = ej;
								next.set("animate", event => {
									const player = event.player;
									const cards = event.cards;
									const shown = event.shown_cards;
									const ej = event.ej_cards;
									if (shown.length < cards.length - ej.length) {
										const num = cards.length - shown.length - ej.length;
										player.$draw(num);
										game.log(player, "从牌堆获得了", get.cnNumber(num), "张点数为K的牌");
									}
									if (shown.length > 0) {
										player.$gain2(shown, false);
										game.log(player, "从弃牌堆获得了", shown);
									}
									if (ej.length > 0) {
										player.$gain2(shown, false);
										game.log(player, "从场上获得了", ej);
									}
									return 500;
								});
								await next;
							}
						}
					},
				};
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect: {
				mark: true,
				intro: {
					markcount: () => 0,
					content: `使用点数小于等于$的牌无距离次数限制`,
				},
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player) {
						const num = get.number(card, player) || 0;
						if (player.getStorage("dcdixian_effect").some(numx => num <= numx)) {
							return Infinity;
						}
					},
					targetInRange(card, player, target) {
						const num = get.number(card, player) || 0;
						if (player.getStorage("dcdixian_effect").some(numx => num <= numx)) {
							return true;
						}
					},
				},
			},
		},
	},
	//牢武陆抗
	old_dckegou: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return event.player !== player && _status.discarded.length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const discardPile = _status.discarded;
			const maxNumber = Math.max(...discardPile.map(c => get.number(c)));
			await player.gain(discardPile.filter(c => get.number(c) === maxNumber).randomGets(1), "gain2");
		},
	},
	old_dcjiduan: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter: (event, player) => event.isFirstTarget && event.targets.filter(c => !player.getStorage("old_dcjiduan_used").includes(c)).some(z => z.countCards("h")),
		async cost(event, trigger, player) {
			const targets = trigger.targets.filter(c => !player.getStorage(`${event.name}_used`).includes(c));
			event.result = await player
				.chooseTarget("急断：请选择一名角色")
				.set("filterTarget", (card, player, target) => targets.includes(target) && target.countCards("h"))
				.set("ai", target => {
					const items = target.getCards("h");
					const count = [...new Set(items.map(item => get.suit(item, target)))].length;
					const player = get.player();
					if (get.attitude(player, target) > 0) {
						return (4 - count) * get.effect(target, { name: "draw" }, target, player);
					}
					if (get.attitude(player, target) < 0) {
						return count * get.effect(target, { name: "guohe_copy2" }, player);
					}
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const numberx = get.number(trigger.card);
			const show = await target
				.chooseCard()
				.set("forced", true)
				.set("prompt", `${get.translation(event.name)}：请展示一张手牌`)
				.set("prompt2", `若此牌点数小于${numberx}则你被${get.translation(player)}执行摸牌或弃牌效果`)
				.set("ai", card => {
					if (get.attitude(get.player(), _status.event.getParent().player) <= 0) {
						return get.number(card) >= numberx;
					} else {
						return get.number(card) < numberx;
					}
				})
				.set("numberx", numberx)
				.forResult();
			if (show) {
				await target.showCards(show.cards);
			}
			if (numberx !== 13) {
				player.markAuto(`${event.name}_used`, target);
			}
			player.when({ global: ["phaseBeginStart", "phaseEnd"] }).step(async () => (player.storage.old_dcjiduan_used = []));
			if (get.number(show.cards[0]) >= numberx) {
				return;
			}
			const result = await player
				.chooseControlList(get.prompt(event.name), [`令${get.translation(target)}摸手牌中没有的花色各一张牌`, `令${get.translation(target)}弃置每种花色的手牌各一张`], true)
				.set("ai", () => {
					if (get.attitude(get.player(), target) <= 0) {
						return 1;
					} else {
						return 0;
					}
				})
				.set("target", target)
				.forResult();
			const suitx = [...new Set(target.getCards("h").map(item => get.suit(item, target)))];
			if (result.index === 0) {
				const suits = lib.suit.filter(c => !suitx.includes(c));
				const gains = [];
				for (const suit of suits) {
					const card = get.cardPile(card => get.suit(card) === suit && !gains.includes(card));
					if (card) {
						gains.push(card);
					}
				}
				if (gains.length) {
					await target.gain(gains, "gain2");
				}
			} else {
				const num = target.getDiscardableCards(target, "h").length;
				if (num) {
					await target
						.chooseToDiscard("h", Math.min(suitx.length, num), true)
						.set("filterCard", (card, player) => !ui.selected.cards.length || !ui.selected.cards.some(i => get.suit(i, player) === get.suit(card, player)))
						.set("prompt", "请弃置不同花色的牌")
						.set("complexCard", true)
						.set("ai", card => {
							const player = get.player();
							if (!player.hasValueTarget(card)) {
								return 5;
							}
							return 5 - get.value(card);
						});
				}
			}
		},
	},
	old_dcdixian: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		onChooseToUse(event) {
			if (!game.online && !event.old_dcdixian) {
				event.set("old_dcdixian", ui.cardPile.childNodes.length);
			}
		},
		filter(event, player) {
			if (!event.old_dcdixian) {
				return false;
			}
			return player.hasCard(card => lib.filter.cardDiscardable(card, player), "h");
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, Infinity],
		check(card) {
			return 6 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill(`${event.name}_mark`);
			const cardPile = Array.from(ui.cardPile.childNodes).sort(lib.sort.number2);
			if (!cardPile.length) {
				return;
			}
			const next = player.gain(cardPile.splice(0, event.cards.length), "draw");
			next.gaintag.add(event.name);
			await next;
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
			threaten: 1.5,
		},
		subSkill: {
			mark: {
				charlotte: true,
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("old_dcdixian")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("old_dcdixian")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	wu_lukang: "武陆抗",
	wu_lukang_prefix: "武",
	dcshenduan: "审断",
	dcshenduan_info: "①你发起拼点或成为拼点的目标时，可弃置一张牌，然后用牌堆中点数最大的牌拼点。②有角色拼点后，赢的角色将其拼点牌置于牌堆底，然后本次用K拼点的角色各摸一张牌堆中点数最小的牌。",
	dckegou: "克构",
	dckegou_info: "出牌阶段开始时或你使用或打出过牌的回合结束时，你可与一名其他角色拼点。若你赢，你获得牌堆中两个不同较小点数的牌各一张；若你没赢，其可以视为对你使用一张【杀】，然后你可以继续与其拼点并重复上述流程。",
	dcdixian: "砥贤",
	dcdixian_backup: "砥贤",
	dcdixian_info: "限定技，出牌阶段，你可以选择一个点数。若牌堆中所有的牌均大于等于此牌点数，你摸此点数张牌，且本局游戏你使用小于等于此点数的牌无距离次数限制；若牌堆中有牌小于此点数，你获得场上、牌堆和弃牌堆中所有点数为K的牌。",
	//牢武陆抗技能
	old_dckegou: "克构",
	old_dckegou_info: "锁定技，其他角色的回合结束时，你随机获得本回合进入弃牌堆的牌中点数最大的一张牌。",
	old_dcjiduan: "急断",
	old_dcjiduan_info: "每回合每名角色限一次，你使用牌指定目标后，你可令其中一个目标展示一张手牌，若此牌点数小于你使用的牌，则你选择一项：1、令其弃置每种花色的手牌各一张；2、令其摸手牌中没有的花色各一张牌。若你使用的牌点数为K，则不计入此技能的限制次数。",
	old_dcdixian: "砥贤",
	old_dcdixian_info: "限定技，出牌阶段，你可以弃置任意张手牌，然后从牌堆中按点数从大到小的顺序获得等量的牌，这些牌不计入手牌上限。",
	"#dcshenduan1": "三军在御，彳亍于千钧之际，非良将之所为。",
	"#dcshenduan2": "水无常形，兵无定势，视其机则立断。",
	"#dckegou1": "承父手中剑，欲复斩蛇龙。",
	"#dckegou2": "夷陵烬落，化作三千西陵雪。",
	"#dcdixian1": "病木新枝，志固可以敌强。",
	"#dcdixian2": "独立三江畔，极目巡不周。",
	"#wu_lukang:die": "败者尚为痛，成者未竟功。",
};

export const characterTitle = {
	wu_lukang: "桢武熙朝",
};

export const rank = "b";

export const rarity = "rare";
