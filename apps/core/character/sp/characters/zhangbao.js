import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangbao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rezhoufu", "reyingbing"],
	},
};

export const skill = {
	rezhoufu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: true,
		filterTarget(card, player, target) {
			return target != player && !target.getExpansions("rezhoufu_judge").length;
		},
		check(card) {
			return 6 - get.value(card);
		},
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			target.addToExpansion({ cards, source: player, animate: "give", gaintag: ["rezhoufu_judge"] });
			target.addSkill("rezhoufu_judge");
		},
		ai: {
			order: 1,
			result: {
				target: -1,
			},
		},
		group: ["rezhoufu_losehp"],
		subSkill: {
			judge: {
				audio: "rezhoufu",
				init: player => {
					player.storage.rezhoufu_judge_markcount = 0;
				},
				onremove: player => {
					delete player.storage.rezhoufu_judge_markcount;
					let cards = player.getExpansions("rezhoufu_judge");
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
				},
				intro: {
					content: "expansion",
				},
				trigger: { player: "judgeBefore" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !event.directresult && player.getExpansions("rezhoufu_judge").length;
				},
				async content(event, trigger, player) {
					trigger.directresult = player.getExpansions("rezhoufu_judge")[0];
					player.storage.rezhoufu_judge_markcount = 0;
				},
			},
			losehp: {
				audio: "rezhoufu",
				trigger: { global: "phaseEnd" },
				forced: true,
				filter(event, player) {
					return game.hasPlayer(function (current) {
						return current.hasHistory("lose", function (evt) {
							if (!evt || !evt.xs || !evt.xs.length) {
								return false;
							}
							for (var i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("rezhoufu_judge")) {
									return true;
								}
							}
							return false;
						});
					});
				},
				logTarget(current) {
					return game
						.filterPlayer(function (current) {
							return current.hasHistory("lose", function (evt) {
								if (!evt || !evt.xs || !evt.xs.length) {
									return false;
								}
								for (var i in evt.gaintag_map) {
									if (evt.gaintag_map[i].includes("rezhoufu_judge")) {
										return true;
									}
								}
								return false;
							});
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const targets = game
						.filterPlayer(current => {
							return current.hasHistory("lose", evt => {
								if (!evt || !evt.xs || !evt.xs.length) {
									return false;
								}
								for (const i in evt.gaintag_map) {
									if (evt.gaintag_map[i].includes("rezhoufu_judge")) {
										return true;
									}
								}
								return false;
							});
						})
						.sortBySeat();
					while (targets.length) {
						targets.shift().loseHp();
					}
				},
			},
		},
	},
	reyingbing: {
		audio: 2,
		trigger: { global: "useCard" },
		forced: true,
		filter(event, player) {
			var cards = event.player.getExpansions("rezhoufu_judge");
			return cards.length && get.color(cards[0]) == get.color(event.card);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
			trigger.player.storage.rezhoufu_judge_markcount++;
			if (trigger.player.storage.rezhoufu_judge_markcount >= 2) {
				const cards = trigger.player.getExpansions("rezhoufu_judge");
				const next = player.gain(cards, trigger.player, "give", "bySelf");
				trigger.player.removeSkill("rezhoufu_judge");
				await next;
			} else {
				trigger.player.markSkill("rezhoufu_judge");
			}
		},
		ai: {
			combo: "rezhoufu",
		},
	},
	kuiwei: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			if (player.isTurnedOver()) {
				return true;
			}
			var num = game.countPlayer(function (current) {
				return current.getEquip(1);
			});
			return num > 1;
		},
		async content(event, trigger, player) {
			await player.turnOver();
			const num = game.countPlayer(function (current) {
				return current.getEquips(1).length;
			});
			const next = player.draw(2 + num);
			player.addSkill("kuiwei2");
			await next;
		},
	},
	kuiwei2: {
		trigger: { player: "phaseDrawBegin" },
		forced: true,
		audio: false,
		sourceSkill: "kuiwei",
		async content(event, trigger, player) {
			const num = game.countPlayer(current => {
				return current.getEquips(1).length;
			});
			if (num >= player.countCards("he")) {
				player.discard({ cards: player.getCards("he") });
			} else if (num) {
				player.chooseToDiscard({ position: "he", selectCard: num, forced: true });
			}
			player.removeSkill("kuiwei2");
		},
	},
	yanzheng: {
		enable: "chooseToUse",
		audio: 2,
		filter(event, player) {
			return player.hp < player.countCards("h") && player.countCards("e") > 0;
		},
		viewAsFilter(player) {
			return player.hp < player.countCards("h") && player.countCards("e") > 0;
		},
		filterCard: true,
		position: "e",
		viewAs: { name: "wuxie" },
		prompt: "将一张装备区内的牌当无懈可击使用",
		check(card) {
			return 8 - get.equipValue(card);
		},
		threaten: 1.2,
	},
	tongji: {
		global: "tongji_disable",
		audio: 2,
		trigger: { global: "useCard1" },
		forced: true,
		filter(event, player) {
			return event.targets.includes(player) && player != event.player && event.card.name == "sha" && player.hp < player.countCards("h");
		},
		async content(event, trigger, player) {},
		ai: { neg: true },
		gainable: true,
		subSkill: {
			disable: {
				mod: {
					targetEnabled(card, player, target) {
						if (card.name == "sha") {
							if (player.hasSkill("tongji")) {
								return;
							}
							if (target.hasSkill("tongji")) {
								return;
							}
							if (
								game.hasPlayer(function (current) {
									return current.hasSkill("tongji") && current.hp < current.countCards("h") && player.inRange(current);
								})
							) {
								return false;
							}
						}
					},
				},
			},
		},
	},
	wangzun: {
		audio: 2,
		audioname: ["old_yuanshu"],
		trigger: { global: "phaseZhunbeiBegin" },
		check(event, player) {
			var att = get.attitude(player, event.player);
			return !game.hasPlayer(function (current) {
				return get.attitude(player, current) < att;
			});
		},
		filter(event, player) {
			return event.player != player && !player.storage.wangzun;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.draw();
			player.markSkill("wangzun");
			player.storage.wangzun = trigger.player;
			trigger.player.addTempSkill("wangzun3");
		},
		ai: {
			expose: 0.2,
		},
		intro: {
			content: "player",
		},
		group: "wangzun2",
	},
	wangzun2: {
		trigger: { player: "phaseZhunbeiBegin" },
		silent: true,
		sourceSkill: "wangzun",
		async content(event, trigger, player) {
			player.unmarkSkill("wangzun");
			player.storage.wangzun = null;
		},
	},
	wangzun3: {
		mod: {
			maxHandcard(player, num) {
				return num - 1;
			},
		},
	},
};

