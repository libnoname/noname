import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_yanghu: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["nsbizhao", "nsqingde", "nsyidi"],
		hasHiddenSkill: true,
	},
};

export const skill = {
	nsbizhao: {
		trigger: { player: "showCharacterAfter" },
		forced: true,
		hiddenSkill: true,
		filter(event, player) {
			return (
				event.toShow?.some(name => {
					return get.character(name, 3).includes("nsbizhao");
				}) && player != _status.currentPhase
			);
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_effect", { player: "phaseBeginStart" });
			player.addMark(event.name + "_effect", 1, false);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "其他角色至自己的距离+#" },
				mod: {
					globalTo(source, player, distance) {
						return distance + player.countMark("nsbizhao_effect");
					},
				},
			},
		},
	},
	nsqingde: {
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		usable: 1,
		filter(event, player) {
			if (!event.card || !event.cards || event.player == event.source || (event.card.name != "sha" && get.type(event.card) != "trick") || event.cards.filterInD().length != 1) {
				return false;
			}
			var target = lib.skill.nsqingde.logTarget(event, player);
			if (player.hasSkillTag("noCompareSource") || target.hasSkillTag("noCompareTarget")) {
				return false;
			}
			return target.countCards("h") > 0;
		},
		logTarget(event, player) {
			if (player == event.source) {
				return event.player;
			}
			return event.source;
		},
		check(event, player) {
			var target = lib.skill.nsqingde.logTarget(event, player);
			return get.attitude(player, target) <= 0;
		},
		async content(event, trigger, player) {
			let result;

			const target = lib.skill.nsqingde.logTarget(trigger, player);
			const next = player.chooseToCompare(target);
			if (event.triggername == "damageSource") {
				next.set("small", true);
			}
			next.fixedResult ??= {};
			next.fixedResult[player.playerid] = trigger.cards.filterInD()[0];
			result = await next.forResult();

			if (result.tie) {
				return;
			}

			let win = result.bool;
			if (event.triggername == "damageSource") {
				win = !win;
			}
			const target2 = win ? player : target;

			if (event.triggername == "damageSource") {
				result = await player
					.chooseBool("是否令" + get.translation(target2) + "摸两张牌？")
					.set("ai", () => get.attitude(player, target2) > 0)
					.forResult();
				if (result.bool) {
					await target2.draw(2);
				}
				return;
			}

			if (!target2.isDamaged()) {
				return;
			}

			result = await player
				.chooseBool("是否令" + get.translation(target2) + "回复1点体力？")
				.set("ai", () => get.attitude(player, target2) > 0)
				.forResult();
			if (result.bool) {
				await target2.recover();
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (target.storage.counttrigger && target.storage.counttrigger.nsqingde) {
						return;
					}
					var num = get.number(card);
					if (typeof num == "number") {
						if (target.hasSkillTag("noCompareSource") || player.hasSkillTag("noCompareTarget")) {
							return;
						}
						var hs = player.getCards("h");
						if (card.cards) {
							hs.removeArray(card.cards);
						}
						if (ui.selected.cards) {
							hs.removeArray(ui.selected.cards);
						}
						if (!hs.length) {
							return;
						}
						for (var i of hs) {
							if (get.number(i) >= num) {
								return;
							}
							if (player.hasSkill("tianbian") && get.suit(card) == "heart") {
								return;
							}
						}
						return "zerotarget";
					}
				},
			},
		},
	},
	nsyidi: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			var player = _status.event.player;
			if (get.type(card) == "basic") {
				if (
					game.hasPlayer(function (current) {
						return get.attitude(current, player) > 0 && current.getUseValue(card) > player.getUseValue(card, null, true);
					})
				) {
					return 5 + Math.random();
				}
				return 0;
			}
			if (
				game.hasPlayer(function (current) {
					return get.attitude(current, player) > 0 && !current.hasJudge("lebu") && current.getUseValue(card) > player.getUseValue(card);
				})
			) {
				return 4.7 + Math.random();
			}
			if (
				card.name == "wuxie" &&
				game.hasPlayer(function (current) {
					return get.attitude(current, player) > 0;
				})
			) {
				return 5 + Math.random();
			}
			return 4 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			let result;

			// step 0
			result = await player.give(cards, target, "visible").forResult();
			if (get.type(cards[0], player) != "basic") {
				await player.draw().forResult();
				return;
			}

			// step 1
			if (target.getCards("h").includes(cards[0]) && target.hasUseTarget(cards[0])) {
				await target.chooseUseTarget(cards[0]).forResult();
			}
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					if (!ui.selected.cards.length || get.type(ui.selected.cards[0], player) == "basic") {
						return 0;
					}
					if (get.value(ui.selected.cards[0]) < 4) {
						return 2;
					}
					return 0.5;
				},
				target: 1,
			},
		},
	},
};

export const translate = {
	ns_yanghu: "羊祜",
	nsbizhao: "避召",
	nsbizhao_info: "隐匿技，锁定技，当你于回合外明置此武将牌后，其他角色计算与你的距离+1直至你的回合开始。",
	nsqingde: "清德",
	nsqingde_info: "每回合限一次，当你使用【杀】或普通锦囊牌对其他角色造成伤害后，你可使用该牌与受到伤害的角色拼点。你可令输的角色摸两张牌；当你受到其他角色使用【杀】或普通锦囊牌造成的伤害后，可使用该牌与伤害来源拼点。你可令赢的角色回复1点体力。",
	nsyidi: "遗敌",
	nsyidi_info: "出牌阶段限一次，你可展示一张手牌，然后将其交给一名其他角色。若为基本牌，该角色可使用此牌；若不为基本牌，你摸一张牌。",
};

export const characterTitle = {
	ns_yanghu: "#ginCenv",
};

export const rank = "am";

export const rarity = "epic";
