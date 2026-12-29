import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zhaolie", "shichou"],
		isZhugong: true,
	},
};

export const skill = {
	shichou: {
		initSkill(skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					mod: {
						aiOrder(player, card, num) {
							if (typeof card === "object" && get.tag(card, "recover")) {
								return num / 114514;
							}
						},
					},
					charlotte: true,
					onremove: true,
					mark: true,
					marktext: "誓",
					intro: {
						markcount: () => 0,
						content: storage => `已为${get.translation(storage)}李代桃僵`,
					},
				};
				lib.translate[skill] = "誓仇";
				lib.translate[`${skill}_bg`] = "仇";
			}
		},
		audio: true,
		skillAnimation: true,
		animationColor: "orange",
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		zhuSkill: true,
		filter(event, player) {
			if (!player.hasZhuSkill("shichou")) {
				return false;
			}
			if (player.countCards("he") < 2) {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.group === "shu");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					selectCard: 2,
					filterTarget(card, player, target) {
						return target.group === "shu" && target !== player;
					},
					filterCard: true,
					position: "he",
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						if (player.hasUnknown()) {
							return 0;
						}
						if (target.hasSkillTag("nodamage")) {
							return 10;
						}
						const att = get.attitude(player, target);
						if (att <= 0) {
							if (target.hp === 1) {
								return (10 - att) / 2;
							}
							return 10 - att;
						}
						if (target.hp === 1) {
							return 0;
						}
						return (10 - att) / 4;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			player.awakenSkill(event.name);
			await player.give(cards, target);
			player.addSkill(`${event.name}_effect`);
			const skill = `${event.name}_${player.playerid}`;
			game.broadcastAll(lib.skill.shichou.initSkill, skill);
			for (const current of game.filterPlayer()) {
				current.removeSkill(skill);
				if (current === target) {
					target.addSkill(skill);
					target.storage[skill] = player;
					target.markSkill(skill);
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: {
					global: ["dying", "die"],
					player: "damageBegin4",
				},
				filter(event, player) {
					const target = game.findPlayer(current => current.storage[`shichou_${player.playerid}`] === player);
					if (!target) {
						return false;
					}
					if (event.name === "damage") {
						return target.isIn();
					}
					return event.player === target;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = game.findPlayer(current => current.storage[`shichou_${player.playerid}`] === player);
					if (trigger.name === "damage") {
						trigger.cancel();
						await game.delay(0.5);
						await target
							.damage(trigger.source?.isIn() ? trigger.source : "nosource", trigger.nature, trigger.num)
							.set("card", trigger.card)
							.set("cards", trigger.cards);
						await target.draw(trigger.num);
					} else {
						target.removeSkill(`shichou_${player.playerid}`);
						player.removeSkill(event.name);
					}
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "damage")) {
								if (player.hasSkillTag("jueqing", false, target)) {
									return [1, -2];
								}
								if (get.attitude(player, target) > 0) {
									return [0, 0];
								}
								const targetx = game.findPlayer(current => current.storage[`shichou_${target.playerid}`] === target);
								if (!targetx?.isIn()) {
									return;
								}
								const bool = game.hasPlayer(current => current.hasCard(card => current.canSaveCard(card, targetx), "hs") && get.attitude(current, targetx) > 0);
								const num = -1;
								if (targetx.hp >= 4) {
									return [0, num * 2];
								}
								if (targetx.hp === 3) {
									return [0, num * 1.5];
								}
								if (targetx.hp <= 2) {
									return [0, bool ? num : -num];
								}
							}
						},
					},
				},
			},
		},
	},
	zhaolie: {
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return event.num > 0 && !event.numFixed && game.hasPlayer(current => player.inRange(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => player.inRange(target))
				.set("ai", target => {
					const player = get.player();
					if (get.attitude(player, target) > 0) {
						return 0;
					}
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			trigger.num--;
			if (trigger.num <= 0) {
				await game.delay();
			}
			player
				.when({ player: "phaseDrawEnd" })
				.filter(evt => trigger === evt)
				.step(async () => {
					let cards = get.cards(3);
					await game.cardsGotoOrdering(cards);
					await player.showCards(cards);
					const cards2 = cards.filter(card => get.type(card) !== "basic" || get.name(card) === "tao");
					const num = cards.filter(card => get.type(card) !== "basic").length;
					if (cards2.length) {
						cards.removeArray(cards2);
						await game.cardsDiscard(cards2);
					}
					cards = cards.filter(card => get.type(card) === "basic");
					if (!target.isIn()) {
						return;
					}
					let result;
					if (!num) {
						if (!cards.length) {
							return;
						}
						result = await target
							.chooseTarget((card, player, target) => get.event().list.includes(target), `选择一个目标获得${get.translation(cards)}`, true)
							.set("ai", target => {
								const { player, cardsx } = get.event();
								return get.attitude(player, target) * get.value(cardsx, target);
							})
							.set("list", [player, target])
							.set("cardsx", cards)
							.forResult();
						if (result?.bool && result?.targets?.length) {
							await result.targets[0].gain(cards, "gain2");
						}
					} else {
						let str = `弃置${get.cnNumber(num)}张牌`;
						if (cards.length) {
							str += `并令${get.translation(player)}获得${get.translation(cards)}`;
						}
						str += `，或受到${get.translation(player)}的${num}点伤害`;
						if (cards.length) {
							str += `并获得${get.translation(cards)}`;
						}
						result =
							target.countCards("he") < num
								? { bool: false }
								: await target
										.chooseToDiscard(num, "he", get.prompt("zhaolie"), str)
										.set("ai", card => {
											const { goon } = get.event();
											return goon ? 8 - get.value(card) : 0;
										})
										.set("goon", (get.damageEffect(target, player, target) < 0 && target.getHp() <= 2 * num) || (num >= 2 && !target.countCards("hs", card => target.canSaveCard(card, target)) >= num))
										.forResult();
						if (result?.bool) {
							if (cards.length) {
								await player.gain(cards, "gain2");
							}
						} else {
							if (num) {
								await target.damage(num);
							}
							if (cards.length) {
								if (target.isIn()) {
									await target.gain(cards, "gain2");
								} else {
									await game.cardsDiscard(cards);
								}
							}
						}
					}
				});
		},
	},
};

export const translate = {
	sp_liubei: "☆SP刘备",
	sp_liubei_prefix: "☆SP",
	zhaolie: "昭烈",
	zhaolie_info: "摸牌阶段摸牌时，你可以少摸一张牌并指定攻击范围内的一名角色。你亮出牌堆顶的三张牌，将其中的非基本牌和【桃】置于弃牌堆，然后该角色选择一项：1.你对其造成X点伤害，然后其获得这些基本牌；2.其弃置X张牌，然后你获得这些基本牌。（X为其中非基本牌的数量）",
	shichou: "誓仇",
	shichou_info: "主公技，限定技，准备阶段，你可指定一名蜀势力角色并交给其两张牌。本局游戏中，当你受到伤害时，改为该角色受到等量的伤害并摸等量的牌，直至该角色第一次进入濒死状态。",
	"#zhaolie1": "不灭东吴，誓不归蜀！",
	"#zhaolie2": "汝等勿劝，此战势在必行！",
	"#shichou": "尔等叛贼，害我兄弟，饶不得汝！",
};

export const characterTitle = {
	sp_liubei: "汉昭烈帝",
};

export const rank = "bm";

export const rarity = "rare";
