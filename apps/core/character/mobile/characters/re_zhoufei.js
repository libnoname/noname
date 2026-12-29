import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhoufei: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["reliangyin", "rekongsheng"],
		names: "周|null",
	},
};

export const skill = {
	//界周妃
	reliangyin: {
		audio: 4,
		logAudio: () => 2,
		trigger: {
			global: ["addToExpansionAfter", "loseAsyncAfter", "gainAfter"],
		},
		getIndex(event, player) {
			if (event.name == "loseAsync") {
				if (event.type == "addToExpansion") {
					return 1;
				}
				if (event.type == "gain") {
					const xs = game.filterPlayer2(() => true, void 0, true).flatMap(target => target => event.getl(target)?.xs || []);
					return game
						.filterPlayer2(
							target => {
								return event.getg(target)?.containsSome(...xs);
							},
							void 0,
							true
						)
						.sortBySeat();
				}
				return 0;
			}
			if (event.name == "gain") {
				return game.hasPlayer2(target => event.getl(target)?.xs?.length, true) ? 1 : 0;
			}
			return 1;
		},
		filter(event, player) {
			const funcName = event.name == "gain" || event.type == "gain" ? "discard" : "draw";
			return funcName != "discard" || game.hasPlayer(current => current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			const funcName = trigger.name == "gain" || trigger.type == "gain" ? "discard" : "draw";
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `令一名角色${funcName == "discard" ? "弃置" : "摸"}一张牌`,
					filterTarget(card, player, target) {
						return get.event().funcName == "discard" ? target.hasDiscardableCards(target, "he") : true;
					},
					ai(target) {
						const { funcName, player } = get.event();
						return get.effect(target, { name: funcName == "discard" ? "guohe_copy2" : "draw" }, player, player);
					},
				})
				.set("funcName", funcName)
				.forResult();
			event.result.cost_data ??= {};
			event.result.cost_data.funcName = funcName;
		},
		async content(event, trigger, player) {
			const {
				cost_data: { funcName },
				targets: [target],
			} = event;
			target.addTip(event.name, get.translation(event.name), "roundStart", { width: "fit-content" });
			if (funcName == "discard") {
				await target.chooseToDiscard({ forced: true, position: "he" });
			} else {
				await target.draw();
			}
		},
		group: "reliangyin_end",
		subSkill: {
			end: {
				audio: "reliangyin",
				logAudio: () => ["reliangyin3.mp3", "reliangyin4.mp3"],
				trigger: { global: "roundEnd" },
				filter(event, player) {
					const targets = player
						.getRoundHistory("useSkill", evt => evt.skill == "reliangyin")
						.flatMap(evt => evt.targets)
						.unique();
					return game.countPlayer(target => !targets.includes(target)) == 1 || (targets.length == 1 && targets[0].isDamaged());
				},
				async cost(event, trigger, player) {
					const targeted = player
						.getRoundHistory("useSkill", evt => evt.skill == "reliangyin")
						.flatMap(evt => evt.targets)
						.unique();
					const untargeted = game.filterPlayer(target => !targeted.includes(target));
					const next = player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "令本轮唯一成为“良姻”目标的角色回复1点体力，或令本轮唯一未成为“良姻”目标的角色失去1点体力",
							filterTarget(card, player, target) {
								const { targeted, untargeted } = get.event();
								return (targeted.includes(target) && targeted.length == 1 && target.isDamaged()) || (untargeted.includes(target) && untargeted.length == 1);
							},
							ai(target) {
								const { targeted, untargeted, player } = get.event();
								if (targeted.includes(target)) {
									return get.recoverEffect(target, player, player);
								}
								if (untargeted.includes(target)) {
									return get.effect(target, { name: "losehp" }, player, player);
								}
								return 0;
							},
						})
						.set("targeted", targeted)
						.set("untargeted", untargeted);
					next.set(
						"targetprompt2",
						next.targetprompt2.concat(target => {
							if (!target.classList.contains("selectable")) {
								return;
							}
							const { targeted, untargeted } = get.event();
							if (targeted.includes(target)) {
								return "回复体力";
							}
							if (untargeted.includes(target)) {
								return "失去体力";
							}
						})
					);
					event.result = await next.forResult();
					if (event.result?.bool && event.result.targets?.length) {
						event.result.cost_data ??= {};
						event.result.cost_data.funcName = targeted.includes(event.result.targets[0]) ? "recover" : "loseHp";
					}
				},
				async content(event, trigger, player) {
					const {
						cost_data: { funcName },
						targets: [target],
					} = event;
					await target[funcName]();
				},
			},
		},
	},
	rekongsheng: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "recoverEnd", "loseHpEnd"] },
		filter(event, player) {
			const current = get.info("rekongsheng").getFakeCurrent();
			return current?.isIn() && current.hasCards("he");
		},
		getFakeCurrent() {
			let current = _status.currentPhase;
			if (!current) {
				const history = _status.globalHistory;
				for (let i = history.length - 1; i >= 0; i--) {
					for (const current2 of game.filterPlayer2()) {
						const action = current2.actionHistory[i];
						if (action.isMe && !action.isSkipped) {
							current = current2;
						}
					}
					if (current) break;
					if (history[i].isRound) {
						break;
					}
				}
			}
			return current;
		},
		logTarget: () => get.info("rekongsheng").getFakeCurrent(),
		async cost(event, trigger, player) {
			const target = get.info("rekongsheng").getFakeCurrent();
			event.result = await player
				.choosePlayerCard({
					prompt: get.prompt2(event.skill, target),
					position: "he",
					selectButton: [1, Infinity],
					allowChooseAll: true,
					target,
					ai(button) {
						const { player, target } = get.event();
						const att = get.attitude(get.player(), get.event().target);
						if (att < 0) {
							return get.buttonValue(button);
						}
						if (player === target) {
							const card = button.link;
							if (get.position(card) == "e") {
								return 1 - get.value(card);
							}
							if (card.name == "shan" || card.name == "du" || !player.hasValueTarget(card)) {
								return 1;
							}
							return 4 - get.value(card);
						} else {
							if (ui.selected.buttons.length) {
								return 0;
							}
							return 6 - get.value(button.link);
						}
					},
				})
				.forResult();
		},
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				const cards = player.getExpansions("rekongsheng");
				if (cards.length) {
					if (player.isUnderControl(true)) {
						dialog.addAuto(cards);
					} else {
						return "共有" + get.cnNumber(cards.length) + "张“箜声”";
					}
				}
			},
			content(content, player) {
				const cards = player.getExpansions("rekongsheng");
				if (cards.length) {
					if (player.isUnderControl(true)) {
						return get.translation(cards);
					}
					return "共有" + get.cnNumber(cards.length) + "张“箜声”";
				}
			},
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			await target.addToExpansion({ cards, animate: "give", source: target, gaintag: [event.name] });
			player
				.when({ global: "phaseJieshuBegin" })
				.filter(evt => {
					return evt.player == target;
				})
				.then(async (event, trigger, player) => {
					if (!target.hasExpansions("rekongsheng")) {
						return;
					}
					const cards = target.getExpansions("rekongsheng");
					if (cards.length) {
						const result = await player
							.chooseButton({
								createDialog: [`箜声：请选择要使用的牌`, cards],
								filterButton(button, player) {
									const card = button.link;
									return player.hasUseTarget(card, void 0, false) || (get.info(card).notarget && lib.filter.cardEnabled(card, player));
								},
								ai(button) {
									return get.player().getUseValue(button.link);
								},
							})
							.forResult();
						if (result?.bool && result.links?.length) {
							const { links } = result;
							await player.chooseUseTarget({ card: links[0], addCount: false, forced: true });
						}
					}
					await target.gain({ cards: target.getExpansions("rekongsheng"), animate: "gain2" });
				});
		},
		group: "rekongsheng_remove",
		subSkill: {
			remove: {
				forceDie: true,
				direct: true,
				trigger: { player: "die" },
				async content(event, trigger, player) {
					for (const current of game.filterPlayer()) {
						const cards = current.getExpansions("rekongsheng");
						if (cards.length) {
							if (!event.logged) {
								event.logged = true;
								player.logSkill(event.name);
							}
							await current.gain(cards, "gain2");
						}
					}
				},
			},
		},
	},
};

