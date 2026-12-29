import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gongsunkang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["juliao", "taomie"],
		names: "公孙|康",
	},
};

export const skill = {
	//公孙康
	juliao: {
		mod: {
			globalTo(from, to, distance) {
				return distance + game.countGroup() - 1;
			},
		},
	},
	taomie: {
		audio: 3,
		group: ["taomie1", "taomie2", "taomie3"],
		trigger: { source: "damageBegin1" },
		forced: true,
		locked: false,
		direct: true,
		filter(event, player) {
			return event.player.hasMark("taomie");
		},
		async content(event, trigger, player) {
			player.logSkill(Math.random() < 0.5 ? "taomie2" : "taomie3", trigger.player);
			const target = get.translation(trigger.player);
			const result1 = await player
				.chooseControl()
				.set("prompt", "讨灭：请选择一项")
				.set("choiceList", ["令即将对" + target + "造成的伤害+1", "获得" + target + "的一张牌，并可将其交给另一名其他角色", "依次执行以上所有选项，并移去" + target + "的“讨灭”标记"])
				.set("ai", function () {
					var evt = _status.event.getTrigger();
					var player = _status.event.player;
					var target = evt.player;
					var bool1 = !target.hasSkillTag("filterDamage", null, {
						player: player,
						card: evt.card,
					});
					var bool2 = get.effect(target, { name: "shunshou" }, player, player) > 0;
					if (bool1 && bool2 && target.hp <= evt.num + 1) {
						return 2;
					}
					if (bool1) {
						return 0;
					}
					return 1;
				})
				.forResult();
			if (result1.index == 2) {
				trigger.taomie_player = trigger.player;
				trigger.player.addTempSkill("taomie4");
			}
			if (result1.index != 1) {
				trigger.num++;
			}
			if (result1.index == 0 || !trigger.player.countGainableCards(player, "hej")) {
				return;
			}
			const result2 = await player.gainPlayerCard(trigger.player, "hej", true).forResult();
			const card = result2.cards[0];
			if (
				card &&
				player.getCards("h").includes(card) &&
				game.hasPlayer(function (current) {
					return current != player && current != trigger.player;
				})
			) {
				event.card = card;
				const result3 = await player
					.chooseTarget("是否将" + get.translation(card) + "交给一名其他角色？", function (card, player, target) {
						return target != player && target != _status.event.getTrigger().player;
					})
					.set("ai", function (target) {
						const event = get.event();
						const { player, giveCheck } = event;
						const card = event.getParent().card;
						if (target.hasSkillTag("nogain") || !player.needsToDiscard() || giveCheck === false) {
							return 0;
						}
						if (typeof giveCheck === "number") {
							if (target.getUseValue(card) < giveCheck) {
								return 0;
							}
						}
						return get.attitude(player, target) / (1 + target.countCards("h"));
					})
					.set(
						"giveCheck",
						(function () {
							if (!player.needsToDiscard() || player.hasValueTarget(card, null, false)) {
								return false;
							}
							return player.getUseValue(card);
						})()
					)
					.forResult();
				if (result3.bool) {
					const target3 = result3.targets[0];
					player.line(target3);
					await player.give(card, target3);
				}
			}
		},
		mod: {
			inRangeOf(from, to) {
				if (from.hasMark("taomie")) {
					return true;
				}
			},
			inRange(from, to) {
				if (to.hasMark("taomie")) {
					return true;
				}
			},
		},
		intro: {
			content: "mark",
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (target && get.tag(card, "damage") && target.hasMark("taomie")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return;
						}
						if (get.attitude(player, target) > 0) {
							return 0.7;
						}
						return 1.2;
					}
				},
			},
		},
	},
	taomie1: {
		audio: true,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		sourceSkill: "taomie",
		logTarget(trigger, player) {
			if (player == trigger.player) {
				return trigger.source;
			}
			return trigger.player;
		},
		filter(event, player) {
			var target = lib.skill.taomie1.logTarget(event, player);
			return target && target.isIn() && !target.hasMark("taomie");
		},
		check(event, player) {
			var target = lib.skill.taomie1.logTarget(event, player);
			if (get.attitude(player, target) > 0) {
				return false;
			}
			var target0 = game.findPlayer(function (current) {
				return current.hasMark("taomie");
			});
			if (!target0) {
				return true;
			}
			var eff1 = 0,
				eff2 = 0;
			player.countCards("h", function (card) {
				if (!get.tag(card, "damage")) {
					return false;
				}
				if (player.hasValueTarget(card, null, true) > 0) {
					if (player.canUse(card, target, null, true)) {
						var eff = get.effect(target, card, player, player);
						if (eff > 0) {
							eff1 += eff;
						}
					}
					if (player.canUse(card, target0, null, true)) {
						var eff = get.effect(target0, card, player, player);
						if (eff > 0) {
							eff2 += eff;
						}
					}
				}
			});
			return eff1 > eff2;
		},
		prompt2(event, player) {
			var target = lib.skill.taomie1.logTarget(event, player);
			var str = "令" + get.translation(target) + "获得“讨灭”标记";
			if (
				game.hasPlayer(function (current) {
					return current.hasMark("taomie");
				})
			) {
				str += "，并移去场上已有的“讨灭”标记";
			}
			return str;
		},
		async content(event, trigger, player) {
			game.countPlayer(function (current) {
				var num = current.countMark("taomie");
				if (num) {
					current.removeMark("taomie");
				}
			});
			lib.skill.taomie1.logTarget(trigger, player).addMark("taomie", 1);
		},
	},
	taomie2: { audio: true },
	taomie3: { audio: true },
	taomie4: {
		trigger: {
			global: ["damageAfter", "damageCancelled", "damageZero"],
			player: "dieBegin",
		},
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "taomie",
		filter(event, player) {
			return player.hasMark("taomie") && (event.name == "die" || event.taomie_player == player);
		},
		async content(event, trigger, player) {
			player.removeMark("taomie", player.countMark("taomie"));
			player.removeSkill("taomie2");
		},
	},
};

