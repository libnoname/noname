import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_hulie: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbchuanyu", "dcsbyitou"],
	},
};

export const skill = {
	//谋胡烈
	dcsbchuanyu: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "将一张牌交给一名角色，称为“舆”",
					filterCard: true,
					position: "he",
					filterTarget: true,
					ai1(card) {
						const player = get.player();
						if (["equip", "delay"].includes(get.type(card))) {
							return 0;
						}
						return Math.max(0.1, player.getUseValue(card));
					},
					ai2(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 9;
						}
						return 4 + att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			if (!player.storage[event.name]) {
				player
					.when({ global: "roundStart" })
					.filter(evt => evt !== trigger)
					.step(async () => {
						player.unmarkSkill("dcsbchuanyu");
						delete player.storage.dcsbchuanyu;
					});
			}
			const {
				cards,
				targets: [target],
			} = event;
			player.line(target);
			player.markAuto(event.name, target);
			if (target === player) {
				player.addGaintag(cards, `${event.name}_tag`);
			} else {
				await player.give(cards, target).set("gaintag", [`${event.name}_tag`]);
			}
		},
		intro: { content: "本轮获得过“舆”的角色：$" },
		group: ["dcsbchuanyu_give", "dcsbchuanyu_discard"],
		subSkill: {
			give: {
				audio: "dcsbchuanyu",
				trigger: { global: ["cardsDiscardAfter"] },
				filter(event, player) {
					return lib.skill.dcsbchuanyu_give.getCards(event, player).length > 0 && game.hasPlayer(target => !player.getStorage("dcsbchuanyu").includes(target));
				},
				getCards(event, player) {
					const evt = event.getParent();
					if (evt.name !== "orderingDiscard") {
						return [];
					}
					const evt2 = evt.relatedEvent || evt.getParent();
					if (evt2.name !== "useCard" || !event.getd?.()?.length) {
						return [];
					}
					const historys = game.getGlobalHistory("everything", evt => {
						if (evt.name !== "lose" || evt.getParent() !== evt2) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("dcsbchuanyu_tag");
					});
					return event.getd().filter(card => {
						return historys.some(evt => evt.gaintag_map?.[card.cardid]?.includes("dcsbchuanyu_tag"));
					});
				},
				async cost(event, trigger, player) {
					const cards = lib.skill.dcsbchuanyu_give.getCards(trigger, player);
					event.result = await player
						.chooseTarget(`###${get.prompt(event.skill)}###将${get.translation(cards)}交给本轮未获得过“舆”的一名角色`, (card, player, target) => {
							return !player.getStorage("dcsbchuanyu").includes(target);
						})
						.set("ai", target => {
							const player = get.player();
							const val = get.event().val;
							let att = get.attitude(player, target);
							if (val < 4) {
								att = Math.max(0.1, att);
							}
							return att;
						})
						.set("val", Math.max(...cards.map(card => get.value(card))))
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const cards = lib.skill.dcsbchuanyu_give.getCards(trigger, player);
					player.markAuto("dcsbchuanyu", target);
					await target.gain(cards, "gain2").set("gaintag", ["dcsbchuanyu_tag"]);
				},
			},
			discard: {
				audio: "dcsbchuanyu",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					return game.hasPlayer(current => current.hasCards("h", card => card.hasGaintag("dcsbchuanyu_tag")));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const lose_list = [];
					game.players.forEach(target => {
						const cards = target.getCards("h", card => card.hasGaintag("dcsbchuanyu_tag"));
						if (cards.length) {
							lose_list.push([target, cards]);
						}
					});
					if (lose_list.length) {
						await game
							.loseAsync({
								lose_list: lose_list,
								discarder: player,
							})
							.setContent("discardMultiple");
					}
					let list = player.getStorage("dcsbchuanyu").filter(target => target.isIn());
					const result = await player
						.chooseTarget("传舆：你可以选择一名角色", `${get.translation(list)}${list.length > 1 ? "依次" : ""}视为对其使用一张无距离限制的【杀】`)
						.set("ai", target => {
							const player = get.player();
							return get.effect(target, { name: "sha" }, player, player);
						})
						.forResult();
					if (result?.bool) {
						const target = result.targets[0];
						const card = get.autoViewAs({ name: "sha", isCard: true });
						list = list.filter(target => target.isIn()).sortBySeat();
						while (list.length) {
							const source = list.shift();
							if (source.canUse(card, target, false, false)) {
								await source.useCard(card, target, false);
							}
						}
					}
				},
			},
		},
	},
	dcsbyitou: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player !== player && event.player.isMaxHandcard() && player.countCards("h");
		},
		check(event, player) {
			if (player.countCards("h", card => get.value(card) - 5) < 1) {
				return true;
			}
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			player.addTempSkill(`${event.name}_effect`);
			player.markAuto(`${event.name}_effect`, target);
			await player.give(player.getCards("h"), target);
		},
		subSkill: {
			effect: {
				audio: "dcsbyitou",
				onremove: true,
				charlotte: true,
				forced: true,
				trigger: { global: "damageSource" },
				filter(event, player) {
					return player.getStorage("dcsbyitou_effect").includes(event.source);
				},
				async content(event, trigger, player) {
					await player.draw();
				},
				intro: { content: "players" },
			},
		},
	},
};

export const translate = {
	dc_sb_hulie: "新杀谋胡烈",
	dc_sb_hulie_prefix: "新杀谋",
	dcsbchuanyu: "传舆",
	dcsbchuanyu_tag: "舆",
	dcsbchuanyu_info: "①每轮开始时，你可以交给一名角色一张牌，称为“舆”。②当“舆”因使用进入弃牌堆时，你可以将之交给本轮未获得过“舆”的一名角色，称为“舆”。③每轮结束时，你弃置所有“舆”，然后可以令本轮所有获得过“舆”的角色依次视为对你指定的一名角色使用一张无距离限制的【杀】。",
	dcsbyitou: "倚投",
	dcsbyitou_info: "其他角色的出牌阶段开始时，若其手牌数为全场最多，你可以将所有手牌交给其，直到本回合结束，当其造成伤害后，你摸一张牌。",
	"#dcsbchuanyu1": "传下去，钟会那厮已挖好了大坑！",
	"#dcsbchuanyu2": "再不动手，姓钟的就把咱们都埋了！",
	"#dcsbyitou1": "将军威震西土，某愿效犬马之劳！",
	"#dcsbyitou2": "雪中送炭？不如锦上添花！",
	"#dc_sb_hulie:die": "不曾想，竟死在蛮夷刀下！",
};

export const characterTitle = {
	dc_sb_hulie: "暗舆平叛",
};

export const rank = "b";

export const rarity = "epic";
