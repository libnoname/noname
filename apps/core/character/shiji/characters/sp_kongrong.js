import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_kongrong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinlirang", "xinmingshi"],
	},
};

export const skill = {
	//孔融
	xinlirang: {
		audio: "splirang",
		trigger: { global: "phaseDrawBegin2" },
		logTarget: "player",
		filter(event, player) {
			return !event.numFixed && event.player !== player && !player.hasMark("xinlirang");
		},
		prompt2: "获得一枚“谦”并令其多摸两张牌",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			player.addMark("xinlirang", 1);
			player.addTempSkill("xinlirang_gain");
		},
		marktext: "谦",
		intro: {
			name: "谦",
			content: "mark",
		},
		group: "xinlirang_skip",
		subSkill: {
			gain: {
				audio: "splirang",
				trigger: { global: "phaseDiscardEnd" },
				filter(event, player) {
					return event.player.hasHistory("lose", evt => evt.type === "discard" && evt.cards2.filterInD("d").length > 0 && evt.getParent("phaseDiscard") === event);
				},
				async cost(event, trigger, player) {
					const cards = trigger.player
						.getHistory("lose", evt => evt.type === "discard" && evt.getParent("phaseDiscard") === trigger)
						.flatMap(evt => evt.cards2.filterInD("d"))
						.toUniqued();
					const result = await player
						.chooseButton({
							createDialog: ["礼让：是否获得其中至多两张牌？", cards],
							selectButton: [1, 2],
							ai(button) {
								return get.value(button.link);
							},
						})
						.forResult();
					if (result?.bool && result.links?.length) {
						event.result = {
							bool: result.bool,
							cards: result.links,
						};
					}
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await player.gain({ cards: event.cards, animate: "gain2" });
				},
			},
			skip: {
				audio: "splirang",
				trigger: { player: "phaseBegin" },
				forced: true,
				filter(event, player) {
					return player.hasMark("xinlirang");
				},
				async content(event, trigger, player) {
					player.skip("phaseDraw");
					player.clearMark("xinlirang");
				},
			},
		},
	},
	xinmingshi: {
		audio: "spmingshi",
		trigger: { player: "damageEnd" },
		forced: true,
		logTarget: "source",
		filter(event, player) {
			return event.source && event.source.isIn() && player.hasMark("xinlirang") && event.source.hasCards("hej");
		},
		async content(event, trigger, player) {
			const result = await trigger.source
				.discardPlayerCard({
					target: trigger.source,
					position: "hej",
					forced: true,
					ai(card) {
						return (get.color(card.link) === get.event().color ? 4 : 0) - get.value(card.link);
					},
				})
				.set("color", get.attitude(trigger.source, player) > 0 ? "red" : "black")
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			const card = result.cards[0];
			if (get.color(card, trigger.source) === "red") {
				await player.recover();
				return;
			}
			if (get.position(card, true) === "d") {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		ai: {
			combo: "xinlirang",
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && target.hasMark("xinlirang")) {
						const cards = [card];
						if (card.cards && card.cards.length) {
							cards.addArray(card.cards);
						}
						if (ui.selected.cards.length) {
							cards.addArray(ui.selected.cards);
						}
						if (!player.countCards("he", current => !cards.includes(current))) {
							return;
						}
						if (!player.countCards("h", current => !cards.includes(current) && get.color(current) === "black" && get.value(current, player) < 6)) {
							return "zerotarget";
						}
						return 0.5;
					}
				},
			},
		},
	},
	spmingshi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		logTarget: "source",
		filter(event, player) {
			return event.source && player !== event.source && event.source.hasDiscardableCards(event.source, "he");
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			const { source } = trigger;
			if (source.countDiscardableCards(source, "he")) {
				await source.chooseToDiscard("he", true);
			}
		},
		ai: {
			threaten: 0.8,
			maixie: true,
			maixie_defend: true,
		},
	},
	splirang: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (const card of hs) {
				if (!lib.filter.cardDiscardable(card, player, "splirang")) {
					return false;
				}
			}
			return true;
		},
		filterCard: true,
		selectCard: -1,
		async content(event, trigger, player) {
			const cards = event.cards.filterInD("d");
			if (cards.length && player.hp > 0) {
				const result = await player
					.chooseButton({
						createDialog: ["将任意张牌交给一名其他角色", cards],
						selectButton: [1, Math.min(cards.length, player.hp)],
						ai(button) {
							return get.value(button.link);
						},
					})
					.forResult();
				if (result.bool && result.links?.length) {
					const cards2 = result.links;
					const result2 = await player
						.chooseTarget({
							prompt: `令一名角色获得${get.translation(event.cards)}`,
							filterTarget: lib.filter.notMe,
							forced: true,
							ai(target) {
								const player = get.player();
								let att = get.attitude(player, target);
								if (target.hasSkillTag("nogain")) {
									att /= 10;
								}
								if (target.hasJudge("lebu")) {
									att /= 5;
								}
								return att;
							},
						})
						.forResult();
					if (result2.targets?.length) {
						const target = result2.targets[0];
						player.line(target, "green");
						await target.gain({
							cards2,
							animate: "gain2",
						});
					}
				}
			}
			await player.draw();
		},
		ai: {
			order: 0.1,
			result: {
				player(player) {
					const hs = player.getCards("h");
					if (hs.length <= player.hp && game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && !current.hasJudge("lebu") && !current.hasSkillTag("nogain"))) {
						return 1;
					}
					if (get.value(hs, player) < 6) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	sp_kongrong_prefix: "手杀",
	xinlirang: "礼让",
	xinlirang_info: "①其他角色的摸牌阶段开始时，若你没有“谦”标记，则你可以获得一枚“谦”标记。若如此做，其额定摸牌数+2，且本回合的弃牌阶段结束时，你可以获得其弃置的至多两张牌。②准备阶段，若你有“谦”标记，则你跳过下个摸牌阶段并移除“谦”标记。",
	xinmingshi: "名仕",
	xinmingshi_info: "锁定技，当你受到伤害后，若你有“谦”标记，则伤害来源弃置其区域内的一张牌。若此牌为：黑色：你获得之。红色，你回复1点体力。",
	sp_kongrong: "手杀孔融",
	spmingshi: "名士",
	spmingshi_info: "锁定技，当你受到1点伤害后，伤害来源弃置一张牌。",
	splirang: "礼让",
	splirang_info: "出牌阶段限一次，你可以弃置所有手牌，然后将其中的至多X张牌交给一名其他角色（X为你的体力值），之后摸一张牌。",
	"#splirang1": "人之所至，礼之所及。",
	"#splirang2": "施之以礼，还之以德。",
	"#spmingshi1": "纵有强权在侧，亦不可失吾风骨。",
	"#spmingshi2": "黜邪崇正，何惧之有？",
	"#sp_kongrong:die": "不遵朝仪？诬害之词也！",
};

export const characterTitle = {
	sp_kongrong: "凛然重义",
};

export const rank = "c";

export const rarity = "junk";
