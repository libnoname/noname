import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_yangbiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dczhaohan", "dcjinjie", "dcjue"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//杨彪
	dczhaohan: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		frequent: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			trigger.dczhaohan = true;
			player.addTempSkill("dczhaohan_choose", "phaseDrawAfter");
		},
		subSkill: {
			choose: {
				trigger: { player: "gainAfter" },
				filter(event, player) {
					return event.getParent(2).dczhaohan && player.countCards("h") >= 2;
				},
				forced: true,
				charlotte: true,
				popup: false,
				async content(event, trigger, player) {
					const choices = [];
					const choiceList = ["将两张手牌交给一名没有手牌的角色", "弃置两张手牌"];
					if (game.hasPlayer(current => !current.hasCards("h"))) {
						choices.push("选项一");
					} else {
						choiceList[0] = `<span style="opacity:0.5; ">${choiceList[0]}</span>`;
					}
					choices.push("选项二");
					let control = "选项二";
					if (choices.length > 1) {
						const choice = game.hasPlayer(current => !current.hasCards("h") && get.attitude(player, current) > 0) ? "选项一" : "选项二";
						({ control } = await player
							.chooseControl({
								controls: choices,
								choiceList,
								ai: () => choice,
							})
							.forResult());
					}
					if (control !== "选项一") {
						await player.chooseToDiscard({
							prompt: "昭汉：请弃置两张手牌",
							forced: true,
							selectCard: 2,
						});
						return;
					}
					const result = await player
						.chooseCardTarget({
							filterCard: true,
							selectCard: 2,
							forced: true,
							filterTarget(card, player, target) {
								return !target.hasCards("h");
							},
							ai1(card) {
								return 7 - get.value(card);
							},
							ai2(target) {
								return get.attitude(_status.event.player, target);
							},
							prompt: "将两张手牌交给一名没有手牌的角色",
						})
						.forResult();
					if (result.bool) {
						await player.give(result.cards, result.targets[0]);
					}
				},
			},
		},
	},
	oldjinjie: {
		audio: "dcjinjie",
		trigger: { global: "dying" },
		hasPhase(player) {
			const history = player.actionHistory;
			for (let index = history.length - 1; index >= 0; index--) {
				if (history[index].isMe && !history[index].isSkipped) {
					return true;
				}
				if (history[index].isRound) {
					break;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.chooseBool({
					prompt: get.prompt(event.skill, target),
					prompt2: "令其摸一张牌",
					ai: () => get.attitude(player, target) > 0,
				})
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await target.draw();
			if (lib.skill.oldjinjie.hasPhase(player)) {
				return;
			}

			let num = 0;
			const history = player.actionHistory;
			for (let index = history.length - 1; index >= 0; index--) {
				for (const skillEvent of history[index].useSkill) {
					if (skillEvent.skill === "oldjinjie") {
						num++;
					}
				}
				if (history[index].isRound) {
					break;
				}
			}
			let recoverResult;
			if (num === 0) {
				recoverResult = await player
					.chooseBool({
						prompt: get.prompt("oldjinjie", target),
						prompt2: "令其回复1点体力",
						ai: () => get.effect(target, { name: "tao" }, player, player) > 0,
					})
					.forResult();
			} else {
				const recoverEffect = get.effect(target, { name: "tao" }, player, player);
				recoverResult = await player
					.chooseToDiscard({
						prompt: get.prompt("oldjinjie", target),
						prompt2: `弃置${get.cnNumber(num)}张牌，令其回复1点体力`,
						position: "he",
						selectCard: num,
						ai: card => {
							if (recoverEffect > 0) {
								return get.value({ name: "tao" }) - get.value(card);
							}
							return 0;
						},
					})
					.forResult();
			}
			if (recoverResult.bool) {
				player.line(target, "green");
				await target.recover();
			}
		},
	},
	dcjinjie: {
		audio: 2,
		trigger: { global: "dying" },
		async cost(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseControl(
					[0, 1, 2, 3].map(i => get.cnNumber(i, true)),
					"cancel2"
				)
				.set("prompt", get.prompt(event.skill, target))
				.set("prompt2", `令${get.translation(target)}摸至多三张牌，然后你可以弃置等量的牌令其回复1点体力。`)
				.set("ai", () => {
					return get.event().choice;
				})
				.set(
					"choice",
					(() => {
						if (get.attitude(player, target) <= 0) {
							return "cancel2";
						}
						if (target === player) {
							return 3;
						}
						const unusefulCount = player.countCards("he", card => {
							return lib.filter.cardDiscardable(card, player, "dcjinjie") && get.value(card) < 5 && !player.canSaveCard(card, target);
						});
						if (
							[player, target]
								.unique()
								.map(current => {
									return current.countCards("hs", card => {
										return player.canSaveCard(card, target);
									});
								})
								.reduce((p, c) => p + c) > unusefulCount
						) {
							return 3;
						}
						return Math.min(3, unusefulCount);
					})()
				)
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: {
						index: result.index,
					},
				};
			}
		},
		round: 1,
		logTarget: "player",
		async content(event, trigger, player) {
			const num = event.cost_data.index;
			const target = trigger.player;
			if (num > 0) {
				await target.draw(num);
			}
			let next;
			if (num > 0) {
				next = player
					.chooseToDiscard(`尽节：是否弃置${get.cnNumber(num)}张牌，令${get.translation(target)}回复1点体力？`, num, "he")
					.set("ai", card => {
						if (get.event().goon) {
							return 100 / Math.max(0.01, get.value(card) + 20);
						}
						return 0;
					})
					.set(
						"goon",
						(() => {
							if (get.attitude(player, target) <= 0) {
								return false;
							}
							const count = player.countCards("hs", card => {
								return player.canSaveCard(card, target);
							});
							return (
								!count ||
								(count > 0 &&
									player.countCards("he", card => {
										return get.value(card) < 5;
									}) >= num)
							);
						})()
					);
			} else {
				next = player.chooseBool(`尽节：是否令${get.translation(target)}回复1点体力？`).set("choice", get.attitude(player, target) > 0);
			}
			const { bool } = await next.forResult();
			if (bool) {
				player.line(target, "green");
				await target.recover();
			}
		},
		subSkill: {
			round: {},
		},
	},
	oldjue: {
		audio: "dcjue",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => (current.getHp() > player.getHp() || current.countCards("h") > player.countCards("h")) && player.canUse("sha", current, false));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "视为对一名体力值或手牌数大于你的角色使用一张【杀】",
					filterTarget: (card, player, target) => player.canUse("sha", target, false) && (target.getHp() > player.getHp() || target.countCards("h") > player.countCards("h")),
					ai: target => get.effect(target, { name: "sha" }, player),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.useCard({
				card: { name: "sha", isCard: true },
				targets: [target],
				addCount: false,
			});
		},
	},
	dcjue: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			if (!lib.skill.dcjue.getCards().length) {
				return false;
			}
			return (
				(event.player !== player && event.player.isIn()) ||
				(event.player === player &&
					game.hasPlayer(current => {
						return current.isIn();
					}))
			);
		},
		round: 1,
		async cost(event, trigger, player) {
			let maxLimit = lib.skill.dcjue.getCards().length;
			if (trigger.player === player) {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), `选择一名其他角色，视为对其依次随机使用X次【杀】/【过河拆桥】/【五谷丰登】（X为${maxLimit}与其体力上限中的较小值）。`)
					.set("filterTarget", lib.filter.notMe)
					.set("ai", target => {
						return -get.attitude(get.player(), target);
					})
					.forResult();
			} else {
				const target = trigger.player;
				maxLimit = Math.min(maxLimit, target.maxHp);
				event.result = await player
					.chooseBool(get.prompt("dcjue", target), `视为对${get.translation(target)}依次随机使用${get.cnNumber(maxLimit)}次【杀】/【过河拆桥】/【五谷丰登】。`)
					.set("choice", get.attitude(player, target) < 0)
					.forResult();
			}
		},
		logTarget: "player",
		getCards() {
			const cards = [];
			game.countPlayer2(current => {
				current.getHistory("lose", evt => {
					if (evt.type === "discard") {
						cards.addArray(evt.cards.filterInD("d"));
					}
				});
			});
			return cards;
		},
		async content(event, trigger, player) {
			const target = event.targets ? event.targets[0] : trigger.player;
			const nameList = ["sha", "guohe", "wugu"];
			let maxLimit = Math.min(lib.skill.dcjue.getCards().length, target.maxHp);
			while (maxLimit--) {
				if (!target.isIn()) {
					return;
				}
				const list = nameList.slice().randomSort();
				for (const name of list) {
					const card = new lib.element.VCard({ name, isCard: true });
					const targets = [player, target].filter(current => player.canUse(card, current));
					if (targets.length) {
						await player.useCard(card, targets);
						await game.delayx();
						break;
					}
				}
			}
		},
	},
};

