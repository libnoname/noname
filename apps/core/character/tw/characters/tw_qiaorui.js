import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_qiaorui: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["twxiawei", "twqiongji"],
	},
};

export const skill = {
	//桥蕤
	twxiawei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		locked: false,
		group: ["twxiawei_init", "twxiawei_lose", "twxiawei_unmark"],
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["1", "2", "3", "4", "cancel2"],
					prompt: get.prompt(event.skill),
					prompt2: "妄行：将X+1张牌置于武将牌上，称为“威”",
					ai(_event, player) {
						if (player.maxHp > 3) {
							return 3;
						}
						return Math.min(3, player.countCards("he") + 1);
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index + 1,
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			const cards = get.cards(num + 1);
			player.addTempSkill("wangxing");
			player.addMark("wangxing", num, false);
			player.$gain2(cards, false);
			game.log(player, "将", cards, "作为“威”置于了武将牌上");
			const next = player.loseToSpecial(cards, "twxiawei");
			next.visible = true;
			await next;
			player.markSkill("twxiawei");
			await game.delayx();
		},
		marktext: "威",
		intro: {
			mark(dialog, storage, player) {
				const cards = player.getCards("s", card => card.hasGaintag("twxiawei"));
				if (!cards.length) {
					return;
				}
				dialog.addAuto(cards);
			},
			markcount(storage, player) {
				return player.countCards("s", card => card.hasGaintag("twxiawei"));
			},
			onunmark(storage, player) {
				const cards = player.getCards("s", card => card.hasGaintag("twxiawei"));
				if (cards.length) {
					player.loseToDiscardpile({ cards });
				}
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("twxiawei")) {
					return num + 0.5;
				}
			},
		},
		subSkill: {
			init: {
				audio: "twxiawei",
				trigger: { global: "phaseBefore", player: "enterGame" },
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = [];
					for (let i = 0; i < 2; i++) {
						const card = get.cardPile2(card => !cards.includes(card) && get.type(card) === "basic");
						if (card) {
							cards.push(card);
						}
					}
					if (!cards.length) {
						return;
					}

					player.$gain2(cards, false);
					game.log(player, "将", cards, "作为“威”置于了武将牌上");
					const next = player.loseToSpecial(cards, "twxiawei");
					next.visible = true;
					await next;
					player.markSkill("twxiawei");
					await game.delayx();
				},
			},
			lose: {
				audio: "twxiawei",
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return player.hasCards("s", card => card.hasGaintag("twxiawei"));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = player.getCards("s", card => card.hasGaintag("twxiawei"));
					await player.loseToDiscardpile({ cards });
				},
			},
			unmark: {
				trigger: { player: "loseAfter" },
				filter(event, player) {
					if (!event.ss || !event.ss.length) {
						return false;
					}
					return !player.hasCards("s", card => card.hasGaintag("twxiawei"));
				},
				charlotte: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					player.unmarkSkill("twxiawei");
				},
			},
		},
	},
	wangxing: {
		trigger: { player: "phaseEnd" },
		charlotte: true,
		onremove: true,
		forced: true,
		popup: false,
		filter(event, player) {
			return player.countMark("wangxing") > 0;
		},
		async content(event, trigger, player) {
			const num = player.countMark("wangxing");
			const result = await player
				.chooseToDiscard({
					position: "he",
					selectCard: num,
					prompt: `妄行：请弃置${get.cnNumber(num)}张牌，或减1点体力上限`,
					ai: card => {
						const player = _status.event.player;
						if (player.maxHp === 1) {
							return 100 - get.value(card);
						}
						return 5 + Math.max(0, 5 - player.maxHp) - get.value(card);
					},
				})
				.forResult();
			if (!result.bool) {
				await player.loseMaxHp();
			}
		},
		intro: { content: "回合结束时，你须弃置#张牌，否则减1点体力上限" },
	},
	twqiongji: {
		audio: 2,
		trigger: { player: ["useCardAfter", "respondAfter", "damageBegin3"] },
		filter(event, player) {
			if (event.name == "damage") {
				return !player.countCards("s", function (card) {
					return card.hasGaintag("twxiawei");
				});
			}
			return (
				!player.hasSkill("twqiongji_silent") &&
				player.getHistory("lose", function (evt) {
					if ((evt.relatedEvent || evt.getParent()) != event) {
						return false;
					}
					for (var i in evt.gaintag_map) {
						if (evt.gaintag_map[i].includes("twxiawei")) {
							return true;
						}
					}
					return false;
				}).length > 0
			);
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				trigger.num++;
			} else {
				player.draw();
				player.addTempSkill("twqiongji_silent");
			}
		},
		ai: {
			combo: "twxiawei",
			halfneg: true,
		},
		subSkill: { silent: { charlotte: true } },
	},
};

export const translate = {
	tw_qiaorui: "TW桥蕤",
	tw_qiaorui_prefix: "TW",
	wangxing: "妄行",
	twxiawei: "狭威",
	twxiawei_info: `①游戏开始时，你将牌堆中的两张基本牌置于武将牌上，称为“威”。②回合开始时，你将所有“威”置入弃牌堆。③你可以将“威”如手牌般使用或打出。④${get.poptip("rule_wangxing")}：准备阶段，你可以将牌堆顶的X+1张牌置于武将牌上，称为“威”。`,
	twqiongji: "穷技",
	twqiongji_info: "锁定技。①每回合限一次。当你使用或打出“威”后，你摸一张牌。②当你受到伤害时，若你没有“威”，此伤害+1。",
	"#twxiawei1": "既闻仲帝威名，还不速速归降！",
	"#twxiawei2": "仲朝国土，岂容贼军放肆！",
	"#twqiongji1": "我技虽穷，势不可衰！",
	"#twqiongji2": "战在其势，何妨技穷？",
	"#tw_qiaorui:die": "曹贼……安敢犯仲国之威……",
};

export const characterTitle = {
	tw_qiaorui: "穷勇技尽",
};

export const rank = "bp";

export const rarity = "epic";
