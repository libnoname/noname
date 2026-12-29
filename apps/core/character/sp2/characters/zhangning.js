import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangning: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["tianze", "difa"],
	},
};

export const skill = {
	//张宁
	tianze: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (player === event.player || !event.player.isIn() || player.hasSkill("tianze_block")) {
				return false;
			}
			let evt = event.getParent("phaseUse");
			if (!evt || evt.player !== event.player) {
				return false;
			}
			return (
				get.color(event.card) === "black" &&
				event.player.hasHistory("lose", event2 => {
					return event2 && event2.hs.length && (event2.relatedEvent || event2.getParent()) === event;
				}) &&
				event.player
					.getHistory("useCard", event2 => {
						return event2.getParent("phaseUse") === evt && get.color(event2.card) === "black";
					})
					.indexOf(event) === 0 &&
				player.hasCard(card => {
					if (_status.connectMode && get.position(card) == "h") {
						return true;
					}
					return get.color(card, player) == "black";
				}, "he")
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(
					"he",
					"chooseonly",
					function (card, player) {
						return get.color(card, player) == "black";
					},
					get.prompt(event.skill, trigger.player),
					"弃置一张黑色牌并对其造成1点伤害"
				)
				.set("ai", function (card) {
					if (!_status.event.goon) {
						return 0;
					}
					return 8 - get.value(card);
				})
				.set("goon", get.damageEffect(trigger.player, player, player) > 0)
				.set("logSkill", [event.skill, trigger.player])
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			await player.discard(event.cards);
			player.addTempSkill("tianze_block");
			if (get.mode() != "identity" || player.identity != "nei") {
				player.addExpose(0.2);
			}
			await trigger.player.damage();
			await game.delayx();
		},
		group: "tianze_draw",
		subSkill: {
			block: { charlotte: true },
			draw: {
				audio: "tianze",
				trigger: { global: "judgeEnd" },
				forced: true,
				locked: false,
				filter(event, player) {
					return event.player != player && event.result && event.result.color == "black";
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	difa: {
		audio: 2,
		trigger: { player: "gainAfter" },
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			var hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (var i of event.cards) {
				if (hs.includes(i) && get.color(i, player) == "red" && lib.filter.cardDiscardable(i, player, "difa")) {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			let hs = player.getCards("h"),
				cards = trigger.cards.filter(function (i) {
					return hs.includes(i) && get.color(i, player) == "red" && lib.filter.cardDiscardable(i, player, "difa");
				}),
				tricks = [];
			for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
				let card = ui.cardPile.childNodes[i],
					type = get.type2(card, false);
				if (type != "trick" || tricks.includes(type)) {
					continue;
				}
				tricks.push([card.name, get.event().player.getUseValue(card)]);
			}
			for (let i = 0; i < ui.discardPile.childNodes.length; i++) {
				let card = ui.discardPile.childNodes[i],
					type = get.type2(card, false);
				if (type != "trick" || tricks.includes(type)) {
					continue;
				}
				tricks.push([card.name, get.event().player.getUseValue(card)]);
			}
			tricks.sort((a, b) => b[1] - a[1]);
			let result = await player
				.chooseToDiscard(get.prompt2(event.skill), card => {
					return get.event().cards.includes(card);
				})
				.set("ai", card => {
					let val = get.event().val;
					if (typeof val !== "number") {
						return 0;
					}
					return val - get.value(card);
				})
				.set(
					"val",
					(function () {
						if (!tricks.length) {
							return false;
						}
						return 3 * tricks[0][1];
					})()
				)
				.set("cards", cards)
				.set("chooseonly", true)
				.forResult();
			event.result = {
				bool: result.bool,
				cards: result.cards,
				cost_data: tricks,
			};
		},
		usable: 1,
		async content(event, trigger, player) {
			await player.discard(event.cards);
			let list = lib.inpile.filter(function (i) {
				return get.type2(i, false) == "trick";
			});
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton(["选择获得一种锦囊牌", [list.map(i => ["锦囊", "", i]), "vcard"]], true)
				.set("ai", function (button) {
					var name = button.link[2];
					for (let i of get.event().list) {
						if (i[0] == name) {
							return i[1];
						}
					}
					return 0;
				})
				.set("list", event.cost_data)
				.forResult();
			if (result.bool) {
				let card = get.cardPile(i => {
					return i.name == result.links[0][2];
				});
				if (card) {
					await player.gain(card, "gain2");
				}
			}
		},
	},
};

export const translate = {
	zhangning: "张宁",
	tianze: "天则",
	tianze_info: "①其他角色于其出牌阶段内使用的第一张黑色手牌结算结束后，你可以弃置一张黑色牌，并对其造成1点伤害。②其他角色的判定生效后，若结果为黑色，则你摸一张牌。",
	difa: "地法",
	difa_info: "每回合限一次。当你于回合内得到红色牌后，你可以弃置其中一张。然后你选择一个锦囊牌的牌名，并从牌堆/弃牌堆中获得一张此牌名的牌。",
	"#tianze1": "观天则，以断人事。",
	"#tianze2": "乾元用九，乃见天则。",
	"#difa1": "地蕴天成，微妙玄通。",
	"#difa2": "观地之法，吉在其中。",
	"#zhangning:die": "全气之地，当葬其止……",
};

export const characterTitle = {
	zhangning: "大贤后人",
};

export const rank = "bm";

export const rarity = "rare";
