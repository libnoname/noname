import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	natu_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["natuyi"],
	},
};

export const skill = {
	natuyi: {
		audio: 2,
		logAudio: index => (typeof index == "number" ? `natuyi${index}.mp3` : 1),
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("natuyi").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.hasCards("he") && target != player;
		},
		selectTarget: [1, 2],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets;
			let cardx = [];
			await game.doAsyncInOrder(targets, async target => {
				if (target.hasCards("he")) {
					const result = await target
						.chooseToGive({
							target: player,
							forced: true,
							position: "he",
							prompt: `${get.translation(player)}对你发动了【义】：请交给其一张牌`,
							ai(card) {
								const { player, target } = get.event();
								if (get.attitude(player, target) > 0) {
									return 8 - get.value(card);
								}
								return -get.value(card);
							},
						})
						.set("target", player)
						.forResult();
					if (result?.bool && result.cards?.length) {
						const cards = result.cards;
						cardx.addArray(cards);
					}
				}
			});
			cardx = player.getCards("he").filter(card => cardx.includes(card));
			if (!cardx.length) {
				return;
			}
			game.broadcastAll(cardx => {
				cardx.forEach(card => card.addGaintag("natuyi"));
			}, cardx);
			let result;
			const colors = cardx.map(card => get.color(card)).unique();
			const list = [];
			let card = get.autoViewAs({ name: "sha", storage: { natuyi: true } }, cardx);
			if (targets.some(target => player.canUse(card, target, false, false))) {
				list.push("使用杀");
			}
			if (game.hasPlayer(current => !targets.includes(current))) {
				list.push("分配牌");
			}
			if (!list.length) {
				return;
			}
			result =
				list.length > 1
					? await player
							.chooseControl({
								controls: list,
								prompt: "义：请选择一项",
								ai() {
									return get.event().controls.slice().randomGet();
								},
							})
							.forResult()
					: { control: list[0] };
			player.logSkill(event.name, null, null, null, [2]);
			if (result?.control == "使用杀") {
				const list = get.inpileVCardList(info => {
					if (info[2] != "sha") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], storage: { natuyi: true } }, cardx);
					return targets.some(target => player.canUse(card, target, false, false));
				});
				if (!list.length) {
					return;
				}
				result = await player
					.chooseButton({
						createDialog: [`义：选择一张【杀】对${get.translation(targets)}使用`, [list, "vcard"]],
						forced: true,
						ai(button) {
							const card = get.autoViewAs({ name: button.link[2], nature: button.link[3], storage: { natuyi: true } }, get.event().cardx);
							return player.getUseValue(card);
						},
					})
					.set("cardx", cardx)
					.forResult();
				if (!result?.bool || !result.links?.length) {
					return;
				}
				card = get.autoViewAs({ name: result.links[0][2], nature: result.links[0][3], storage: { natuyi: true } }, cardx);
				const next = player
					.chooseUseTarget(card, true, false, "nodistance", cardx, `请选择【杀】的目标（${get.translation(cardx)}）`)
					.set("filterTarget", (card, player, target) => {
						return player.canUse(card, target, false, false) && get.event().targets.includes(target);
					})
					.set("targets", targets)
					.set("oncard", () => {
						const targetx = _status.event.targets.filter(target => get.event().targets.includes(target));
						targetx.forEach(target => {
							target.addTempSkill(event.name + "_nouse");
							target.markAuto(event.name + "_nouse", colors);
						});
					});
				player
					.when({ global: ["useCardAfter", "useCardToExcluded", "eventNeutralized", "shaMiss", "useCardToEnd"] })
					.filter(evt => evt.card?.storage?.natuyi)
					.step(async (event, trigger, player) => {
						game.countPlayer(current => {
							current.removeSkill("natuyi_nouse");
						});
					});
				await next.forResult();
			}
			if (result?.control == "分配牌") {
				if (!game.hasPlayer(current => !targets.includes(current) && player != current)) {
					player.addSkill(event.name + "_effect");
					return;
				}
				if (_status.connectMode) {
					game.broadcastAll(function () {
						_status.noclearcountdown = true;
					});
				}
				const given_map = {};
				while (cardx.some(card => !card.hasGaintag("qiaoli_given"))) {
					result = await player
						.chooseCardTarget({
							filterCard(card) {
								return get.event().cardx.includes(card) && !card.hasGaintag("qiaoli_given");
							},
							filterTarget(card, player, target) {
								return !get.event().targets.includes(target);
							},
							selectCard: [1, cardx.length],
							prompt: "义：请分配这些牌",
							forced: true,
							complexCard: true,
							ai1(card) {
								if (!ui.selected.cards?.length) {
									return get.value(card);
								}
								return 0;
							},
							ai2(target) {
								const player = get.player();
								if (!ui.selected.cards?.length) {
									return 0;
								}
								if (ui.selected.cards[0].name == "du") {
									return -get.attitude(player, target);
								}
								return get.attitude(player, target);
							},
						})
						.set("cardx", cardx)
						.set("targets", targets)
						.forResult();
					if (result.bool && result.cards?.length && result.targets?.length) {
						const {
							cards,
							targets: [target],
						} = result;
						player.addGaintag(cards, "qiaoli_given");
						const id = target.playerid;
						given_map[id] ??= [];
						given_map[id].addArray(cards);
					} else {
						break;
					}
				}
				if (_status.connectMode) {
					game.broadcastAll(function () {
						delete _status.noclearcountdown;
					});
					game.stopCountChoose();
				}
				const list = [];
				const loseCards = [];
				for (const i in given_map) {
					const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
					const gain = given_map[source.playerid];
					player.line(source, "green");
					list.push([source, gain]);
					loseCards.push(...gain);
					source.addSkill(event.name + "_effect");
				}
				await game
					.loseAsync({
						gain_list: list,
						player,
						cards: loseCards,
						giver: player,
						animate: "giveAuto",
						gaintag: ["natuyi"],
					})
					.setContent("gaincardMultiple");
			}
		},
		ai: {
			order: 6,
			result: {
				player: 1,
				target: -1,
			},
		},
		subSkill: {
			effect: {
				silent: true,
				popup: false,
				charlotte: true,
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (!event.cards?.length || !event.cards.some(card => get.color(card) == "black") || event.target == player) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event.getParent()) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("natuyi");
					});
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const target = event.targets[0];
					target.addTempSkill("natuyi_fengyin");
					if (!player.hasCards("h", card => card.hasGaintag("natuyi"))) {
						player.removeSkill(event.name);
					}
				},
			},
			fengyin: {
				charlotte: true,
				inherit: "fengyin",
			},
			nouse: {
				charlotte: true,
				onremove: true,
				intro: { content: "不能使用$牌" },
				mod: {
					cardEnabled(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.length) {
							if (
								cards
									.map(card => get.color(card))
									.unique()
									.containsSome(...player.getStorage("natuyi_nouse"))
							) {
								return false;
							}
						}
					},
					cardSavable(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.length) {
							if (
								cards
									.map(card => get.color(card))
									.unique()
									.containsSome(...player.getStorage("natuyi_nouse"))
							) {
								return false;
							}
						}
					},
				},
			},
		},
	},
};

