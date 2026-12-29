import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["xiaoji", "rejieyin"],
	},
};

export const skill = {
	rejieyin: {
		audio: 2,
		enable: "phaseUse",
		filterCard: true,
		usable: 1,
		position: "he",
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		check(card) {
			var player = _status.event.player;
			if (get.position(card) == "e") {
				var subtype = get.subtype(card);
				if (
					!game.hasPlayer(function (current) {
						return current != player && get.attitude(player, current) > 0 && !current.countCards("e", { subtype: subtype });
					})
				) {
					return 0;
				}
				if (player.countCards("h", { subtype: subtype })) {
					return 20 - get.value(card);
				}
				return 10 - get.value(card);
			} else {
				if (player.countCards("e")) {
					return 0;
				}
				if (player.countCards("h", { type: "equip" })) {
					return 0;
				}
				return 8 - get.value(card);
			}
		},
		filterTarget(card, player, target) {
			if (!target.hasSex("male")) {
				return false;
			}
			var card = ui.selected.cards[0];
			if (!card) {
				return false;
			}
			if (get.position(card) == "e" && !target.canEquip(card)) {
				return false;
			}
			return true;
		},
		discard: false,
		delay: false,
		lose: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			let result;

			// step 0
			if (get.position(cards[0]) == "e") {
				result = { index: 0 };
			} else if (get.type(cards[0]) != "equip" || !target.canEquip(cards[0])) {
				result = { index: 1 };
			} else {
				result = await player
					.chooseControl()
					.set("choiceList", ["将" + get.translation(cards[0]) + "置入" + get.translation(target) + "的装备区", "弃置" + get.translation(cards[0])])
					.set("ai", () => 1)
					.forResult();
			}

			// step 1
			if (result.index == 0) {
				player.$give(cards, target, false);
				await target.equip(cards[0]);
			} else {
				await player.discard(cards);
			}

			// step 2
			if (player.hp > target.hp) {
				await player.draw();
				if (target.isDamaged()) {
					await target.recover();
				}
			} else if (player.hp < target.hp) {
				await target.draw();
				if (player.isDamaged()) {
					await player.recover();
				}
			}
		},
		ai: {
			order() {
				var player = _status.event.player;
				var es = player.getCards("e");
				for (var i = 0; i < es.length; i++) {
					if (player.countCards("h", { subtype: get.subtype(es[i]) })) {
						return 10;
					}
				}
				return 2;
			},
			result: {
				player(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					let card = ui.selected.cards[0],
						val = -get.value(card, player) / 6;
					if (get.position(card) == "e") {
						val += 2;
					}
					if (player.hp > target.hp) {
						val++;
					} else if (player.hp < target.hp && player.isDamaged()) {
						val += get.recoverEffect(player, player, player) / get.attitude(player, player);
					}
					return val;
				},
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					let card = ui.selected.cards[0],
						val = get.position(card) == "e" ? get.value(card, target) / 6 : 0;
					if (target.hp > player.hp) {
						val++;
					} else if (target.hp < player.hp && target.isDamaged()) {
						val += get.recoverEffect(target, target, target) / get.attitude(target, target);
					}
					return val;
				},
			},
		},
	},
};

export const translate = {
	re_sunshangxiang: "界孙尚香",
	re_sunshangxiang_prefix: "界",
	rejieyin: "结姻",
	rejieyin_info: "出牌阶段限一次，你可以选择一名男性角色并弃置一张手牌或将装备区内的一张装备牌置于其装备区，你与其体力较高的角色摸一张牌，体力值较低的角色回复1点体力。",
	"#rejieyin1": "得遇夫君，妾身福分。",
	"#rejieyin2": "随夫嫁娶，宜室宜家。",
	"#re_sunshangxiang:die": "哎呀，这次弓箭射歪了。",
	"#xiaoji_re_sunshangxiang1": "剑利弓急，你可打不过我的。",
	"#xiaoji_re_sunshangxiang2": "我会的武器，可多着呢。",
};

export const characterTitle = {
	re_sunshangxiang: "不让须眉",
};

export const rank = "b";

export const rarity = "rare";
