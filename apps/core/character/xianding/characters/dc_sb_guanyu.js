import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcsbguanwu", "dcsbweishi", "dcsbjuao"],
	},
};

export const skill = {
	//谋关羽
	dcsbguanwu: {
		audio: 2,
		forced: true,
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		trigger: {
			player: "phaseBegin",
			source: "damageBegin1",
		},
		filter(event, player) {
			if (event.name === "phase") {
				return get.cardPile("qinglong", "field");
			}
			return player.hasMark("dcsbguanwu_effect") && event.card?.name === "sha";
		},
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				const card = get.cardPile("qinglong", "field");
				if (card) {
					await player.gain({ cards: [card], animate: "gain2" });
				}
			} else {
				trigger.num += player.countMark("dcsbguanwu_effect");
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,

				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.card.name === "sha" && player.getRoundHistory("useCard", evt => evt.card.name === "sha").indexOf(event) % 2 === 1;
				},
				async content(event, trigger, player) {
					player.addTempSkill("dcsbguanwu_effect", "roundStart");
					player.addMark("dcsbguanwu_effect", 1, false);
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "本轮使用【杀】造成伤害+#" },
			},
		},
	},
	dcsbweishi: {
		audio: 2,
		trigger: {
			target: "useCardToTargeted",
			global: "useCardAfter",
		},
		filter(event, player) {
			if (player === event.player || player.getStorage("dcsbweishi_used").includes(event.name)) {
				return false;
			}
			if (event.name === "useCard") {
				return get.is.damageCard(event.card) && event.targets?.includes(player);
			} else {
				return !get.is.damageCard(event.card) && player.hasDiscardableCards(player, "h");
			}
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			if (trigger.name === "useCard") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `你可以摸两张牌，然后你可以对${get.translation(target)}使用一张【杀】`,
					})
					.forResult();
			} else {
				const num = Math.ceil(player.countCards("h") / 2);
				event.result = await player
					.chooseToDiscard({
						prompt: get.prompt(event.skill),
						prompt2: `你可以弃置${get.cnNumber(num)}张手牌令${get.translation(trigger.card)}对你无效`,
						filterCard: lib.filter.cardDiscardable,
						selectCard: num,
						position: "h",
						chooseonly: true,
						allowChooseAll: true,
						ai(card) {
							const { player, target, cardx } = get.event();
							if (get.effect(player, cardx, target, player) < 0) {
								return 8 - get.value(card);
							}
							return 0;
						},
					})
					.set("target", target)
					.set("cardx", trigger.card)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, [trigger.name]);
			if (trigger.name === "useCard") {
				await player.draw({ num: 2 });
				await player
					.chooseToUse({
						prompt: `威势：是否对${get.translation(trigger.player)}使用一张杀？`,
						filterCard(card, player, event) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.filterCard(card, player);
						},
						filterTarget(card, player, target) {
							const source = get.event().sourcex;
							if (target !== source && !ui.selected.targets.includes(source)) {
								return false;
							}
							return lib.filter.targetEnabled(card, player, target);
						},
						ai1(card) {
							return get.value(card);
						},
						ai2(target) {
							const player = get.player();
							return get.effect(target, { name: "sha" }, player, player);
						},
					})
					.set("sourcex", trigger.player)
					.set("targetRequired", true)
					.set("complexTarget", true)
					.set("complexSelect", true)
					.set("addCount", false);
			} else {
				const { cards } = event;
				await player.modedDiscard({ cards });
				trigger.getParent().excluded.add(player);
				game.log(trigger.card, "对", player, "无效");
			}
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
		},
	},
	dcsbjuao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.dcsbjuao) {
					return Infinity;
				}
			},
		},
		locked: false,
		filter(event, player) {
			if (!player.hasDiscardableCards(player, "he")) {
				return false;
			}
			const targets = game.filterPlayer(current => player.inRange(current) && player !== current);
			return (
				get.inpileVCardList(info => {
					if (info[2] !== "sha" && info[0] !== "trick") {
						return false;
					}
					const card = get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							isCard: true,
							storage: { dcsbjuao: true },
						},
						"unsure"
					);
					return targets.some(target => player.canUse(card, target, false, false));
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const targets = game.filterPlayer(current => player.inRange(current) && player !== current);
				const list = get.inpileVCardList(info => {
					if (info[2] !== "sha" && info[0] !== "trick") {
						return false;
					}
					const card = get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							isCard: true,
							storage: { dcsbjuao: true },
						},
						"unsure"
					);
					return targets.some(target => player.canUse(card, target, false, false));
				});
				return ui.create.dialog("倨傲", [list, "vcard"]);
			},
			check(button) {
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { dcsbjuao: true },
				});
			},
			backup(links, player) {
				return {
					audio: "dcsbjuao",
					link: links[0],
					filterCard: lib.filter.cardDiscardable,
					position: "he",
					ignoreMod: true,
					filterTarget(card, player, target) {
						const link = get.info("dcsbjuao_backup").link;
						const cardx = get.autoViewAs(
							{
								name: link[2],
								nature: link[3],
								isCard: true,
								storage: { dcsbjuao: true },
							},
							"unsure"
						);
						return player.inRange(target) && player.canUse(cardx, target, false, false);
					},
					selectTarget: [1, Infinity],
					ai1(card) {
						return 8 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						const link = get.info("dcsbjuao_backup").link;
						const card = get.autoViewAs({
							name: link[2],
							nature: link[3],
						});
						return get.effect(target, card, player, player);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						number: null,
						isCard: true,
						storage: { dcsbjuao: true },
					},
					multitarget: true,
					multiline: true,
					log: false,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						const { cards, targets } = event.result;
						await player.modedDiscard({ cards });
						player.logSkill("dcsbjuao", targets);
						event.result.cards = [];
						player
							.when({ player: "useCardAfter" })
							.filter(evt => evt.getParent() === event.getParent() && evt.targets?.length > 0)
							.step(async (event, trigger, player) => {
								const targets = trigger.targets.sortBySeat();
								player.line(targets);
								for (const target of targets) {
									target.addSkill("dcsbjuao_effect");
									target.markAuto("dcsbjuao_effect", [player]);
								}
							});
					},
				};
			},
			prompt(links, player) {
				return `###倨傲###你可以弃置一张牌并视为对攻击范围内任意名其他角色使用${get.translation(links[0][3]) || ""}【${get.translation(links[0][2])}】`;
			},
		},
		group: "dcsbjuao_clear",
		subSkill: {
			backup: {},
			clear: {
				silent: true,
				trigger: { player: "dieEnd" },
				forceDie: true,
				async content(event, trigger, player) {
					game.countPlayer(current => {
						current.unmarkAuto("dcsbjuao_effect", [player]);
						if (!current.getStorage("dcsbjuao_effect").length) {
							current.removeSkill("dcsbjuao_effect");
						}
					});
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				forced: true,
				intro: { content: "下次使用【杀】或普通锦囊牌必须指定$为目标（无次数与距离限制）" },
				mod: {
					cardUsable(card) {
						if (card.name === "sha" || get.type(card) === "trick") {
							return Infinity;
						}
					},
					targetInRange(card) {
						if (card.name === "sha" || get.type(card) === "trick") {
							return true;
						}
					},
					playerEnabled(card, player, target) {
						if ((card.name === "sha" || get.type(card) === "trick") && !player.getStorage("dcsbjuao_effect").includes(target)) {
							return false;
						}
					},
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name === "sha" || get.type(event.card) === "trick";
				},
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat("card");
						const name = trigger.card.name;
						if (typeof stat[name] === "number" && stat[name] > 0) {
							stat[name]--;
						}
					}
					player.removeSkill(event.name);
				},
			},
		},
		ai: {
			order: 13,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	dc_sb_guanyu: "新杀谋关羽",
	dc_sb_guanyu_prefix: "新杀谋",
	dcsbguanwu: "冠武",
	dcsbguanwu_info: "锁定技。①回合开始时，你从场上、牌堆或弃牌堆中获得【青龙偃月刀】。②当你于一轮内每使用两张【杀】时，本轮你的【杀】伤害+1。",
	dcsbweishi: "威势",
	dcsbweishi_info: "每回合每项各限一次。①当你成为其他角色使用非伤害牌的目标后，你可以弃置半数手牌（向上取整），令此牌对你无效。②当其他角色对你使用的伤害牌结算结束后，你可以摸两张牌，然后可以对其使用一张【杀】。",
	dcsbjuao: "倨傲",
	dcsbjuao_info: "出牌阶段限一次，你可以弃置一张牌，视为对攻击范围内任意名其他角色使用一张【杀】或普通锦囊牌，若如此做，此牌目标下次使用【杀】或普通锦囊牌必须指定你为目标，且无距离次数限制。",
	"#dcsbguanwu1": "某今既来，便敢独去。",
	"#dcsbguanwu2": "汝无霸王之姿，安敢仿宴鸿门！",
	"#dcsbweishi1": "豺狈虽众，其奈龙虎何？",
	"#dcsbweishi2": "子敬！送关某一程山水如何！",
	"#dcsbjuao1": "守户之犬效伶人姿态，徒增天下人笑耳。",
	"#dcsbjuao2": "子敬素称长者，今日却也学小儿做派？",
	"#dc_sb_guanyu:die": "这也不是江水，二十年流不尽的英雄血！",
};

export const characterTitle = {
	dc_sb_guanyu: "单刀赴会",
};

export const rank = "b";

export const rarity = "rare";