export const translate = {
	gongsunkang: "公孙康",
	juliao: "据辽",
	juliao_info: "锁定技，其他角色计算与你的距离始终+X（X为场上势力数-1）。",
	taomie: "讨灭",
	taomie1: "讨灭",
	taomie2: "讨灭",
	taomie3: "讨灭",
	taomie4: "讨灭",
	taomie_info: "当你受到伤害后或当你造成伤害后，你可以令伤害来源或受伤角色获得“讨灭”标记（如场上已有标记则转移给该角色）；你和拥有“讨灭”标记的角色视为在彼此的攻击范围内，且当你对该角色造成伤害时，选择一项：1. 此伤害+1；2. 你获得其区域内的一张牌并可将之交给另一名角色；3. 依次执行前两项并于伤害结算后弃置其“讨灭”标记。",
	"#taomie1": "犯我辽东疆界，必遭后报！",
	"#taomie2": "韩濊之乱，再无可生之机！",
	"#taomie3": "颅且远行万里，要席何用？",
	"#gongsunkang:die": "枭雄一世，何有所憾！",
};

export const characterTitle = {
	gongsunkang: "沸流腾蛟",
};

export const characterIntro = {
	gongsunkang: "公孙康（生卒年不详），辽东襄平（今辽宁辽阳）人。东汉末年辽东地区割据军阀，辽东太守公孙度长子（一作庶子）、车骑将军公孙恭之兄。公孙康在其父死后继任辽东太守。建安十二年（207年），擒斩图谋不轨的袁尚、袁熙兄弟，将其首级献予曹操，被拜为左将军，封襄平侯。建安十四年（209年），公孙康大破高句丽，陷其国都，并讨伐韩濊，设置带方郡。死后因二子年幼，由公孙恭继任。曹丕称帝后，被追赠为大司马。",
};

export const rank = "a";

export const rarity = "legend";
