import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_xusheng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["decadepojun"],
	},
};

export const skill = {
	decadepojun: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		direct: true,
		filter(event, player) {
			return event.card.name == "sha" && event.target.hp > 0 && event.target.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			// step 0
			const next = player.choosePlayerCard(trigger.target, "he", [1, Math.min(trigger.target.hp, trigger.target.countCards("he"))], get.prompt("decadepojun", trigger.target), "allowChooseAll");
			next.set("ai", function (button) {
				if (!_status.event.goon) {
					return 0;
				}
				const val = get.value(button.link);
				if (button.link == _status.event.target.getEquip(2)) {
					return 2 * (val + 3);
				}
				return val;
			});
			next.set("goon", get.attitude(player, trigger.target) <= 0);
			next.set("forceAuto", true);
			const result = await next.forResult();
			// step 1
			if (result.bool) {
				event.cards = result.cards;
				const target = trigger.target;
				player.logSkill("decadepojun", trigger.target);
				target.addSkill("decadepojun2");
				const next = target.addToExpansion(result.cards, "giveAuto", target);
				next.gaintag.add("decadepojun2");
				await next;
			} else {
				return;
			}
			// step 2
			let discard = false,
				draw = false;
			for (const i of event.cards) {
				const type = get.type2(i);
				if (type == "equip") {
					discard = true;
				}
				if (type == "trick") {
					draw = true;
				}
			}
			let result2;
			if (discard) {
				event.equip = true;
				result2 = await player
					.chooseButton(
						[
							"选择一张牌置入弃牌堆",
							event.cards.filter(function (card) {
								return get.type(card) == "equip";
							}),
						],
						true
					)
					.set("ai", function (button) {
						return get.value(button.link, _status.event.getTrigger().target);
					})
					.forResult();
			}
			if (draw) {
				event.draw = true;
			}
			// step 3
			if (event.equip && result2 && result2.links && result2.links.length) {
				await trigger.target.loseToDiscardpile(result2.links);
			}
			if (event.draw) {
				await player.draw();
			}
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (get.attitude(player, arg.target) > 0) {
					return false;
				}
				if (tag == "directHit_ai") {
					return arg.target.hp >= Math.max(1, arg.target.countCards("h") - 1);
				}
				if (arg && arg.name == "sha" && arg.target.getEquip(2)) {
					return true;
				}
				return false;
			},
		},
	},
	decadepojun2: {
		trigger: { global: "phaseEnd" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "decadepojun",
		filter(event, player) {
			return player.getExpansions("decadepojun2").length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("decadepojun2");
			game.log(player, "收回了" + get.cnNumber(cards.length) + "张“破军”牌");
			await player.gain(cards, "draw");
			player.removeSkill("decadepojun2");
		},
		intro: {
			markcount: "expansion",
			mark(dialog, storage, player) {
				var cards = player.getExpansions("decadepojun2");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return "共有" + get.cnNumber(cards.length) + "张牌";
				}
			},
		},
	},
};

export const translate = {
	xin_xusheng: "界徐盛",
	xin_xusheng_prefix: "界",
	decadepojun: "破军",
	decadepojun2: "破军",
	decadepojun_info: "当你使用【杀】指定目标后，你可以将其的至多X张牌置于其武将牌上（X为其体力值）。若这些牌中：有装备牌，你将这些装备牌中的一张置于弃牌堆；有锦囊牌，你摸一张牌。其于回合结束时获得其武将牌上的这些牌。",
	"#decadepojun1": "奋身出命，为国建功！",
	"#decadepojun2": "披甲持戟，先登陷陈！",
	"#xin_xusheng:die": "文向已无憾矣！",
};

export const characterTitle = {
	xin_xusheng: "整军经武",
};

export const rank = "bm";

export const rarity = "rare";
