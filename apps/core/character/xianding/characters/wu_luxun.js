import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wu_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcxiongmu", "dczhangcai", "dcruxian"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//武陆逊
	dcxiongmu: {
		audio: 2,
		trigger: { global: "roundStart" },
		group: "dcxiongmu_minus",
		prompt2(event, player) {
			return `${player.countCards("h") < player.maxHp ? `将手牌摸至${get.cnNumber(player.maxHp)}张，然后` : ""}将任意张牌随机置入牌堆并从牌堆或弃牌堆中获得等量点数为8的牌。`;
		},
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
			const cards = player.getCards("he");
			if (!cards.length) {
				return;
			}
			let result;
			let selectedCards = null;
			let selectedCount = 0;
			if (cards.length === 1) {
				result = { bool: true, cards: cards };
			} else {
				result = await player
					.chooseCard("雄幕：将任意张牌置入牌堆的随机位置", "he", [1, Infinity], true, "allowChooseAll")
					.set("ai", card => {
						return 6 - get.value(card);
					})
					.forResult();
			}
			if (result.bool) {
				selectedCards = result.cards;
				selectedCount = selectedCards.length;
				game.log(player, `将${get.cnNumber(selectedCount)}张牌置入了牌堆`);
				const next = player.loseToDiscardpile(selectedCards, ui.cardPile, "blank").set("log", false);
				next.insert_index = function () {
					return ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
				};
				await next;
			} else {
				return;
			}
			const list = [];
			const shown = [];
			const piles = ["cardPile", "discardPile"];
			for (const pile of piles) {
				for (let i = 0; i < ui[pile].childNodes.length; i++) {
					const card = ui[pile].childNodes[i];
					const number = get.number(card, false);
					if (!list.includes(card) && number === 8) {
						list.push(card);
						if (pile === "discardPile") {
							shown.push(card);
						}
						if (list.length >= selectedCount) {
							break;
						}
					}
				}
				if (list.length >= selectedCount) {
					break;
				}
			}
			if (list.length) {
				const next = player.gain(list);
				next.shown_cards = shown;
				next.set("animate", event => {
					const player = event.player;
					const cards = event.cards;
					const shown = event.shown_cards;
					if (shown.length < cards.length) {
						const num = cards.length - shown.length;
						player.$draw(num);
						game.log(player, "从牌堆获得了", get.cnNumber(num), "张点数为8的牌");
					}
					if (shown.length > 0) {
						player.$gain2(shown, false);
						game.log(player, "从弃牌堆获得了", shown);
					}
					return 500;
				});
				next.gaintag.add("dcxiongmu_tag");
				await next;
				player.addTempSkill("dcxiongmu_tag", "roundStart");
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (target.countCards("h") > target.getHp() || player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (player._dcxiongmu_temp) {
						return;
					}
					if (_status.event.getParent("useCard", true) || _status.event.getParent("_wuxie", true)) {
						return;
					}
					if (get.tag(card, "damage")) {
						if (target.getHistory("damage").length > 0) {
							return [1, -2];
						} else {
							if (get.attitude(player, target) > 0 && target.hp > 1) {
								return "zeroplayertarget";
							}
							if (get.attitude(player, target) < 0 && !player.hasSkillTag("damageBonus")) {
								if (card.name === "sha") {
									return;
								}
								let sha = false;
								player._dcxiongmu_temp = true;
								let num = player.countCards("h", card => {
									if (card.name === "sha") {
										if (sha) {
											return false;
										} else {
											sha = true;
										}
									}
									return get.tag(card, "damage") && player.canUse(card, target) && get.effect(target, card, player, player) > 0;
								});
								delete player._dcxiongmu_temp;
								if (player.hasSkillTag("damage")) {
									num++;
								}
								if (num < 2) {
									const enemies = player.getEnemies();
									if (enemies.length === 1 && enemies[0] === target && player.needsToDiscard()) {
										return;
									}
									return "zeroplayertarget";
								}
							}
						}
					}
				},
			},
		},
		subSkill: {
			minus: {
				audio: "dcxiongmu",
				trigger: { player: "damageBegin4" },
				filter(event, player) {
					return (
						player.countCards("h") <= player.getHp() &&
						game
							.getGlobalHistory(
								"everything",
								evt => {
									return evt.name === "damage" && evt.player === player;
								},
								event
							)
							.indexOf(event) === 0
					);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.num--;
				},
			},
			tag: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcxiongmu_tag");
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcxiongmu_tag")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dcxiongmu_tag")) {
							return false;
						}
					},
				},
			},
		},
	},
	dczhangcai: {
		audio: 2,
		mod: {
			aiOrder: (player, card, num) => {
				if (num > 0 && get.tag(card, "draw") && ui.cardPile.childNodes.length + ui.discardPile.childNodes.length < 20) {
					return 0;
				}
			},
			aiValue: (player, card, num) => {
				if (num > 0 && card.name === "zhuge") {
					return 20;
				}
			},
			aiUseful: (player, card, num) => {
				if (num > 0 && card.name === "zhuge") {
					return 10;
				}
			},
		},
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			if (player.hasSkill("dczhangcai_all")) {
				return true;
			}
			return get.number(event.card) === 8;
		},
		prompt2(event, player) {
			const num = player.hasSkill("dczhangcai_all") ? get.number(event.card) : 8;
			let count = 1;
			if (typeof num === "number") {
				count = Math.max(
					1,
					player.countCards("h", card => get.number(card) === num)
				);
			}
			return `你可以摸${get.cnNumber(count)}张牌。`;
		},
		check: (event, player) => {
			const num = player.hasSkill("dczhangcai_all") ? get.number(event.card) : 8;
			let count = 1;
			if (typeof num === "number") {
				count = Math.max(
					1,
					player.countCards("h", card => get.number(card) === num)
				);
			}
			return ui.cardPile.childNodes.length + ui.discardPile.childNodes.length >= count;
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			const num = player.hasSkill("dczhangcai_all") ? get.number(trigger.card) : 8;
			let count = 1;
			if (typeof num === "number") {
				count = Math.max(
					1,
					player.countCards("h", card => get.number(card) === num)
				);
			}
			player.draw(count, "nodelay");
		},
		ai: {
			threaten: 4,
			combo: "dcxiongmu",
		},
		subSkill: {
			all: {
				charlotte: true,
				mark: true,
				intro: {
					content: "当你使用或打出牌时，你可以摸X张牌（X为你手牌中与此牌点数相同的牌数且至少为1）",
				},
			},
		},
	},
	dcruxian: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill("dczhangcai_all", { player: "phaseBegin" });
		},
		ai: {
			combo: "dczhangcai",
			order: 15,
			result: {
				player(player) {
					if (!player.hasSkill("dczhangcai")) {
						return 0;
					}
					if (player.countCards("hs", card => get.number(card) !== 8 && player.hasValueTarget(card)) > 3 || player.hp === 1) {
						return 5;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	wu_luxun: "武陆逊",
	wu_luxun_prefix: "武",
	dcxiongmu: "雄幕",
	dcxiongmu_tag: "雄幕",
	dcxiongmu_info: "①每轮开始时，你可以将手牌摸至体力上限（若手牌数不小于体力上限则跳过），然后将任意张牌随机置入牌堆，从牌堆或弃牌堆中获得等量的点数为8的牌，且这些牌本轮不计入手牌上限。②当你于一回合首次受到伤害时，若你的手牌数不大于你的体力值，此伤害-1。",
	dczhangcai: "彰才",
	dczhangcai_info: "当你使用或打出点数为8的牌时，你可以摸X张牌（X为你手牌区里点数为8的牌数且至少为1）。",
	dcruxian: "儒贤",
	dcruxian_info: `限定技，出牌阶段，你可以令你${get.poptip("dczhangcai")}的点数限制取消，且摸牌数改为等同于你手牌区内与此牌点数相同的牌数且至少为1，直到你的下回合开始。`,
	"#dcxiongmu1": "步步为营者，定无后顾之虞。",
	"#dcxiongmu2": "明公彀中藏龙卧虎，放之海内皆可称贤。",
	"#dczhangcai1": "今提墨笔绘乾坤，湖海添色山永春。",
	"#dczhangcai2": "手提玉剑斥千军，昔日锦鲤化金龙。",
	"#dcruxian1": "儒门有言，仁为己任，此生不负孔孟之礼。",
	"#dcruxian2": "儒道尚仁而有礼，贤者知命而独悟。",
	"#wu_luxun:die": "此生清白，不为浊泥所染……",
};

export const dynamicTranslate = {
	dczhangcai(player) {
		return "当你使用或打出" + (player.hasSkill("dczhangcai_all") ? "" : "点数为8的") + "牌时，你可以摸X张牌（X为你手牌区里" + (player.hasSkill("dczhangcai_all") ? "与此牌点数相同" : "点数为8") + "的牌数且至少为1）。";
	},
};

export const characterTitle = {
	wu_luxun: "释武怀儒",
};

export const rank = "bp";

export const rarity = "rare";
