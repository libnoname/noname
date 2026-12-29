import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_ganning: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["gnjinfan", "gnsheque"],
	},
};

export const skill = {
	gnjinfan: {
		trigger: { player: "phaseDiscardBegin" },
		locked: false,
		audio: 2,
		filter(event, player) {
			const list = player
				.iterableGetCards("s", card => card.hasGaintag("gnjinfan"))
				.map(card => get.suit(card))
				.toArray();
			if (list.length >= lib.suit.length) {
				return false;
			}
			return _status.connectMode || player.hasCards("h", card => !list.includes(get.suit(card)));
		},
		async cost(event, trigger, player) {
			const max = (() => {
				const list = new Set(player.iterableGetCards("s", card => card.hasGaintag("gnjinfan")).map(card => get.suit(card)));
				const list2 = new Set(player.iterableGetCards("h").map(card => get.suit(card)));
				return Math.max(1, list2.difference(list).size);
			})();
			event.result = await player
				.chooseCard({
					prompt: get.prompt("gnjinfan"),
					prompt2: "将任意张手牌当做“铃”置于武将牌上",
					filterCard(card, player) {
						const suit = get.suit(card, player);
						return !player.countCards("s", cardx => cardx.hasGaintag("gnjinfan") && get.suit(cardx, false) === suit) && !ui.selected.cards.some(cardx => get.suit(cardx, player) === suit);
					},
					selectCard: [1, max],
					position: "h",
					complexCard: true,
					ai(card) {
						const player = _status.event.player;
						if (player.hasUseTarget(card) && !player.hasValueTarget(card)) {
							return 0;
						}
						if (["sha", "shan", "wuxie", "caochuan"].includes(card.name)) {
							return 2 + Math.random();
						}
						return 1 + Math.random();
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			game.log(player, "将", event.cards, "放到了武将牌上");
			const next = player.loseToSpecial(event.cards, "gnjinfan");
			next.visible = true;
			await next;
			player.markSkill("gnjinfan");
		},
		group: ["gnjinfan_gain"],
		marktext: "铃",
		intro: {
			mark(dialog, storage, player) {
				dialog.addAuto(player.getCards("s", card => card.hasGaintag("gnjinfan")));
			},
			markcount(storage, player) {
				return player.getCards("s", card => card.hasGaintag("gnjinfan")).length;
			},
			onunmark(storage, player) {
				const cards = player.getCards("s", card => card.hasGaintag("gnjinfan"));
				if (cards.length) {
					player.lose({
						cards,
						position: ui.discardPile,
					});
					player.$throw(cards, 1000);
					game.log(cards, "进入了弃牌堆");
				}
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("gnjinfan")) {
					return num + 0.5;
				}
			},
		},
		init(player, skill) {
			player.addSkill("gnjinfan_nouse");
		},
		onremove(player, skill) {
			player.removeSkill("gnjinfan_nouse");
		},
		subSkill: {
			nouse: {
				charlotte: true,
				locked: true,
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) !== "card" || !card.hasGaintag("gnjinfan")) {
							return;
						}
						if (!player.hasSkill("gnjinfan")) {
							return false;
						}
					},
				},
			},
		},
	},
	gnjinfan_gain: {
		audio: "gnjinfan",
		trigger: { player: "loseAfter" },
		forced: true,
		sourceSkill: "gnjinfan",
		filter(event, player) {
			if (!event.ss || !event.ss.length) {
				return false;
			}
			for (const i in event.gaintag_map) {
				if (event.gaintag_map[i].includes("gnjinfan")) {
					return true;
				}
				return false;
			}
		},
		async content(event, trigger, player) {
			const cards = [];
			for (const i of trigger.ss) {
				if (!trigger.gaintag_map[i.cardid] || !trigger.gaintag_map[i.cardid].includes("gnjinfan")) {
					continue;
				}
				const suit = get.suit(i, false);
				const card = get.cardPile2(card => !cards.includes(card) && get.suit(card, false) === suit);
				if (card) {
					cards.push(card);
				}
			}
			const next = cards.length ? player.gain({ cards, animate: "gain2" }) : null;
			const num = player.countCards("s", card => card.hasGaintag("gnjinfan"));
			if (num) {
				player.markSkill("gnjinfan");
			} else {
				player.unmarkSkill("gnjinfan");
			}
			if (cards.length) {
				await next;
			}
			game.updateRoundNumber();
		},
	},
	gnsheque: {
		audio: 2,
		trigger: { global: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			return event.player.isIn() && event.player.countCards("e") > 0 && lib.filter.targetEnabled({ name: "sha" }, player, event.player) && (player.hasSha() || (_status.connectMode && player.countCards("h") > 0));
		},
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse({
					prompt: "射却：是否对" + get.translation(trigger.player) + "使用一张杀？",
					filterCard(card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.filterCard.call(this, card, player, event);
					},
					filterTarget(card, player, target) {
						if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.targetEnabled.call(this, card, player, target) ?? false;
					},
				})
				.set("logSkill", "gnsheque")
				.set("complexSelect", true)
				.set("sourcex", trigger.player)
				.set("oncard", card => {
					try {
						card.gnsheque_tag = true;
					} catch (e) {
						alert("发生了一个导致【射却】无法正常触发无视防具效果的错误。请关闭十周年UI/手杀ui等扩展以解决");
					}
				});
		},
		ai: {
			unequip: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag == "unequip_ai") {
					if (_status.event.getParent().name != "gnsheque") {
						return false;
					}
				} else if (!arg || !arg.card || !arg.card.gnsheque_tag) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	yj_ganning: "☆甘宁",
	yj_ganning_prefix: "☆",
	gnjinfan: "锦帆",
	gnjinfan_gain: "锦帆",
	gnjinfan_info: "弃牌阶段开始时，你可将任意张手牌置于武将牌上，称为“铃”（每种花色的“铃”限一张）。你可以如手牌般使用或打出“铃”。当有“铃”移动到处理区后，你从牌堆中获得与“铃”花色相同的一张牌。",
	gnsheque: "射却",
	gnsheque_info: "一名其他角色的准备阶段开始时，若其装备区内有牌，则你可以对其使用一张【杀】（无距离关系的限制且无视防具）。",
	"#gnjinfan1": "扬锦帆，劫四方，快意逍遥！",
	"#gnjinfan2": "铃声所至之处，再无安宁！",
	"#gnsheque1": "看我此箭，取那轻舟冒进之人性命！",
	"#gnsheque2": "纵有劲甲良盾，也难挡我神射之威！",
	"#yj_ganning:die": "铜铃声……怕是听不到了……",
};

export const characterTitle = {
	yj_ganning: "铃震没羽",
};

export const rank = "bp";

export const rarity = "epic";
