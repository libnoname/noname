import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["decadezishou", "decadezongshi"],
	},
};

export const skill = {
	decadezongshi: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup();
			},
		},
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			return player != _status.currentPhase && player.countCards("h") >= player.getHandcardLimit() && (get.type(event.card) == "delay" || get.color(event.card) == "none");
		},
		async content(event, trigger, player) {
			trigger.excluded.add(player);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (target != _status.currentPhase && target.countCards("h") >= target.getHandcardLimit() && (get.type(card) == "delay" || get.color(card) == "none")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	decadezishou: {
		audio: 2,
		inherit: "rezishou",
		group: "decadezishou_zhiheng",
		ai: {
			threaten: 1.8,
		},
	},
	decadezishou_zhiheng: {
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		sourceSkill: "decadezishou",
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				!player.getHistory("useCard", function (evt) {
					return (
						evt.targets.filter(function (target) {
							return target != player;
						}).length > 0
					);
				}).length
			);
		},
		async content(event, trigger, player) {
			// step 0
			var list = [];
			var hs = player.getCards("h");
			for (var i of hs) {
				list.add(get.suit(i, player));
			}
			const result = await player
				.chooseToDiscard("h", get.prompt("decadezishou"), "弃置任意张花色不同的手牌并摸等量的牌", [1, list.length], function (card, player) {
					if (ui.selected.cards.length) {
						var suit = get.suit(card, player);
						for (var i of ui.selected.cards) {
							if (get.suit(i, player) == suit) {
								return false;
							}
						}
					}
					return true;
				})
				.set("ai", lib.skill.zhiheng.check)
				.set("complexCard", true)
				.forResult();
			if (result.bool) {
				player.logSkill("decadezishou");
				// step 1
				await player.draw(result.cards.length);
			}
		},
	},
	rezishou: {
		audio: "zishou",
		audioname: ["re_liubiao"],
		trigger: { player: "phaseDrawBegin2" },
		check(event, player) {
			return (
				player.countCards("h") <= (player.hasSkill("zongshi") ? player.maxHp : player.hp - 2) ||
				player.skipList.includes("phaseUse") ||
				!player.countCards("h", function (card) {
					return get.tag(card, "damage") && player.hasUseTarget(card);
				})
			);
		},
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += game.countGroup();
			player.addTempSkill("rezishou2");
		},
		ai: {
			threaten: 1.5,
		},
	},
	rezishou2: {
		audio: "rezishou",
		trigger: {
			source: "damageBegin2",
			//player:'phaseJieshuBegin',
		},
		forced: true,
		sourceSkill: "rezishou",
		filter(event, player) {
			if (event.name == "damage") {
				return event.player != player;
			}
			if (player.getHistory("skipped").includes("phaseUse")) {
				return false;
			}
			return (
				player.getHistory("useCard", function (evt) {
					if (evt.targets && evt.targets.length && evt.isPhaseUsing()) {
						var targets = evt.targets.slice(0);
						while (targets.includes(player)) {
							targets.remove(player);
						}
						return targets.length > 0;
					}
					return false;
				}).length == 0
			);
		},
		popup: false,
		async content(event, trigger, player) {
			// step 0
			if (trigger.name == "damage") {
				player.logSkill("rezishou", trigger.player);
				trigger.cancel();
				return;
			} else {
				var filterTarget = function (card, player, target) {
					return (
						target != player &&
						target.countCards("e", function (card) {
							return player.canEquip(card);
						})
					);
				};
				if (
					game.hasPlayer(function (current) {
						return filterTarget(null, player, current);
					})
				) {
					const result = await player
						.chooseTarget(filterTarget, "是否将一名其他角色装备区内的一张牌移动到自己的装备区？")
						.set("ai", function (target) {
							var player = _status.event.player;
							var att = get.attitude(player, target);
							if (att > 0 && !target.hasSkillTag("noe")) {
								return 0;
							}
							var num = 0;
							target.countCards("e", function (card) {
								if (player.canEquip(card)) {
									var eff = get.effect(player, card, player, player);
									if (eff > num) {
										num = eff;
									}
								}
							});
							if (num <= 0) {
								return 0;
							}
							if (att < 0) {
								return num * -att;
							}
							return 1 / num;
						})
						.forResult();
					// step 1
					if (result.bool) {
						var target = result.targets[0];
						event.target = target;
						player.logSkill("rezishou", target);
						const result2 = await player
							.choosePlayerCard(target, "e", "将一张装备牌移至你的装备区")
							.set("filterButton", function (button) {
								return _status.event.player.canEquip(button.link);
							})
							.forResult();
						// step 2
						if (result2 && result2.links && result2.links.length) {
							await game.delay(2);
							await target.$give(result2.links[0], player, false);
							await player.equip(result2.links[0]);
							player.addExpose(0.2);
						}
					}
				}
			}
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	rezishou: "自守",
	rezishou2: "自守",
	rezishou_info: "摸牌阶段，你可以多摸X张牌（X为存活势力数）。若如此做，本回合你对其他角色造成伤害时，防止此伤害。",
	xin_liubiao: "界刘表",
	xin_liubiao_prefix: "界",
	decadezishou: "自守",
	decadezishou_zhiheng: "自守",
	decadezishou_info: "摸牌阶段，你可以多摸X张牌（X为存活势力数）；然后本回合你对其他角色造成伤害时，防止此伤害。结束阶段，若你本回合没有使用牌指定其他角色为目标，你可以弃置任意张花色不同的手牌，然后摸等量的牌。",
	decadezongshi: "宗室",
	decadezongshi_info: "锁定技，你的手牌上限+X（X为存活势力数）。你的回合外，若你的手牌数大于等于手牌上限，则当你成为延时类锦囊牌或无颜色的牌的目标后，你令此牌对你无效。",
	"#decadezishou1": "恩威并著，从容自保！",
	"#decadezishou2": "据有荆州，以观世事！",
	"#decadezongshi1": "汉室江山，气数未尽！",
	"#decadezongshi2": "我刘氏一族，皆海内之俊杰也！",
	"#xin_liubiao:die": "人心不古！",
};

export const characterTitle = {
	xin_liubiao: "跨蹈汉南",
};

export const rank = "bp";

export const rarity = "rare";
