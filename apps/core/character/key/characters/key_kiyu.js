import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kiyu: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kiyu_yuling", "kiyu_rexianyu"],
		names: "天宫|希优",
	},
};

export const skill = {
	//天宫希优
	kiyu_yuling: {
		mod: {
			targetEnabled(card) {
				let info = get.info(card);
				if (!info || (info.type != "trick" && info.type != "delay")) {
					return;
				}
				if (info.range) {
					return false;
				}
			},
		},
		trigger: { target: "useCardToTargeted" },
		forced: true,
		charlotte: true,
		filter(event, player) {
			return event.card.name == "sha" && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.chooseToDiscard("he", true, get.distance(trigger.player, player));
		},
		ai: {
			threaten: 0.7,
			effect: {
				target_use(card, player, target, current) {
					if (card.name == "sha") {
						return 0.7;
					}
				},
			},
		},
	},
	kiyu_rexianyu: {
		trigger: { player: "phaseUseEnd" },
		charlotte: true,
		filter(event, player) {
			return (
				!player.hasSkill("kiyu_rexianyu_round", null, null, false) &&
				player.hasHistory("useCard", function (evt) {
					let type = get.type(evt.card);
					if (type != "basic" && type != "trick") {
						return false;
					}
					return evt.getParent("phaseUse") == event;
				})
			);
		},
		async cost(event, trigger, player) {
			const history = player.getHistory("useCard", function (evt) {
				let type = get.type(evt.card);
				if (type != "basic" && type != "trick") {
					return false;
				}
				return evt.getParent("phaseUse") == trigger;
			});
			const list = [];
			for (let i = 0; i < Math.min(history.length, 3); i++) {
				let card = history[i].card;
				list.push({ name: card.name, isCard: true });
				if (card.nature) {
					list[i].nature = card.nature;
				}
			}
			const result = await player
				.chooseTarget(get.prompt(event.skill), "将以下使用结果告知于一名其他角色：" + get.translation(list), function (card, player, target) {
					return target != player && !target.hasSkill("kiyu_rexianyu_lastrun", null, null, false);
				})
				.set("ai", target => {
					return get.attitude(_status.event.player, target) * get.threaten(target) * Math.sqrt(1 + target.countCards("h")) * (target.isTurnedOver() || target.hasJudge("lebu") ? 0.1 : 1);
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: result.bool,
					targets: result.targets,
					cost_data: { list },
				};
			}
		},
		async content(event, trigger, player) {
			player.addTempSkill("kiyu_rexianyu_round", "roundStart");
			const tabito = event.targets[0];
			tabito.storage.kiyu_rexianyu_lastrun = event.cost_data.list;
			tabito.storage.amamiya_kiyu = player;
			tabito.addTempSkill("kiyu_rexianyu_lastrun", {
				player: ["phaseUseAfter"],
				global: ["roundStart"],
			});
			await game.delayx();
		},
		subSkill: {
			round: { charlotte: true },
			lastrun: {
				enable: "chooseToUse",
				onChooseToUse(event) {
					if (!game.online && event.type == "phase") {
						let evtx = event.getParent();
						let num = event.player.getHistory("useCard", function (evt) {
							return evt.getParent("phaseUse") == evtx;
						}).length;
						event.set("rexianyu_num", num);
					}
				},
				filter(event, player) {
					if (!player.countCards("hs")) {
						return false;
					}
					let num = event.rexianyu_num,
						list = player.storage.kiyu_rexianyu_lastrun;
					if (!Array.isArray(list) || typeof num != "number" || list.length <= num) {
						return false;
					}
					let card = get.copy(list[num]);
					delete card.isCard;
					card = get.autoViewAs(card, "unsure");
					if (event.filterCard(card, player, event)) {
						return true;
					}
					return false;
				},
				onremove: true,
				viewAs(cards, player) {
					let num = _status.event.rexianyu_num,
						list = player.storage.kiyu_rexianyu_lastrun;
					if (!Array.isArray(list) || typeof num != "number" || list.length <= num) {
						return { name: "sha" };
					}
					let card = get.copy(list[num]);
					delete card.isCard;
					return card;
				},
				prompt() {
					const player = _status.event.player;
					let num = _status.event.rexianyu_num,
						list = player.storage.kiyu_rexianyu_lastrun;
					if (!Array.isArray(list) || typeof num != "number" || list.length <= num) {
						return "无可用牌";
					}
					let card = list[num];
					let str = "将一张牌当做" + get.translation(card);
					let kiyu = player.storage.amamiya_kiyu;
					if (kiyu && kiyu.isAlive()) {
						str += "；然后" + get.translation(kiyu) + "摸一张牌，且你本回合的手牌上限+1";
					}
					return str;
				},
				filterCard: true,
				position: "h",
				popname: true,
				check(card) {
					let player = _status.event.player;
					let num = _status.event.rexianyu_num,
						list = player.storage.kiyu_rexianyu_lastrun;
					return player.getUseValue(list[num], null, true) - player.getUseValue(card, null, true);
				},
				group: "kiyu_rexianyu_earthbound",
				mark: true,
				intro: { content: "已记录：$" },
				ai: {
					order: 12,
					result: {
						player(player) {
							let lunarq = player.storage.amamiya_kiyu;
							if (lunarq && get.attitude(player, lunarq) <= 0) {
								return -1;
							}
							return 1;
						},
					},
				},
			},
			earthbound: {
				trigger: { player: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (event.skill != "kiyu_rexianyu_lastrun") {
						return false;
					}
					let lunarq = player.storage.amamiya_kiyu;
					return get.itemtype(lunarq) == "player" && lunarq.isAlive();
				},
				async content(event, trigger, player) {
					const lunarq = player.storage.amamiya_kiyu;
					player.addTempSkill("kiyu_rexianyu_wolf");
					player.addMark("kiyu_rexianyu_wolf", 1, false);
					await lunarq.draw();
				},
			},
			wolf: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("kiyu_rexianyu_wolf");
					},
				},
				markimage: "image/card/handcard.png",
				intro: { content: "手牌上限+#" },
			},
		},
	},
};

export const translate = {
	key_kiyu: "露娜Ｑ",
	kiyu_yuling: "玉灵",
	kiyu_yuling_info: "异能技，你不是有距离限制的锦囊牌的合法目标；你成为【杀】的目标后，使用者需弃置X张牌（X为其至你的距离）。",
	kiyu_yuling_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	kiyu_rexianyu: "先预",
	kiyu_rexianyu_info: "异能技，每轮限一次。出牌阶段结束时，你可以选择一名其他角色。该角色于下个出牌阶段内使用第X张牌时，其可以将一张牌当做你本阶段内使用的第X张基本牌或普通锦囊牌使用（X至多为3）；若如此做，你摸一张牌，且其本回合的手牌上限+1。",
	kiyu_rexianyu_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "ap";

export const rarity = "legend";
