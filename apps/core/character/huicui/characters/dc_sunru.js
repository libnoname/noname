import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sunru: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["xiecui", "youxu"],
	},
};

export const skill = {
	//孙茹
	xiecui: {
		audio: 2,
		trigger: { global: "damageBegin1" },
		filter(event, player) {
			var source = event.source;
			if (!source || source != _status.currentPhase || event.getParent().type != "card") {
				return false;
			}
			return !source.hasHistory("sourceDamage", function (evt) {
				return evt.getParent().type == "card";
			});
		},
		logTarget: "source",
		prompt2(event, player) {
			var str = "令" + get.translation(event.player) + "即将受到的";
			str += "" + event.num + "点";
			if (event.hasNature("linked")) {
				str += get.translation(event.nature) + "属性";
			}
			str += "伤害+1";
			if (event.source.group == "wu") {
				var cards = event.cards.filterInD();
				if (cards.length) {
					str += "；然后" + get.translation(event.source) + "获得" + get.translation(cards) + "，且本回合的手牌上限+1";
				}
			}
			return str;
		},
		check(event, player) {
			var att = get.attitude(player, event.player);
			if (att < 0) {
				if (event.source.group != "wu" || !event.cards.filterInD().length) {
					return true;
				}
				return get.attitude(player, event.source) > 0;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.num++;
			var source = trigger.source;
			if (source.group == "wu") {
				var cards = trigger.cards.filterInD();
				if (cards.length > 0) {
					source.gain(cards, "gain2");
					source.addMark("xiecui_effect", 1, false);
					source.addTempSkill("xiecui_effect");
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: {
					maxHandcard: (player, num) => num + player.countMark("xiecui_effect"),
				},
				marktext: "翠",
				onremove: true,
				intro: { content: "手牌上限+#" },
			},
		},
		ai: { threaten: 1.75 },
	},
	youxu: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		logTarget: "player",
		filter(event, player) {
			return event.player.countCards("h") > event.player.hp;
		},
		check(event, player) {
			if (get.attitude(player, event.player) <= 0) {
				return true;
			} else {
				return game.hasPlayer(function (current) {
					return current != event.player && current.isDamaged() && current.isMinHp() && get.attitude(player, current) > 0 && get.recoverEffect(current, player, player) > 0;
				});
			}
		},
		async content(event, trigger, player) {
			const cardResult = player == trigger.player ? await player.chooseCard("h", true, "请展示一张手牌").forResult() : await player.choosePlayerCard(trigger.player, true, "h").forResult();
			if (!cardResult.bool) return;
			const card = cardResult.cards[0];
			var str = get.translation(player);
			if (player != trigger.player) {
				str += "对" + get.translation(trigger.player);
			}
			str += "发动了【忧恤】";
			player.showCards(card, str);
			if (!game.hasPlayer(current => current != trigger.player)) return;
			const targetResult = await player
				.chooseTarget("令一名角色获得" + get.translation(card), "若其体力值为全场最少，则其回复1点体力", true, function (card, player, target) {
					return target != _status.event.getTrigger().player;
				})
				.set("ai", function (target) {
					var player = _status.event.player,
						att = get.attitude(player, target);
					if (att < 0) {
						return 0;
					}
					if (target.isDamaged() && target.isMinHp && get.recoverEffect(target, player, player) > 0) {
						return 4 * att;
					}
					return att;
				})
				.forResult();
			if (!targetResult.bool) return;
			const target = targetResult.targets[0];
			player.line(target, "green");
			target.gain(card, trigger.player, "give").giver = player;
			if (target.isMinHp()) {
				target.recover();
			}
		},
	},
};

export const translate = {
	dc_sunru: "孙茹",
	xiecui: "撷翠",
	xiecui_info: "当有角色于回合内第一次因执行牌的效果而造成伤害时，你可以令此伤害+1。若其势力为吴，则该角色获得此伤害牌对应的实体牌，且其本回合的手牌上限+1。",
	youxu: "忧恤",
	youxu_info: "一名角色A的回合结束时，若其手牌数大于体力值，则你可以展示A的一张手牌，然后将此牌交给另一名角色B。若B的体力值为全场最少，则B回复1点体力。",
	"#xiecui1": "东隅既得，亦收桑榆。",
	"#xiecui2": "江东多娇，锦花相簇。",
	"#youxu1": "积富之家，当恤众急。",
	"#youxu2": "周忧济难，请君恤之。",
	"#dc_sunru:die": "伯言，抗儿便托付于你了……",
};

export const characterTitle = {
	dc_sunru: "呦呦鹿鸣",
};

export const rank = "am";

export const rarity = "epic";
