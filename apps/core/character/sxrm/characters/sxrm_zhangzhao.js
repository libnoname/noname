import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_zhangzhao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["sxrmxiezhong", "sxrmqishi"],
	},
};

export const skill = {
	//嗔张昭
	sxrmxiezhong: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const num = Math.ceil(game.countPlayer() / 2);
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget: num,
					ai(target) {
						const player = get.player();
						let val;
						if (get.attitude(player, target) > 0) {
							val = 3;
							if (target.countCards("h") <= 3 && target.hp <= 3) {
								val = -1;
							} else if (target.hp >= 5) {
								val = 5;
							}
						} else {
							val = 2;
							if (target.countCards("h") <= 3 && target.hp <= 3) {
								val = 4;
							} else if (target.countCards("h") >= 6 || target.hp >= 5) {
								val = -1;
							}
						}
						return val;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const choiceMap = new Map();
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				if (!lib.skill.sxrmxiezhong.canUseSha(target)) {
					choiceMap.set(target, 0);
				} else {
					let result = await target
						.chooseControl({
							prompt: "挟众：请选择一项",
							choiceList: ["摸两张牌并失去1点体力", "将两张牌当【杀】使用"],
							ai() {
								const player = get.player();
								if (player.hp <= 2) {
									return 1;
								}
								if (player.countCards("he") <= 3) {
									return 0;
								}
								return player.getUseValue(get.autoViewAs({ name: "sha", isCard: true })) > 1 ? 1 : 0;
							},
						})
						.forResult();
					if (typeof result.index == "number") {
						choiceMap.set(target, result.index);
					}
				}
			}
			if (!choiceMap.size) {
				return;
			}
			const count1 = Array.from(choiceMap.values()).filter(index => index == 0).length;
			const count2 = choiceMap.size - count1;
			for (const [target, index] of choiceMap) {
				if (!target.isIn()) {
					continue;
				}
				target.popup(index === 0 ? "降" : "战");
				if (index == 0) {
					await target.draw(2);
					await target.loseHp();
				} else {
					if (!lib.skill.sxrmxiezhong.canUseSha(target)) {
						continue;
					}
					const next = target.chooseToUse();
					next.set("_backupevent", "sxrmxiezhong_backup");
					next.set("openskilldialog", `###挟众###请将两张牌当作【杀】使用`);
					next.backup("sxrmxiezhong_backup");
					next.set("norestore", true);
					next.set("custom", {
						add: {},
						replace: { window() {} },
					});
					next.set("forced", true);
					next.set("addCount", false);
					await next;
				}
			}
			if (count1 === count2 || !game.hasPlayer(target => !targets.includes(target))) {
				return;
			}
			const num = count1 > count2 ? 0 : 1;
			const result = await player
				.chooseTarget({
					prompt: `挟众：请选择一名角色，令其执行两次“${num == 0 ? "摸两张牌并失去1点体力" : "将两张牌当【杀】使用"}”`,
					filterTarget(card, player, target) {
						const { targets } = get.event();
						return !targets?.includes(target);
					},
					ai(target) {
						const player = get.player();
						const att = get.attitude(player, target);
						const { num } = get.event();
						let val;
						if (att > 0) {
							val = 1;
							if (target.hp >= 6 && num === 0) {
								val = 3;
							}
							if (target.countCards("he") === 1 && num === 1) {
								val = 6;
							}
						} else {
							val = 2;
							if (target.hp <= 1 && num === 0) {
								val = 5;
							} else if (target.countCards("he") <= 4 && target.countCards("he") > 1 && num === 1) {
								val = 4;
							}
							if (target.countCards("he") === 1 && num === 1) {
								val = 0.5;
							}
						}
						return val;
					},
				})
				.set("num", num)
				.set("targets", targets)
				.forResult();
			if (!result?.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(target);
			for (let i = 0; i < 2; i++) {
				if (num == 0) {
					await target.draw(2);
					await target.loseHp();
				} else {
					if (!lib.skill.sxrmxiezhong.canUseSha(target)) {
						continue;
					}
					const next = target.chooseToUse();
					next.set("_backupevent", "sxrmxiezhong_backup");
					next.set("openskilldialog", `###挟众###请将两张牌当作【杀】使用`);
					next.backup("sxrmxiezhong_backup");
					next.set("norestore", true);
					next.set("custom", {
						add: {},
						replace: { window() {} },
					});
					next.set("forced", true);
					next.set("addCount", false);
					await next;
				}
			}
		},
		canUseSha(player) {
			let cards = player.getCards("hes");
			if (cards.length < 2) {
				return false;
			}
			for (let i = 0; i < cards.length - 1; i++) {
				for (let j = i + 1; j < cards.length; j++) {
					const sha = get.autoViewAs({ name: "sha" }, [cards[i], cards[j]]);
					if (player.hasUseTarget(sha, void 0, false)) {
						return true;
					}
				}
			}
			return false;
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				viewAs: { name: "sha" },
				selectCard: 2,
				position: "hes",
				log: false,
				ai1(card) {
					return 6 - get.value(card);
				},
			},
		},
	},
	sxrmqishi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		locked(skill, player) {
			if (!player?.storage?.sxrmqishi) {
				return false;
			}
			return true;
		},
		qidingSkill(skill, player) {
			if (!player?.storage?.sxrmqishi) {
				return true;
			}
			return false;
		},
		getCards(player) {
			let cards = [];
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name == "lose" && evt.player != player && evt.position === ui.discardPile) {
					cards.addArray(evt.cards);
				} else if (evt.name == "cardsDiscard") {
					for (const current of game.filterPlayer2()) {
						if (current != player) {
							cards.addArray(evt.getd(current, "cards2"));
						}
					}
				}
			});
			cards = cards.filterInD("d").flat().unique();
			return cards;
		},
		filter(event, player) {
			return get.info("sxrmqishi").getCards(player).length > 0;
		},
		async cost(event, trigger, player) {
			const forced = Boolean(player.storage[event.skill]);
			const cards = get.info(event.skill).getCards(player);
			const result = await player
				.chooseButton({
					createDialog: [`${!forced ? get.prompt2(event.skill) : "###乞施###<div class='text center'>获得本回合其他角色进入弃牌堆的至多五张牌，然后你跳过下个摸牌阶段</div>"}`, cards],
					selectButton: [1, 5],
					allowChooseAll: true,
					forced,
					ai(button) {
						const { cards } = get.event();
						if (cards.length < 4) {
							return -1;
						}
						return get.value(button.link);
					},
				})
				.set("cards", cards)
				.forResult();
			event.result = {
				bool: result.bool,
				cards: result.links,
			};
		},
		async content(event, trigger, player) {
			player.awakenQidingSkill(event.name);
			const { cards } = event;
			player.gain({
				cards,
				animate: "gain2",
			});
			player.skip("phaseDraw");
			player.addTempSkill(event.name + "_mark", { player: "phaseDrawSkipped" });
		},
		mark: true,
		intro: { content: "qidingSkill" },
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				marktext: "饿",
				intro: { content: "跳过下个摸牌阶段" },
			},
		},
	},
};

export const translate = {
	sxrm_zhangzhao: "嗔张昭",
	sxrm_zhangzhao_prefix: "嗔",
	sxrmxiezhong: "挟众",
	sxrmxiezhong_info: "准备阶段，你可令场上半数角色（向上取整）依次选择并执行一项：1.摸两张牌，失去 1 点体力；2.将两张牌当【杀】使用。然后你可以令另一名角色执行两次被选择较多的一项。",
	sxrmqishi: "乞施",
	sxrmqishi_info: `${get.poptip("sxrm_qidingSkill")}。结束阶段，你可以获得本回合其他角色进入弃牌堆的至多五张牌，然后你跳过下个摸牌阶段。`,
};

export const dynamicTranslate = {
	sxrmqishi(player, skill) {
		const bool = player.getStorage(skill, false);
		let type = !bool ? get.poptip("sxrm_qidingSkill") : "锁定技";
		let forced = !bool ? "可以" : "";
		return `${type}。结束阶段，你${forced}获得本回合其他角色进入弃牌堆的至多五张牌，然后你跳过下个摸牌阶段。`;
	},
};

export const characterTitle = {
	sxrm_zhangzhao: "迂儒",
};

export const rank = "a";

export const rarity = "epic";
