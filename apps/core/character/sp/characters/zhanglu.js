import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhanglu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["yishe", "bushi", "midao", "twshijun"],
		isZhugong: true,
	},
};

export const skill = {
	yishe: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return !player.getExpansions("yishe").length;
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const cards = player.getCards("he");
			let result;
			if (!cards.length) {
				event.finish();
				return;
			} else if (cards.length <= 2) {
				event._result = { bool: true, cards: cards };
				result = event._result;
			} else {
				result = await player.chooseCard(2, "he", true, "选择两张牌作为“米”").forResult();
			}
			if (result.bool) {
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add("yishe");
				await next;
			}
		},
		group: "yishe_recover",
		ai: { combo: "bushi" },
		subSkill: {
			recover: {
				audio: "yishe",
				trigger: {
					player: ["loseAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player.isHealthy()) {
						return false;
					}
					var evt = event.getl(player);
					if (!evt || !evt.xs || !evt.xs.length || player.getExpansions("yishe").length > 0) {
						return false;
					}
					if (event.name == "lose") {
						for (var i in event.gaintag_map) {
							if (event.gaintag_map[i].includes("yishe")) {
								return true;
							}
						}
						return false;
					}
					return player.hasHistory("lose", function (evt) {
						if (event != evt.getParent()) {
							return false;
						}
						for (var i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("yishe")) {
								return true;
							}
						}
						return false;
					});
				},
				forced: true,
				async content(event, trigger, player) {
					await player.recover();
				},
			},
		},
	},
	bushi: {
		audio: 2,
		trigger: { player: "damageEnd", source: "damageEnd" },
		getIndex: event => event.num,
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.player.isIn() && player.countExpansions("yishe") && event.num > 0;
		},
		async cost(event, trigger, player) {
			const result = await trigger.player.chooseCardButton("选择获得一张“米”", player.getExpansions("yishe")).forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const { player: target } = trigger;
			player.line(target);
			await target.gain(event.cost_data, "give", player, "bySelf");
		},
		ai: { combo: "yishe" },
	},
	midao: {
		audio: 2,
		trigger: { global: "judge" },
		direct: true,
		filter(event, player) {
			return player.getExpansions("yishe").length && event.player.isIn();
		},
		async content(event, trigger, player) {
			const list = player.getExpansions("yishe");
			const result = await player
				.chooseButton([get.translation(trigger.player) + "的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，" + get.prompt("midao"), list, "hidden"], function (button) {
					var card = button.link;
					var trigger = _status.event.getTrigger();
					var player = _status.event.player;
					var judging = _status.event.judging;
					var result = trigger.judge(card) - trigger.judge(judging);
					var attitude = get.attitude(player, trigger.player);
					return result * attitude;
				})
				.set("judging", trigger.player.judging[0])
				.set("filterButton", function (button) {
					var player = _status.event.player;
					var card = button.link;
					var mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					var mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.forResult();
			if (result.bool) {
				event.forceDie = true;
				const respondNext = player.respond(result.links, "midao", "highlight", "noOrdering");
				result.cards = result.links;
				const card = result.cards[0];
				event.card = card;
				await respondNext;
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function (card) {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = result.cards[0];
				trigger.orderingCards.addArray(result.cards);
				game.log(trigger.player, "的判定牌改为", card);
				await game.delay(2);
			} else {
				event.finish();
			}
		},
		ai: {
			combo: "yishe",
			rejudge: true,
			tag: {
				rejudge: 0.6,
			},
		},
	},
};

export const translate = {
	zhanglu: "张鲁",
	yishe: "义舍",
	yishe_bg: "米",
	yishe_info: "结束阶段开始时，若你的武将牌上没有「米」，则你可以摸两张牌。若如此做，你将两张牌置于武将牌上，称为「米」；当有「米」移至其他区域后，若你的武将牌上没有「米」，则你回复1点体力。",
	bushi: "布施",
	midao: "米道",
	bushi_info: "当你受到1点伤害后，或其他角色受到你造成的1点伤害后，受到伤害的角色可以获得你的一张「米」。",
	midao_info: "一名角色的判定牌生效前，你可以打出一张「米」代替之。",
	"#yishe1": "你有你的权谋，我，哼，自有我的道义。",
	"#yishe2": "行大义之举，须有向道之心。",
	"#bushi1": "布施行善，乃道义之本。",
	"#bushi2": "行布施，得天道。",
	"#midao1": "从善从良，从五斗米道。",
	"#midao2": "兼济天下，解百姓之忧。",
	"#zhanglu:die": "但，归置于道，无意凡事争斗……",
};

export const characterTitle = {
	zhanglu: "政宽教惠",
};

export const characterIntro = {
	zhanglu: "汉宁太守，继父祖之后传播五斗米教。刘璋杀张鲁之母，二人因此结仇，多次交战。刘备攻益州时，刘璋向张鲁求援。张鲁派马超前往，但马超投降刘备。张鲁后见曹操自封魏王，想要自立为汉宁王，为谋士阎圃劝免。后曹操讨汉中，张鲁败，众人劝其烧粮仓，张鲁认为这是国家之物，未听从，为曹操所称赞。后投降曹操，任镇南将军。",
};

export const rank = "b";

export const rarity = "rare";
