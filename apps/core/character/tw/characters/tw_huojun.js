import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_huojun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twsidai", "twjieyu"],
	},
};

export const skill = {
	twsidai: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			const cards = player.getCards("h", { type: "basic" });
			if (!cards.length) {
				return false;
			}
			for (const card of cards) {
				if (!game.checkMod(card, player, "unchanged", "cardEnabled2", player)) {
					return false;
				}
			}
			return event.filterCard(get.autoViewAs({ name: "sha", storage: { twsidai: true } }, cards), player, event);
		},
		viewAs: { name: "sha", storage: { twsidai: true } },
		filterCard: { type: "basic" },
		selectCard: -1,
		check: () => 1,
		onuse(result, player) {
			player.awakenSkill("twsidai");
			player.addTempSkill("twsidai_effect");
		},
		ai: {
			order: 2.9,
			result: {
				target(player, target) {
					if (get.attitude(player, target) >= 0) {
						return -20;
					}
					const cards = ui.selected.cards.slice(0);
					const names = [];
					for (const card of cards) {
						names.add(card.name);
					}
					if (names.length < player.hp) {
						return 0;
					}
					if (player.hasUnknown() && (player.identity !== "fan" || !target.isZhu)) {
						return 0;
					}
					return lib.card.sha.ai.result.target.apply(this, arguments);
				},
			},
		},
		mod: {
			cardUsable(card) {
				if (card.storage && card.storage.twsidai) {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card.storage && card.storage.twsidai) {
					return true;
				}
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || event.getParent().type !== "card") {
						return false;
					}
					for (const card of event.cards) {
						if (card.name === "jiu") {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num *= 2;
					game.log(trigger.card, "的伤害值", "#y×2");
				},
				group: ["twsidai_tao", "twsidai_shan"],
			},
			tao: {
				trigger: { source: "damageSource" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || !event.player.isIn()) {
						return false;
					}
					for (const card of event.cards) {
						if (card.name === "tao") {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.player.loseMaxHp();
				},
			},
			shan: {
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || !event.target.isIn()) {
						return false;
					}
					for (const card of event.cards) {
						if (card.name === "shan") {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.target;
					const result = await target
						.chooseToDiscard({
							position: "h",
							filterCard: { type: "basic" },
							prompt: `弃置一张基本牌，否则不能响应${get.translation(trigger.card)}`,
							ai: card => (target.hasCard(cardx => cardx !== card && get.name(cardx, target) === "shan", "hs") ? 12 - get.value(card) : 0),
						})
						.forResult();
					if (!result.bool) {
						trigger.directHit.add(trigger.target);
					}
				},
			},
		},
	},
	twjieyu: {
		audio: 2,
		trigger: { player: ["phaseJieshuBegin", "damageEnd"] },
		round: 1,
		filter(event, player) {
			if (event.name !== "phaseJieshu") {
				const history = player.getHistory("damage");
				for (const historyEvent of history) {
					if (historyEvent === event) {
						break;
					}
					return false;
				}
				const all = player.actionHistory;
				for (let i = all.length - 2; i >= 0; i--) {
					if (all[i].damage.length) {
						return false;
					}
					if (all[i].isRound) {
						break;
					}
				}
			}
			return (
				player.countCards("h") > 0 &&
				!player.hasCard(function (card) {
					return !lib.filter.cardDiscardable(card, player, "twjieyu");
				}, "h")
			);
		},
		check(event, player) {
			const cards = [];
			const names = [];
			for (const card of ui.discardPile.childNodes) {
				if (get.type(card, null, false) === "basic" && !names.includes(card.name)) {
					cards.push(card);
					names.push(card.name);
				}
			}
			if (!names.includes("shan") || !names.includes("tao")) {
				return false;
			}
			if (player.countCards("h", "shan") < 2 && player.countCards("h", "tao") < 1) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			await player.discard({ cards: player.getCards("h") });
			const cards = [];
			const names = [];
			for (const card of ui.discardPile.childNodes) {
				if (get.type(card, null, false) === "basic" && !names.includes(card.name)) {
					cards.push(card);
					names.push(card.name);
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
		},
	},
};

export const translate = {
	tw_huojun: "TW霍峻",
	tw_huojun_prefix: "TW",
	twsidai: "伺怠",
	twsidai_info: "限定技，出牌阶段，你可以将手牌区内的所有基本牌当做【杀】使用（无距离和次数限制）。若此牌对应的实体牌中：包含【闪】，则目标角色成为此牌的目标后，需弃置一张基本牌，否则不可响应此牌；包含【桃】，则当目标角色受到此牌的伤害后，其减1点体力上限；包含【酒】，则当目标角色受到此牌的伤害时，此伤害×2。",
	twjieyu: "竭御",
	twjieyu_info: "每轮限一次。结束阶段开始时，或当你于一轮内第一次受到伤害后，你可以弃置所有手牌，然后从弃牌堆中获得不同牌名的基本牌各一张。",
	"#twsidai1": "敌军疲乏，正是战机，随我杀！",
	"#twsidai2": "敌军无备，随我冲锋！",
	"#twjieyu1": "葭萌，蜀之咽喉，峻必竭力守之。",
	"#twjieyu2": "吾头可得，城不可得。",
	"#tw_huojun:die": "恨，不能与使君共成霸业……",
};

export const characterTitle = {
	tw_huojun: "葭萌铁狮",
};

export const rank = "b";

export const rarity = "rare";