export const translate = {
	dc_yangbiao: "杨彪",
	dczhaohan: "昭汉",
	dczhaohan_info: "摸牌阶段，你可以多摸两张牌，然后你于得到牌后选择一项：1.将两张手牌交给一名没有手牌的角色；2.弃置两张手牌。",
	oldjinjie: "尽节",
	oldjinjie_info: `当一名角色进入濒死状态时，你可以令其摸一张牌。然后若你本轮未进行过回合，你可以弃置X张手牌令其回复1点体力（X为本轮你发动过此技能的次数）。`,
	dcjinjie: "尽节",
	dcjinjie_info: "每轮限一次。当一名角色进入濒死状态时，你可以声明一个整数X（X∈[0,3]），令其摸X张牌，然后你可以弃置X张牌令其回复1点体力（若X为0则跳过摸牌和弃牌的步骤）。",
	oldjue: "举讹",
	oldjue_info: "准备阶段，你可以视为对一名体力值或手牌数大于你的角色使用一张【杀】。",
	dcjue: "举讹",
	dcjue_info: "每轮限一次。一名角色的结束阶段，你可以选择一名其他角色（若当前回合角色不为你则改为当前回合角色，以此法使用的牌不能指定你与其以外的角色为目标）视为随机使用【杀】/【过河拆桥】/【五谷丰登】，直到你以此法使用的牌数不小于Y（Y为本回合因弃置进入弃牌堆的牌数，且至多为其体力上限）。",
	"#dczhaohan1": "此心昭昭，惟愿汉明。",
	"#dczhaohan2": "天曰昭德！天曰昭汉！",
	"#dcjinjie1": "大汉养士百载，今乃奉节之时。",
	"#dcjinjie2": "尔等皆忘天地君亲师乎？",
	"#dcjue1": "尔等一家之言，难堵天下悠悠之口。",
	"#dcjue2": "区区黄门而敛财千万，可诛其九族。",
	"#dc_yangbiao:die": "愧无日磾先见之明，犹怀老牛舐犊之爱……",
};

export const characterTitle = {
	dc_yangbiao: "德彰海内",
};

export const rank = "a";

export const rarity = "legend";
