import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_iwasawa: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["iwasawa_yinhang", "iwasawa_mysong"],
		names: "岩泽|雅美",
	},
};

export const skill = {
	//岩泽雅美
	iwasawa_yinhang: {
		trigger: { player: "changeHp" },
		locked: true,
		line: { color: [235, 96, 138] },
		getIndex: event => Math.abs(event.changedHp),
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget([1, 2], get.prompt(event.skill), "令至多两名角色各摸一张牌")
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			targets.sortBySeat();
			await game.asyncDraw(targets);
		},
	},
	iwasawa_mysong: {
		trigger: {
			player: ["phaseBeginStart", "phaseAfter", "dyingBefore"],
		},
		forced: true,
		filter(event, player) {
			return event.name == "dying" || player.hp < 1;
		},
		async content(event, trigger, player) {
			if (trigger.name == "dying") {
				trigger.cancel();
			} else if (event.triggername == "phaseBeginStart") {
				player.addTempSkill("iwasawa_fenyin");
			} else {
				await player.die();
			}
		},
		nobracket: true,
		derivation: "iwasawa_fenyin",
	},
	iwasawa_refenyin: {
		audio: 2,
		audioname2: {
			wufan: "refenyin_wufan",
		},
		trigger: {
			global: ["loseAfter", "cardsDiscardAfter", "equipAfter"],
		},
		forced: true,
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			let cards = event.getd();
			let list = [];
			for (let i = 0; i < cards.length; i++) {
				let card = cards[i];
				list.add(card.suit);
			}
			game.getGlobalHistory("cardMove", function (evt) {
				if (evt == event || evt.getParent() == event || (evt.name != "lose" && evt.name != "cardsDiscard")) {
					return false;
				}
				if (evt.name == "lose" && evt.position != ui.discardPile) {
					return false;
				}
				for (let i = 0; i < evt.cards.length; i++) {
					let card = evt.cards[i];
					list.remove(card.suit);
				}
			});
			return list.length > 0;
		},
		async content(event, trigger, player) {
			const list = [];
			const list2 = [];
			const cards = trigger.getd();
			for (const card of cards) {
				const suit = card.suit;
				list.add(suit);
				list2.add(suit);
			}
			game.getGlobalHistory("cardMove", evt => {
				if (evt == trigger || evt.getParent() == trigger || (evt.name != "lose" && evt.name != "cardsDiscard")) {
					return false;
				}
				if (evt.name == "lose" && evt.position != ui.discardPile) {
					return false;
				}
				for (const card of evt.cards) {
					const suit = card.suit;
					list.remove(suit);
					list2.add(suit);
				}
			});
			list2.sort();
			await player.draw(list.length);
			player.storage.iwasawa_refenyin_mark = list2;
			player.addTempSkill("iwasawa_refenyin_mark");
			player.markSkill("iwasawa_refenyin_mark");
		},
		subSkill: {
			mark: {
				onremove: true,
				intro: {
					content(s) {
						let str = "本回合已经进入过弃牌堆的卡牌的花色：";
						for (let i = 0; i < s.length; i++) {
							str += get.translation(s[i]);
						}
						return str;
					},
				},
			},
		},
	},
	iwasawa_fenyin: {
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && player == _status.currentPhase) {
					let evt = player.getLastUsed();
					if (evt && evt.card && get.color(evt.card) != "none" && get.color(card) != "none" && get.color(evt.card) != get.color(card)) {
						return num + 10;
					}
				}
			},
		},
		audio: 2,
		trigger: { player: "useCard" },
		frequent: true,
		//usable:3,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			let evt = player.getLastUsed(1);
			if (!evt) {
				return false;
			}
			let color1 = get.color(evt.card);
			let color2 = get.color(event.card);
			return color1 && color2 && color1 != "none" && color2 != "none" && color1 != color2;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			threaten(player, target) {
				if (target.hp < 1) {
					return 3;
				}
				return 1;
			},
		},
	},
};

export const translate = {
	key_iwasawa: "岩泽雅美",
	iwasawa_yinhang: "引吭",
	iwasawa_yinhang_info: "锁定技，当你的体力值变化1点时，你可以令至多两名角色摸一张牌。",
	iwasawa_mysong: "My Song",
	iwasawa_mysong_info: `锁定技，当你即将进行濒死结算时，取消之。回合开始时，若你的体力值小于1，则你获得技能${get.poptip("iwasawa_fenyin")}直到回合结束。回合结束时，若你的体力值小于1，你死亡。`,
	iwasawa_fenyin: "奋音",
	iwasawa_fenyin_info: "你的回合内，当你使用牌时，若此牌与你于此回合内使用的上一张牌的颜色不同，则你可以摸一张牌。",
	iwasawa_refenyin: "奋音",
	iwasawa_refenyin_info: "锁定技，你的回合内，当一张牌进入弃牌堆后，若本回合内没有过与此牌花色相同的卡牌进入过弃牌堆，则你摸一张牌。",
};

export const rank = "a";

export const rarity = "legend";
