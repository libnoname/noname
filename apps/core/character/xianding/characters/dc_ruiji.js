import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_ruiji: {
		sex: "female",
		group: "wu",
		hp: 4,
		skills: ["dcwangyuan", "dclingyin", "dcliying"],
		names: "芮|null",
	},
};

export const skill = {
	//芮姬
	dcwangyuan: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "logSkill"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player, name) {
			if (player === _status.currentPhase) {
				return name === "logSkill" && event.skill === "dcliying" && player.getExpansions("dcwangyuan").length < game.countPlayer2();
			}
			if (name === "logSkill") {
				return false;
			}
			if (player.getExpansions("dcwangyuan").length >= game.countPlayer2()) {
				return false;
			}
			if (event.name === "gain" && event.player === player) {
				return false;
			}
			const evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("dcwangyuan");
			const card = get.cardPile2(cardx => {
				const type = get.type2(cardx);
				return (type === "basic" || type === "trick") && !cards.some(cardxx => get.name(cardx, false) === get.name(cardxx, false));
			}, "random");
			if (card) {
				await player.addToExpansion({
					cards: [card],
					animate: "gain2",
					gaintag: ["dcwangyuan"],
				});
			}
		},
		ai: {
			combo: "dclingyin",
		},
		marktext: "妄",
		intro: {
			name: "妄(妄缘/铃音)",
			content: "expansion",
			markcount: "expansion",
		},
	},
	dclingyin: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.getExpansions("dcwangyuan").length;
		},
		async cost(event, trigger, player) {
			const cards = player.getExpansions("dcwangyuan");
			const redCards = cards.filter(card => get.color(card) === "red");
			let color = 1;
			if (redCards.length !== cards.length && redCards.length !== 0 && cards.length > game.roundNumber) {
				if (redCards.length <= game.roundNumber) {
					color = "red";
				} else if (cards.length - redCards.length <= game.roundNumber) {
					color = "black";
				}
			}
			const result = await player
				.chooseButton({
					createDialog: [`${get.prompt(event.skill)}（当前轮数：${get.cnNumber(game.roundNumber, true)}）`, cards],
					selectButton: [1, game.roundNumber],
					ai: button => {
						if (ui.selected.buttons.length > 0 && ui.selected.buttons.length === player.getExpansions("dcwangyuan").length - 1) {
							return 0;
						}
						if (color === 1) {
							return get.value(button.link);
						}
						if (color) {
							return get.color(button.link) === color ? 1 : 0;
						}
						return 0;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const gainedCards = event.cost_data;
			await player.gain({ cards: gainedCards, animate: "gain2" });
			const remainingCards = player.getExpansions("dcwangyuan").removeArray(gainedCards);
			if (remainingCards.length <= 1 || get.color(remainingCards) !== "none") {
				player.addTempSkill("dclingyin_effect");
				player.addMark("dclingyin_effect", 1, false);
				game.log(player, "获得了", "#g【铃音】", "的后续效果");
			}
		},
		ai: {
			combo: "dcwangyuan",
			threaten: 3,
		},
		subSkill: {
			effect: {
				audio: "dclingyin",
				enable: "phaseUse",
				trigger: { source: "damageBegin1" },
				viewAs: { name: "juedou" },
				charlotte: true,
				forced: true,
				onremove: true,
				prompt: "将一张武器牌或防具牌当【决斗】使用",
				filterCard(card) {
					return get.subtype(card) === "equip1" || get.subtype(card) === "equip2";
				},
				position: "hes",
				filter(event, player) {
					if (event.name === "chooseToUse") {
						return player.hasCards("hes", { subtype: ["equip1", "equip2"] });
					}
					return event.player !== player;
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark("dclingyin_effect");
				},
				ai: {
					damageBonus: true,
				},
			},
		},
	},
	dcliying: {
		audio: 2,
		usable: 1,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			const cards = event.getg(player).filter(i => get.owner(i) === player && get.position(i) === "h");
			if (!cards.length) {
				return false;
			}
			const evt = event.getParent("phaseDraw");
			if (evt?.name === "phaseDraw") {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			const cards = trigger.getg(player).filter(i => get.owner(i) === player && get.position(i) === "h");
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.name.slice(0, -5)),
					prompt2: "选择本次获得的任意张牌交给一名其他角色，然后摸一张牌",
					filterTarget: lib.filter.notMe,
					filterCard: card => _status.event.cards.includes(card),
					cards: cards,
					selectCard: [1, cards.length],
					ai1(card) {
						if (ui.selected.cards.length) {
							return 0;
						}
						return 3 / (Math.abs(get.value(card)) + 0.1);
					},
					ai2(target) {
						return get.value(ui.selected.cards, target) * get.attitude(_status.event.player, target);
					},
					allowChooseAll: true,
				})
				.set("cards", cards)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.give(event.cards, event.targets[0]);
			await player.draw();
		},
	},
};

export const translate = {
	dc_ruiji: "芮姬",
	dcwangyuan: "妄缘",
	dcwangyuan_info: `当你于回合外失去牌后，或于回合内发动${get.poptip("dcliying")}后，你可以随机将牌堆里的一张与你所有“妄”牌名均不同的基本牌或锦囊牌置于武将牌上，称为“妄”（不超过游戏人数）。`,
	dclingyin: "铃音",
	// dclingyin_info:'出牌阶段开始时，你可以获得至多X张“妄”（X为游戏轮数）然后若你的“妄”颜色均相同，你于本回合对其他角色造成的伤害+1，且可以将一张武器牌或防具牌当【决斗】使用。',
	dclingyin_info: "出牌阶段开始时，你可以选择至多X张“妄”（X为游戏轮数），若这些牌以外的“妄”中不存在颜色不同的牌，则你于本回合对其他角色造成的伤害+1，且可以将一张武器牌或防具牌当【决斗】使用。你获得这些牌。",
	dcliying: "俐影",
	dcliying_info: "每回合限一次。当你于摸牌阶段外得到牌后，你可以将这些牌中的任意张交给一名其他角色，然后摸一张牌。",
	"#dcwangyuan1": "小女子不才，愿伴公子余生。",
	"#dcwangyuan2": "纵有万钧之力，然不斩情丝。",
	"#dclingyin1": "环佩婉尔，心动情动铃儿动。",
	"#dclingyin2": "小鹿撞入我怀，银铃焉能不鸣？",
	"#dcliying1": "飞影略白鹭，日暮栖君怀。",
	"#dcliying2": "妾影婆娑，摇曳君心。",
	"#dc_ruiji:die": "佳人芳华逝，空余孤铃鸣……",
};

export const characterTitle = {
	dc_ruiji: "柔荑弄钺",
};

export const rank = "bp";

export const rarity = "rare";
