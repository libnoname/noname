import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["xinzenhui", "xinjiaojin"],
	},
};

export const skill = {
	//孙鲁班
	xinzenhui: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length != 1) {
				return false;
			}
			var card = event.card;
			if (card.name != "sha" && (get.type(card, null, false) != "trick" || get.color(card, false) != "black")) {
				return false;
			}
			if (!player.isPhaseUsing() || player.hasSkill("xinzenhui2")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current != event.target && lib.filter.targetEnabled2(card, player, current) && lib.filter.targetInRange(card, player, current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result1 = await player
				.chooseTarget(get.prompt2("xinzenhui"), function (card, player, target) {
					if (player == target) {
						return false;
					}
					var evt = _status.event.getTrigger();
					return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
				})
				.set("ai", function (target) {
					var trigger = _status.event.getTrigger();
					var player = _status.event.player;
					return Math.max(target.countGainableCards(player, "he") ? get.effect(target, { name: "shunshou_copy2" }, player, player) : 0, get.effect(target, trigger.card, player, player));
				})
				.forResult();
			if (!result1.bool) {
				return;
			}
			player.addTempSkill("xinzenhui2", "phaseUseAfter");
			const target = result1.targets[0];
			const str = get.translation(target);
			event.target = target;
			player.logSkill("xinzenhui", target);
			let result2 = { index: 0 };
			if (target.countGainableCards(player, "he")) {
				result2 = await player
					.chooseControl()
					.set("choiceList", ["令" + str + "也成为" + get.translation(trigger.card) + "的目标", "获得" + str + "的一张牌，然后其成为" + get.translation(trigger.card) + "的使用者"])
					.set("ai", function () {
						var trigger = _status.event.getTrigger();
						var player = _status.event.player,
							target = _status.event.getParent().target;
						return (target.countGainableCards(player, "he") ? get.effect(target, { name: "shunshou_copy2" }, player, player) : 0) > get.effect(target, trigger.card, player, player) ? 1 : 0;
					})
					.forResult();
			}
			if (result2.index == 1) {
				trigger.untrigger();
				trigger.getParent().player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
				await player.gainPlayerCard(target, true, "he");
			} else {
				game.log(target, "成为了", trigger.card, "的额外目标");
				trigger.getParent().targets.push(target);
			}
		},
	},
	xinzenhui2: {},
	xinjiaojin: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) && event.source && event.source.hasSex("male");
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player.chooseToDiscard("he", "骄矜：是否弃置一张装备牌防止伤害？", function (card, player) {
				return get.type(card) == "equip";
			});
			next.set("ai", function (card) {
				var player = _status.event.player;
				if (player.hp == 1 || _status.event.getTrigger().num > 1) {
					return 9 - get.value(card);
				}
				if (player.hp == 2) {
					return 8 - get.value(card);
				}
				return 7 - get.value(card);
			});
			next.logSkill = "xinjiaojin";
			const result = await next.forResult();
			if (result.bool) {
				await game.delay(0.5);
				trigger.cancel();
			}
		},
	},
};

export const translate = {
	xin_sunluban: "手杀界孙鲁班",
	xin_sunluban_prefix: "手杀界",
	xinzenhui: "谮毁",
	xinzenhui_info: "出牌阶段限一次。当你使用【杀】或黑色普通锦囊牌指定唯一目标时，你可选择另一名能成为此牌目标的其他角色并选择一项：①令其也成为此牌的目标。②获得其一张牌，然后将此牌的使用者改为该角色。",
	xinjiaojin: "骄矜",
	xinjiaojin_info: "当你受到男性角色造成的伤害时，你可以弃置一张装备牌并防止此伤害。",
	"#xinzenhui1": "本公主说你忤逆，岂能有假？",
	"#xinzenhui2": "不用挣扎了，你们谁都逃不了！",
	"#xinjiaojin1": "狂妄之徒！忘了你自己的身份了吗？",
	"#xinjiaojin2": "和本公主比心机谋算？哼，可笑！",
	"#xin_sunluban:die": "妹妹，姐姐是迫不得已……",
};

export const characterTitle = {
	xin_sunluban: "为虎作伥",
};

export const rank = "bm";

export const rarity = "rare";