export const translate = {
	natu_guanyu: "那兔关羽",
	natu_guanyu_prefix: "那兔",
	natuyi: "义",
	natuyi_info: "出牌阶段限一次，你可以令至多两名其他角色交给你一张牌，然后你选择一项：1.将这些牌当做无距离次数限制的任意【杀】对其中一名角色使用。此【杀】结算中，其不能使用与此【杀】转化前的牌相同颜色的手牌；2.将这些牌分配给未成为目标的角色，其使用因此获得的黑色牌指定其他角色为目标后，目标本回合非锁定技失效。",
	"#natuyi1": "在我种花家，自古以义为先！",
	"#natuyi2": "愿这大义，流传千古。",
	"#natu_guanyu:die": "宁死不折吾志！",
};

export const characterTitle = {
	natu_guanyu: "义薄云天",
};

export const characterIntro = {
	natu_guanyu: "红脸美髯，自带傲娇特效。关羽兔一生最爱唯二：飙车和耍刀。曾骑着赤兔号千里狂飙，一举让五关安全员集体下班；去鼠酱家单刀吃席，转头又给刺猬家送上泡汤全家桶。战功会被岁月磨平，但有些东西不会，比如那份认准了就不回头的义。",
};

export const rank = "a";

export const rarity = "legend";
