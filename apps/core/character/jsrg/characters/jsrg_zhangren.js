import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangren: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgfuni", "jsrgchuanxin"],
	},
};

export const skill = {
	//张任
	jsrgfuni: {
		trigger: { global: "roundStart" },
		group: ["jsrgfuni_unlimit", "jsrgfuni_zero"],
		forced: true,
		direct: true,
		async content(event, trigger, player) {
			const count = Math.ceil(game.countPlayer() / 2);
			let result = await player
				.chooseTarget(`伏匿：请选择至多${get.cnNumber(count)}名角色`, `令这些角色获得共计${get.cnNumber(count)}张【影】`, true, [1, count])
				.set("ai", target => {
					return get.attitude(get.player(), target) + get.event().getRand(target.playerid);
				})
				.forResult();
			if (result?.bool) {
				const targets = result.targets.slice().sortBySeat(_status.currentPhase);
				player.logSkill("jsrgfuni", targets);
				const num = count / targets.length;
				if (num == 1 || num == count) {
					result = {
						bool: true,
						links: targets.map(current => {
							return `${num}|${current.playerid}`;
						}),
					};
				} else {
					let dialog = ["伏匿：选择每名角色要获得的【影】数"];
					let len = count - targets.length + 1;
					for (let target of targets) {
						dialog.addArray([
							`<div class="text center">${get.translation(target)}</div>`,
							[
								Array.from({ length: len }).map((_, i) => {
									return [`${i + 1}|${target.playerid}`, get.cnNumber(i + 1, true)];
								}),
								"tdnodes",
							],
						]);
					}
					result = await player
						.chooseButton(dialog, true)
						.set("filterButton", button => {
							let total = 0,
								info = button.link.split("|");
							let numFix = 0;
							for (let buttonx of ui.selected.buttons) {
								let infox = buttonx.link.split("|");
								let num = parseInt(infox[0]);
								total += num;
								if (infox[1] == info[1]) {
									numFix = num;
								}
							}
							return total + parseInt(info[0]) - numFix <= get.event().count;
						})
						.set("count", count)
						.set("filterOk", () => {
							let total = 0;
							for (let buttonx of ui.selected.buttons) {
								total += parseInt(buttonx.link.split("|")[0]);
							}
							return total == get.event().count;
						})
						.set("selectButton", () => {
							return [get.event().len, Math.max(get.event().len, ui.selected.buttons.length) + 1];
						})
						.set("len", targets.length)
						.set("custom", {
							add: {},
							replace: {
								button(button) {
									if (!_status.event.isMine()) {
										return;
									}
									if (button.classList.contains("selectable") == false) {
										return;
									}
									if (button.classList.contains("selected")) {
										ui.selected.buttons.remove(button);
										button.classList.remove("selected");
										if (_status.multitarget || _status.event.complexSelect) {
											game.uncheck();
											game.check();
										}
									} else {
										let current = button.parentNode.querySelector(".selected");
										if (current) {
											ui.selected.buttons.remove(current);
											current.classList.remove("selected");
										}
										button.classList.add("selected");
										ui.selected.buttons.add(button);
									}
									game.check();
								},
							},
						})
						.set("processAI", () => {
							return get.event().aiResult;
						})
						.set(
							"aiResult",
							(() => {
								let result = targets.map(i => {
									return [i == player ? 2 : 1, i.playerid];
								});
								let rest = count - targets.length - 1;
								while (rest--) {
									result[Math.floor(Math.random() * result.length)][0]++;
								}
								return {
									bool: true,
									links: result.map(i => `${i[0]}|${i[1]}`),
								};
							})()
						)
						.forResult();
				}
				if (result?.bool) {
					let links = result.links;
					let list = [];
					for (let link of links) {
						let info = link.split("|");
						let id = info[1];
						let target = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
						player.line(target);
						let yings = lib.card.ying.getYing(parseInt(info[0]));
						list.push([target, yings]);
						game.log(target, "获得了", yings);
					}
					await game
						.loseAsync({
							gain_list: list,
							animate: "gain2",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
		subSkill: {
			zero: {
				priority: Infinity,
				mod: {
					attackRange: () => 0,
				},
			},
			unlimit: {
				audio: "jsrgfuni",
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter"],
				},
				filter(event, player) {
					return event.getd().some(i => get.name(i, false) == "ying");
				},
				forced: true,
				async content(event, trigger, player) {
					player.addTempSkill("jsrgfuni_buff");
				},
			},
			buff: {
				charlotte: true,
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
				mark: true,
				intro: {
					content: "使用牌无距离限制且不能被响应",
				},
				mod: {
					targetInRange: () => true,
				},
			},
		},
		ai: {
			expose: 0.15,
			halfneg: true,
		},
	},
	jsrgchuanxin: {
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return (
				player.countCards("hes") &&
				game.hasPlayer(current =>
					player.canUse(
						{
							name: "sha",
							storage: { jsrgchuanxin: true },
						},
						current
					)
				)
			);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.set("openskilldialog", `###${get.prompt("jsrgchuanxin")}###将一张牌当【杀】使用，且当一名角色受到此【杀】伤害时，此伤害+X（X为其本回合回复过的体力值）。`);
			next.set("norestore", true);
			next.set("_backupevent", "jsrgchuanxin_backup");
			next.set("addCount", false);
			next.set("logSkill", "jsrgchuanxin");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("jsrgchuanxin_backup");
			await next;
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				viewAs: {
					name: "sha",
					storage: { jsrgchuanxin: true },
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					let player = get.player();
					let maxVal = 5.5;
					if (get.name(card, false) == "ying" && player.hasSkill("jsrgchuanxin")) {
						maxVal -= 3;
					}
					return maxVal - get.value(card);
				},
				log: false,
				async precontent(event, trigger, player) {
					player.addTempSkill("jsrgchuanxin_add");
				},
			},
			add: {
				trigger: { global: "damageBegin3" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.jsrgchuanxin) {
						return false;
					}
					if (event.getParent().type != "card") {
						return false;
					}
					return game.hasGlobalHistory("changeHp", evt => {
						return evt.getParent().name == "recover" && evt.player == event.player;
					});
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					const num = game
						.getGlobalHistory("changeHp", evt => evt.getParent().name == "recover" && evt.player == trigger.player)
						.map(evt => evt.num)
						.reduce((p, c) => p + c, 0);
					trigger.num += num;
					game.log(trigger.card, "的伤害+" + num);
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhangren: "转张任",
	jsrg_zhangren_prefix: "转",
	jsrgfuni: "伏匿",
	jsrgfuni_info: "锁定技。①你的攻击范围终值为0。②每轮开始时，你令任意名角色获得共计X张【影】（X为存活角色数的一半，向上取整）。③当有牌进入弃牌堆后，若其中有【影】，你于本回合使用牌无距离限制且不能被响应。",
	jsrgchuanxin: "穿心",
	jsrgchuanxin_info: "一名角色的结束阶段，你可以将一张牌当【杀】使用。当一名角色受到渠道为此【杀】的伤害时，此伤害+Y（Y为其本回合回复过的体力值）。",
};

export const characterTitle = {
	jsrg_zhangren: "索命神射",
};

export const rank = "c";

export const rarity = "rare";
