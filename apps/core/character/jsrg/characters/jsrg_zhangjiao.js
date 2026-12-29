import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangjiao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgxiangru", "jsrgwudao"],
	},
};

export const skill = {
	//张角
	jsrgxiangru: {
		trigger: { global: "damageBegin2" },
		filter(event, player) {
			if (event.player.hp + event.player.hujia > event.num) {
				return false;
			}
			const source = event.source;
			if (!source || !source.isIn()) {
				return false;
			}
			if (player !== event.player) {
				return event.player.isDamaged() && player !== source && player.countCards("he") > 1;
			}
			return game.hasPlayer(current => {
				return current !== source && current !== player && current.isDamaged() && current.countCards("he") >= 1;
			});
		},
		async cost(event, trigger, player) {
			const target = trigger.player,
				source = trigger.source;
			const targets = (
				target === player
					? game.filterPlayer(current => {
							return current !== source && current !== player && current.isDamaged() && current.countCards("he") >= 1;
						})
					: [player]
			).filter(current => current !== source && current !== target && current.countCards("he") >= 1);
			targets.sortBySeat();
			let cards = null,
				giver = null;
			const eventId = get.id(),
				send = (target, source, current, eventId, eventNum) => {
					lib.skill.jsrgxiangru.chooseTarget(target, source, current, eventId, eventNum);
					game.resume();
				},
				humans = targets.filter(current => current === game.me || current.isOnline()),
				locals = targets.slice(0);
			locals.removeArray(humans);
			//让读条不消失并显示读条
			event._global_waiting = true;
			let time = 10000;
			if (lib.configOL && lib.configOL.choose_timeout) {
				time = parseInt(lib.configOL.choose_timeout) * 1000;
			}
			targets.forEach(current => current.showTimer(time));
			//先处理人类玩家
			if (humans.length > 0) {
				const solve = function (resolve, reject) {
					return function (result, player) {
						if (result && result.bool && !cards) {
							resolve();
							giver = player;
							cards = result.cards;
						} else {
							reject();
						}
					};
				};
				await Promise.any(
					humans.map(current => {
						return new Promise((resolve, reject) => {
							if (current.isOnline()) {
								current.send(send, target, source, current, eventId, trigger.num);
								current.wait(solve(resolve, reject));
							} else {
								const next = lib.skill.jsrgxiangru.chooseTarget(target, source, current, eventId, trigger.num);
								const solver = solve(resolve, reject);
								if (_status.connectMode) {
									game.me.wait(solver);
								}
								return next.forResult().then(result => {
									if (_status.connectMode && !cards) {
										game.me.unwait(result, current);
									} else {
										solver(result, current);
									}
								});
							}
						});
					})
				).catch(() => {});
				game.broadcastAll("cancel", eventId);
			}
			//再处理单机的他人控制玩家/AI玩家
			if (!cards && locals.length > 0) {
				for (let current of locals) {
					if (cards) {
						continue;
					}
					const result = await lib.skill.jsrgxiangru.chooseTarget(target, source, current).forResult();
					if (result.bool) {
						giver = current;
						cards = result.cards;
					}
				}
			}
			//清除读条
			delete event._global_waiting;
			for (let i of targets) {
				i.hideTimer();
			}
			//处理结果
			if (cards) {
				event.result = {
					bool: true,
					targets: [player === target ? giver : target],
					cost_data: { cards, giver },
				};
				game.broadcastAll(result => console.log(result), event.result);
			}
		},
		async content(event, trigger, player) {
			const { giver, cards } = event.cost_data;
			await giver.give(cards, trigger.source);
			trigger.cancel();
		},
		chooseTarget(target, source, current, eventId, eventNum) {
			const goon = (() => {
				//资敌的代价太大，因此不到万不得已不给牌
				if (get.attitude(current, target) < 4) {
					return false;
				}
				if (current.countCards("hs", card => current.canSaveCard(card, target)) >= 1 - (target.hp + target.hujia - eventNum)) {
					return false;
				}
				if (target == get.zhu(current) || get.attitude(current, source) > 0) {
					return "长崎素世一般的恳求";
				}
				return "给点废牌算了";
			})();
			const next = current.chooseCard("he", 2);
			next.set("prompt", `是否对${get.translation(target)}发动【相濡】？`);
			next.set("prompt2", `选择交给${get.translation(source)}两张牌，然后防止${get.translation(target)}即将受到的致命伤害。`);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			next.set("ai", card => {
				if (goon) {
					if (goon.includes("长崎素世")) {
						return 20 - get.value(card);
					}
					return 5 - get.value(card);
				}
				return 0;
			});
			return next;
		},
	},
	jsrgwudao: {
		derivation: "jsrgjinglei",
		trigger: { global: "dying" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return player.countCards("h") === 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			await player.addSkills("jsrgjinglei");
		},
	},
	jsrgjinglei: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => !current.isMinHandcard() && current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "选择一名其他角色，令任意名手牌数之和小于其的角色各对其造成1点雷属性伤害", (card, player, target) => !target.isMinHandcard() && target != player)
				.set("ai", target => {
					//AI写的比较简单：不打队友，根据手牌数平方根酌情打牌多的
					const player = get.player();
					if (get.attitude(player, target) >= 0) {
						return false;
					}
					return get.damageEffect(target, player, player, "thunder") * Math.sqrt(target.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const maxmium = target.countCards("h");
			const next = player.chooseTarget(true, `选择任意名手牌数之和小于${maxmium}的角色`, [1, Infinity]);
			next.set("promptbar", "none");
			next.set("maxmium", maxmium);
			next.set("complexTarget", true);
			next.set("filterTarget", (card, player, targetx) => {
				const selected = ui.selected.targets,
					maxmium = get.event().maxmium;
				return (
					selected.reduce((p, c) => {
						return p + c.countCards("h");
					}, targetx.countCards("h")) < maxmium
				);
			});
			next.set("ai", target => {
				//谁手牌少就选谁，没啥要考虑的
				return 1 / (1 + target.countCards("h"));
			});
			const { targets: sources } = await next.forResult();
			sources.sortBySeat();
			player.line(sources, "thunder");
			for (let source of sources) {
				if (!source.isIn() || !target.isIn()) {
					continue;
				}
				await target.damage(source, "thunder");
			}
		},
	},
};

export const translate = {
	jsrg_zhangjiao: "衰张角",
	jsrg_zhangjiao_prefix: "衰",
	jsrgxiangru: "相濡",
	jsrgxiangru_info: "当一名已受伤的其他角色／你受到致命伤害时，你／已受伤的其他角色可以交给伤害来源两张牌，然后防止此伤害。",
	jsrgwudao: "悟道",
	jsrgwudao_info: `觉醒技，一名角色进入濒死状态时，若你没有手牌，则你加１点体力上限并回复１点体力，然后获得${get.poptip("jsrgjinglei")}。`,
	jsrgjinglei: "惊雷",
	jsrgjinglei_info: "准备阶段，你可以选择一名其他角色Ａ，然后选择任意名手牌数之和小于Ａ的角色，令这些角色依次对Ａ造成１点雷属性伤害。",
};

export const characterTitle = {
	jsrg_zhangjiao: "万蛾赴火",
};

export const rank = "bm";

export const rarity = "rare";
