import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_caozhen: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["potsifeng"],
	},
};

export const skill = {
	//势曹真
	potsifeng: {
		audio: 6,
		logAudio: () => 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		check(event, player) {
			return game.hasPlayer(current => get.attitude(player, current) < 0);
		},
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			if (!cards.length || !game.hasPlayer(current => current != player)) {
				return;
			}
			await game.cardsGotoOrdering(cards);
			while (cards.length) {
				const result = await player
					.chooseButtonTarget({
						createDialog: [`伺锋：请选择要分配的“伺锋”牌和目标（先选择的牌在前面）`, cards],
						forced: true,
						allowChooseAll: true,
						selectButton: [1, Infinity],
						filterTarget: lib.filter.notMe,
						ai1(button) {
							return 1 + Math.random();
						},
						ai2(target) {
							const player = get.player();
							return -get.attitude(player, target);
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const {
						links,
						targets: [target],
					} = result;
					cards.removeArray(links);
					player.line(target);
					await target.addToExpansion({ cards: links.reverse(), source: player, animate: "give", gaintag: [event.name] });
				}
			}
		},
		intro: {
			name: "伺锋",
			markcount: "expansion",
			mark(dialog, content, player) {
				const cards = player.getExpansions("potsifeng");
				if (cards.length) {
					if (player.hasSkill("potsifeng", null, null, false)) {
						dialog.addAuto(cards);
					} else {
						return "共有" + get.cnNumber(cards.length) + "张“伺锋”";
					}
				}
			},
			content(content, player) {
				const cards = player.getExpansions("potsifeng");
				if (cards.length) {
					if (player.hasSkill("potsifeng", null, null, false)) {
						return get.translation(cards);
					}
					return "共有" + get.cnNumber(cards.length) + "张“伺锋”";
				}
			},
		},
		group: ["potsifeng_use", "potsifeng_effect"],
		subSkill: {
			use: {
				audio: "potsifeng",
				logAudio: () => ["potsifeng3.mp3", "potsifeng4.mp3"],
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return event.player.hasExpansions("potsifeng") && event.player == _status.currentPhase;
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const color = get.color(trigger.card);
					const {
						targets: [target],
					} = event;
					if (target.hasExpansions("potsifeng")) {
						const card = target.getExpansions("potsifeng")[0];
						await target.loseToDiscardpile({ cards: [card] });
						if (color != get.color(card) && target.hasDiscardableCards(target, "h")) {
							await target.chooseToDiscard({ forced: true, position: "h" });
						}
					}
				},
			},
			effect: {
				audio: "potsifeng",
				logAudio: () => ["potsifeng5.mp3", "potsifeng6.mp3"],
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return event.player.hasExpansions("potsifeng");
				},
				logTarget: "player",
				async cost(event, trigger, player) {
					const target = trigger.player;
					const list = [`对${get.translation(target)}造成1点伤害`, `获得${get.translation(target)}所有“伺锋”牌`];
					const result = await player
						.chooseControl({
							choiceList: list,
							prompt: "伺锋：请选择一项",
							ai() {
								const { player, target } = get.event();
								const controls = get.event().controls.slice();
								const cards = target.getExpansions("potsifeng");
								if (get.attitude(player, target) > 0) {
									return "选项一";
								} else {
									if (cards.length >= 3) {
										controls.remove("选项一");
									}
									return controls.randomGet();
								}
							},
						})
						.set("target", target)
						.forResult();
					if (typeof result?.index == "number") {
						event.result = {
							bool: true,
							cost_data: result.index,
						};
					}
				},
				async content(event, trigger, player) {
					const target = event.targets[0],
						cards = target.getExpansions("potsifeng");
					if (event.cost_data == 0) {
						if (cards.length) {
							await target.loseToDiscardpile({ cards });
						}
						await target.damage();
					} else {
						if (cards.length) {
							await player.gain({ cards: cards, animate: "give" });
						}
					}
				},
			},
		},
	},
};

export const translate = {
	pot_caozhen: "势曹真",
	pot_caozhen_prefix: "势",
	potsifeng: "伺锋",
	potsifeng_info: "结束阶段，你可以将牌堆顶三张牌分配并扣置在任意名其他角色的武将牌上。其于回合内使用牌后，你移去其武将牌上的第一张“伺锋”牌，若此牌与移去的“伺锋”牌颜色不同，其弃置一张手牌；其回合结束时，你选择一项：1.获得其武将牌上的“伺锋”；2.移去其剩余的“伺锋”并对该角色造成1点伤害。",
	"#potsifeng1": "各路坚守自固，蜀军疲而自退矣。",
	"#potsifeng2": "我军十倍于贼，又有何惧之有。",
	"#potsifeng3": "哼！以此观之，蜀军不过尔尔。",
	"#potsifeng4": "蜀军惯用此计，嫣能再诈于我。",
	"#potsifeng5": "速割陇上之粮，勿教蜀军清获。",
	"#potsifeng6": "蜀军兵败溃散，正宜吾等追击。",
	"#pot_caozhen:die": "这诸葛亮……万不可深追啊……",
};

export const characterTitle = {
	pot_caozhen: "荷国天督",
};

export const rank = "bp";

export const rarity = "epic";