export const translate = {
	re_zhoufei: "手杀界周妃",
	re_zhoufei_prefix: "手杀界",
	reliangyin: "良姻",
	reliangyin_info: "①当有牌被置于武将牌上时，你可令一名角色摸一张牌。②当有角色获得一名角色武将牌上的牌时，你可令一名角色弃置一张牌。③每轮结束时，你可令本轮唯一成为此技能目标的角色回复1点体力，或令本轮唯一未成为此技能目标的角色失去1点体力。",
	rekongsheng: "箜声",
	rekongsheng_info: "准备阶段、当你失去或回复体力后，你可以将当前回合角色的任意张牌扣置于其武将牌上。若如此做，该角色的结束阶段，你可以使用其中一张牌，然后其获得其余的牌。当你死亡时，所有角色收回其“箜声”牌。",
	"#reliangyin1": "愿作深山木，枝枝连理生。",
	"#reliangyin2": "河汉清且浅，相去复几许。",
	"#reliangyin3": "少年夫妻老来伴，执手相看两不厌。",
	"#reliangyin4": "至高至明日月，至亲至疏夫妻。",
	"#rekongsheng1": "弦动人欲醉，声闻一时醒。",
	"#rekongsheng2": "静弹箜篌引，寄我悠悠心。",
	"#re_zhoufei:die": "相思相见知何日，此时此夜难为情。",
};

export const characterTitle = {
	re_zhoufei: "舫玉游鸾",
};

export const rank = "b";

export const rarity = "rare";
