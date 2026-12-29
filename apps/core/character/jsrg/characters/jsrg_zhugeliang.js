import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//合
	jsrg_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		names: "诸葛|亮",
		skills: ["jsrgwentian", "jsrgchushi", "jsrgyinlve"],
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//404诸葛亮
	jsrgwentian: {
		trigger: { player: ["phaseZhunbeiBegin", "phaseJudgeBegin", "phaseDrawBegin", "phaseUseBegin", "phaseDiscardBegin", "phaseJieshuBegin"] },
		usable: 1,
		prompt2: "观看牌堆顶的五张牌，将其中一张交给其他角色，并将其余牌置于牌堆顶或牌堆底",
		group: "jsrgwentian_viewas",
		async content(event, trigger, player) {
			const cards = get.cards(5);
			await game.cardsGotoOrdering(cards);
			if (game.hasPlayer(current => current != player)) {
				const result = await player.chooseButton(["问天：将一张牌交给一名其他角色", cards], true).forResult();
				if (result.bool) {
					const result2 = await player
						.chooseTarget(`将${get.translation(result.links)}交给一名其他角色`, lib.filter.notMe, true)
						.set("ai", target => {
							return get.attitude(get.player(), target);
						})
						.forResult();
					if (result2.bool) {
						cards.removeArray(result.links);
						const target = result2.targets[0];
						player.line(target, "green");
						await target.gain(result.links, "gain2").set("giver", player);
					}
				}
			}
			const next = player.chooseToMove("allowChooseAll");
			next.set("list", [["牌堆顶", cards.filterInD()], ["牌堆底"]]);
			next.set("prompt", "问天：点击或拖动将牌移动到牌堆顶或牌堆底");
			next.processAI = list => {
				const cards = list[0][1],
					player = _status.event.player;
				const top = [];
				const judges = player.getCards("j");
				let stopped = false;
				if (!player.hasWuxie()) {
					for (let i = 0; i < judges.length; i++) {
						const judge = get.judge(judges[i]);
						cards.sort((a, b) => judge(b) - judge(a));
						if (judge(cards[0]) < 0) {
							stopped = true;
							break;
						} else {
							top.unshift(cards.shift());
						}
					}
				}
				let bottom;
				if (!stopped) {
					cards.sort((a, b) => get.value(b, player) - get.value(a, player));
					while (cards.length) {
						if (get.value(cards[0], player) <= 5) {
							break;
						}
						top.unshift(cards.shift());
					}
				}
				bottom = cards;
				return [top, bottom];
			};
			const { moved } = await next.forResult();
			const top = moved[0];
			const bottom = moved[1];
			top.reverse();
			game.cardsGotoPile(top.concat(bottom), ["top_cards", top], (event, card) => {
				if (event.top_cards.includes(card)) {
					return ui.cardPile.firstChild;
				}
				return null;
			});
			player.popup(get.cnNumber(top.length) + "上" + get.cnNumber(bottom.length) + "下");
			game.log(player, "将" + get.cnNumber(top.length) + "张牌置于牌堆顶");
			await game.delayx();
		},
		subSkill: {
			viewas: {
				audio: "jsrgwentian",
				enable: "chooseToUse",
				filter(event, player) {
					for (const name of ["wuxie", "huogong"]) {
						if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
							return true;
						}
					}
					return false;
				},
				hiddenCard(player, name) {
					if (player.isTempBanned("jsrgwentian")) {
						return false;
					}
					return name == "wuxie";
				},
				viewAs(cards, player) {
					const event = get.event(),
						filter = event._backup.filterCard;
					for (const name of ["wuxie", "huogong"]) {
						if (filter(get.autoViewAs({ name }, "unsure"), player, event)) {
							return { name };
						}
					}
					return null;
				},
				filterCard: () => false,
				selectCard: -1,
				prompt() {
					const player = get.player();
					const event = get.event(),
						filter = event._backup.filterCard;
					let str = "将牌堆顶的牌当【";
					for (const name of ["wuxie", "huogong"]) {
						if (filter({ name }, player, event)) {
							str += get.translation(name);
							break;
						}
					}
					str += "】使用";
					return str;
				},
				log: false,
				async precontent(event, trigger, player) {
					player.logSkill("jsrgwentian");
					const cards = get.cards();
					const name = event.result.card?.name;
					event.result.card = get.autoViewAs({ name }, cards);
					event.result.cards = cards;
					game.cardsGotoOrdering(cards);
					const color = name == "wuxie" ? "black" : "red";
					if (get.color(cards, false) != color) {
						player.tempBanSkill("jsrgwentian", "roundStart");
					}
				},
			},
		},
	},
	jsrgchushi: {
		available(mode) {
			return mode == "identity" || (mode == "versus" && (_status.mode == "four" || _status.mode == "guandu"));
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const zhu = get.zhu(player);
			if (!zhu || !zhu.isZhu2() || !zhu.isIn() || !zhu.countCards("h")) {
				return false;
			}
			return !player.isZhu2() && player.countCards("h");
		},
		async content(event, trigger, player) {
			const next = player
				.chooseToDebate(
					game.filterPlayer(current => {
						return (current == player || current.isZhu2()) && current.countCards("h");
					})
				)
				.set("callback", async event => {
					const result = event.debateResult;
					if (result.bool && result.opinion) {
						const { opinion, targets } = result;
						if (!["red", "black"].includes(opinion)) {
							return;
						}
						targets.sortBySeat();
						if (opinion == "red") {
							do {
								for (const current of targets) {
									await current.draw();
								}
							} while (
								targets
									.map(current => {
										return current.countCards("h");
									})
									.reduce((p, c) => {
										return p + c;
									}, 0) < 7
							);
						} else {
							player.addMark("jsrgchushi_add", 1, false);
							player.addTempSkill("jsrgchushi_add", "roundStart");
						}
					}
				});
			if (get.attitude(get.zhu(player), player) > 0) {
				//听话的主公应该忠臣给啥你亮啥
				next.set("ai", card => {
					const target = get.zhu(player),
						history = target.getHistory("gain", evt => evt.getParent("jsrgwentian", true)?.player == player);
					if (history.length && get.color(card) == get.color(history[0].cards[0])) {
						return 2 + Math.random();
					}
					return Math.random();
				});
			}
			await next;
		},
		ai: {
			order(item, player) {
				if (!player) {
					player = get.player();
				}
				const target = get.zhu(player);
				if (!target) {
					return 0.1;
				}
				if (get.attitude(player, target) <= 0) {
					return 0.1;
				}
				const history = target.getHistory("gain", evt => evt.getParent("jsrgwentian", true)?.player == player);
				if (!history.length) {
					return 5;
				}
				if (get.color(history[0].cards[0]) == "red") {
					return 1;
				}
				return 11;
			},
			result: {
				player(player) {
					const target = get.zhu(player);
					if (!target) {
						return 0;
					}
					return get.attitude(player, target);
				},
			},
		},
		subSkill: {
			add: {
				audio: "jsrgchushi",
				trigger: { source: "damageBegin1" },
				filter(event) {
					return event.hasNature("linked");
				},
				forced: true,
				charlotte: true,
				onremove: true,
				async content(_, trigger, player) {
					trigger.num += player.countMark("jsrgchushi_add");
				},
				ai: {
					damageBonus: true,
					skillTagFilter(player, tag, arg) {
						if (tag === "damageBonus") {
							return arg && arg.card && game.hasNature(arg.card, "linked");
						}
					},
				},
				intro: {
					content: "造成的属性伤害+#",
				},
			},
		},
	},
	jsrgyinlve: {
		trigger: {
			global: "damageBegin4",
		},
		filter(event, player) {
			return event.player.isIn() && ["fire", "thunder"].some(n => !player.getStorage("jsrgyinlve_used").includes(n) && event.hasNature(n));
		},
		check(event, player) {
			if (get.damageEffect(event.player, event.source, player, get.natureList(event.nature)) < -5) {
				return true;
			}
			return false;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.cancel();
			const natures = ["fire", "thunder"];
			let index;
			if (natures.every(n => !player.getStorage("jsrgyinlve_used").includes(n) && trigger.hasNature(n))) {
				const result = await player.chooseControl(["摸牌阶段", "弃牌阶段"]).set("prompt", "请选择要新回合内仅有的阶段").forResult();
				index = result.index;
			} else {
				index = [0, 1].find(i => !player.getStorage("jsrgyinlve_used").includes(natures[i]) && trigger.hasNature(natures[i]));
			}
			player.addTempSkill("jsrgyinlve_used", "roundStart");
			player.markAuto("jsrgyinlve_used", natures[index]);
			player.insertPhase().set("phaseList", [["phaseDraw", "phaseDiscard"][index]]);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	//江山如故·合
	jsrg_zhugeliang: "梦诸葛亮",
	jsrg_zhugeliang_prefix: "梦",
	jsrgwentian: "问天",
	jsrgwentian_info: `①你可以将牌堆顶的牌当【无懈可击】/【火攻】使用，若此牌不为黑色/红色，本轮此技能失效。②每回合限一次。你的一个阶段开始时，你可以观看牌堆顶的五张牌，然后将其中一张牌交给一名其他角色，将其余牌以任意顺序置于牌堆顶或牌堆底。`,
	jsrgchushi: "出师",
	jsrgchushi_info: "出牌阶段限一次。若你不为主公，你可以与主公议事。若结果为：红色，你与其各摸一张牌，若你与其手牌数之和小于7，重复此流程；黑色，当你于本轮内造成属性伤害时，此伤害+1。",
	jsrgyinlve: "隐略",
	jsrgyinlve_info: "每轮各限一次。当一名角色受到火焰/雷电伤害时，你可以防止此伤害，然后于当前回合结束后执行一个只有摸牌/弃牌阶段的回合。",
};

export const characterTitle = {
	jsrg_zhugeliang: "炎汉忠魂",
};

export const characterIntro = {
	jsrg_zhugeliang: "建兴六年春，汉丞相诸葛亮使赵云、邓芝为先锋，马谡为副将拒箕谷，牵制曹真主力。自率三十万大军攻祁山，三郡叛魏应亮，关中响震。曹叡命张郃拒亮，亮使定军山降将姜维与郃战于街亭，张郃久攻不下。后曹真强攻赵云军，赵云死战，坚守箕谷，马谡、邓芝当场战死忠勇殉国。……既克张郃，曹真溃逃，曹叡弃守长安，迁都邺城。十月，司马懿击退孙权，回援曹真。而后三年，丞相所到之处，无不望风而降，皆箪食壶浆，以迎汉军。尽收豫、徐、兖、并之地，建兴十年春，司马懿父子三人死于诸葛武侯火计，同年，孙权上表称臣，至此四海清平，大汉一统。而后诸葛亮荐蒋琬为丞相，姜维为大将军，自回隆中归隐，后主挽留再三，皆不受。魏延亦辞官相随，侍奉左右。后主时有不决之事，便往隆中拜访相父，均未得面，童子答曰外出云游，遗数锦囊，拆而视之，皆治国之良策也。",
};

export const rank = "c";

export const rarity = "rare";