export const translate = {
	zhangbao: "张宝",
	wangzun: "妄尊",
	tongji: "同疾",
	kuiwei: "溃围",
	kuiwei2: "溃围",
	yanzheng: "严整",
	reyingbing: "影兵",
	rezhoufu: "咒缚",
	rezhoufu_info: "①出牌阶段限一次。你可以用一张牌对一名其他角色施“咒”，且当其判定时，将“咒”作为判定牌。②一名角色的回合结束时，你令本回合移除过“咒”的角色各失去1点体力。",
	reyingbing_info: '锁定技，有“咒”的角色使用与“咒”颜色相同的牌时，你摸一张牌；若这是你第二次因该“咒”摸牌，则你获得该"咒"。',
	yanzheng_info: "若你的手牌数大于你的体力值，则你可以将你装备区内的牌当做【无懈可击】使用。",
	kuiwei_info: "结束阶段开始时，你可以摸2+X张牌并翻面。你的下个摸牌阶段开始时，你弃置X张牌（X为当前时机场上所有角色装备区内武器牌数之和）。",
	tongji_info: "锁定技，若你的手牌数大于你的体力值，则攻击范围包含你的其他角色使用【杀】时不能指定你以外的角色为目标。",
	wangzun_info: `其他角色的准备阶段开始时，你可以摸一张牌。若如此做，该角色此回合的手牌上限-1。然后你不能再发动此技能直到回合开始。`,
	"#rezhoufu1": "违吾咒者，倾死灭亡。",
	"#rezhoufu2": "咒宝符命，速显威灵。",
	"#reyingbing1": "所呼立至，所召立前。",
	"#reyingbing2": "朱雀玄武，誓为我征。",
	"#zhangbao:die": "黄天……为何？！",
	"#wangzun2": "归顺于我，封爵赏地！",
};

export const characterTitle = {
	zhangbao: "地公将军",
};

export const characterIntro = {
	zhangbao: "东汉末年黄巾起义的首领之一，张角之弟，张梁之兄。中平元年（184）随兄张角起义，号称“地公将军”。",
};

export const rank = "b";

export const rarity = "epic";
