import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_yuji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["reguhuo"],
	},
};

export const skill = {
	reguhuo: {
		audio: 2,
		derivation: "rechanyuan",
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			return lib.inpile.includes(name) && player.countCards("h") > 0 && !player.hasSkill("reguhuo_used");
		},
		filter(event, player) {
			if (!player.countCards("hs") || player.hasSkill("reguhuo_used")) {
				return false;
			}
			for (var i of lib.inpile) {
				var type = get.type(i);
				if ((type == "basic" || type == "trick") && event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
					return true;
				}
				if (i == "sha") {
					for (var j of lib.inpile_nature) {
						if (event.filterCard(get.autoViewAs({ name: i, nature: j }, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog() {
				var list = [];
				for (var i of lib.inpile) {
					var type = get.type(i);
					if (type == "basic" || type == "trick") {
						list.push([type, "", i]);
					}
					if (i == "sha") {
						for (var j of lib.inpile_nature) {
							list.push(["基本", "", "sha", j]);
						}
					}
				}
				return ui.create.dialog("蛊惑", [list, "vcard"]);
			},
			filter(button, player) {
				var evt = _status.event.getParent();
				return evt.filterCard(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"), player, evt);
			},
			check(button) {
				var player = _status.event.player;
				var rand = _status.event.getParent().getRand("reguhuo");
				var hasEnemy = game.hasPlayer(function (current) {
					return current != player && !current.hasSkill("rechanyuan") && (get.realAttitude || get.attitude)(current, player) < 0;
				});
				var card = { name: button.link[2], nature: button.link[3] };
				var val = _status.event.getParent().type == "phase" ? player.getUseValue(card) : 1;
				if (val <= 0) {
					return 0;
				}
				if (hasEnemy && rand > 0.3) {
					if (
						!player.countCards("h", function (cardx) {
							if (card.name == cardx.name) {
								if (card.name != "sha") {
									return true;
								}
								return get.is.sameNature(card, cardx);
							}
							return false;
						})
					) {
						return 0;
					}
					return 3 * val;
				}
				return val;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						number: null,
					},
					filterCard(card, player, target) {
						var result = true;
						var suit = card.suit,
							number = card.number;
						card.suit = "none";
						card.number = null;
						var mod = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod != "unchanged") {
							result = mod;
						}
						card.suit = suit;
						card.number = number;
						return result;
					},
					position: "hs",
					ignoreMod: true,
					ai1(card) {
						var player = _status.event.player;
						var hasEnemy = game.hasPlayer(function (current) {
							return current != player && !current.hasSkill("rechanyuan") && (get.realAttitude || get.attitude)(current, player) < 0;
						});
						var rand = _status.event.getRand("reguhuo");
						var cardx = lib.skill.reguhuo_backup.viewAs;
						if (hasEnemy && rand > 0.3) {
							if (card.name == cardx.name && (card.name != "sha" || get.is.sameNature(card, cardx))) {
								return 10;
							}
							return 0;
						}
						return 6 - get.value(card);
					},
					async precontent(event, trigger, player) {
						const { result } = event;
						player.logSkill("reguhuo");
						player.addTempSkill("reguhuo_guess");
						const card = result.cards[0];
						result.card.suit = get.suit(card);
						result.card.number = get.number(card);
					},
				};
			},
			prompt(links) {
				return "将一张手牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			fireAttack: true,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("hs") || player.hasSkill("reguhuo_used")) {
					return false;
				}
			},
			order: 10,
			result: {
				player: 1,
			},
			threaten: 1.3,
		},
		subSkill: {
			backup: {},
			used: { charlotte: true },
			guess: {
				trigger: {
					player: ["useCardBefore", "respondBefore"],
				},
				forced: true,
				silent: true,
				popup: false,
				charlotte: true,
				firstDo: true,
				sourceSkill: "reguhuo",
				filter(event, player) {
					return event.skill && event.skill.indexOf("reguhuo_") == 0;
				},
				async content(event, trigger, player) {
					// step 0
					player.addTempSkill("reguhuo_used");
					event.fake = false;
					const card = trigger.cards[0];
					if (card.name != trigger.card.name || (card.name == "sha" && !get.is.sameNature(trigger.card, card))) {
						event.fake = true;
					}
					player.line(trigger.targets, get.nature(trigger.card));
					event.cardTranslate = get.translation(trigger.card.name);
					trigger.card.number = get.number(card);
					trigger.card.suit = get.suit(card);
					trigger.skill = "reguhuo_backup";
					if (trigger.card.name == "sha" && get.natureList(trigger.card).length) {
						event.cardTranslate = get.translation(trigger.card.nature) + event.cardTranslate;
					}
					player.popup(event.cardTranslate, trigger.name == "useCard" ? "metal" : "wood");
					event.prompt = "是否质疑" + get.translation(player) + "声明的" + event.cardTranslate + "？";
					game.log(player, "声明了", "#y" + event.cardTranslate);
					event.targets = game
						.filterPlayer(function (current) {
							return current != player && !current.hasSkill("rechanyuan");
						})
						.sortBySeat();
					event.targets2 = event.targets.slice(0);
					player.lose(card, ui.ordering).relatedEvent = trigger;
					if (!event.targets.length) {
						event.betrays = [];
						// Skip to step 3
						for (const i of event.targets2) {
							i.popup("不质疑", "wood");
							game.log(i, "#g不质疑");
						}
						game.delay();
						player.showCards(trigger.cards);
						return;
					}
					event.betrays = [];

					// step 1
					let list = event.targets.map(function (target) {
						return [target, [event.prompt, [["reguhuo_ally", "reguhuo_betray"], "vcard"]], true];
					});
					const result = await player
						.chooseButtonOL(list)
						.set("switchToAuto", function () {
							_status.event.result = "ai";
						})
						.set("processAI", function () {
							let choice = Math.random() > 0.5 ? "reguhuo_ally" : "reguhuo_betray";
							const playerx = _status.event.player;
							const evt = _status.event.getParent("reguhuo_guess");
							if (playerx.hp <= 1 || (evt && (get.realAttitude || get.attitude)(playerx, evt.player) >= 0)) {
								choice = "reguhuo_ally";
							}
							return {
								bool: true,
								links: [["", "", choice]],
							};
						})
						.forResult();

					// step 2
					for (const i in result) {
						if (result[i].links[0][2] == "reguhuo_betray") {
							const current = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
							event.betrays.push(current);
							current.addExpose(0.2);
						}
					}

					// step 3
					for (const i of event.targets2) {
						const b = event.betrays.includes(i);
						i.popup(b ? "质疑" : "不质疑", b ? "fire" : "wood");
						game.log(i, b ? "#y质疑" : "#g不质疑");
					}
					game.delay();

					// step 4
					player.showCards(trigger.cards);
					if (event.betrays.length) {
						event.betrays.sortBySeat();
						if (event.fake) {
							game.asyncDraw(event.betrays);
							trigger.cancel();
							trigger.getParent().goto(0);
							game.log(player, "声明的", "#y" + event.cardTranslate, "作废了");
						} else {
							const next = game.createEvent("reguhuo_final", false);
							event.next.remove(next);
							trigger.after.push(next);
							next.targets = event.betrays;
							next.setContent(lib.skill.reguhuo_guess.contentx);
						}
					}

					// step 5
					game.delayx();
				},
				async contentx(event, trigger, player) {
					// process a copy of targets to mimic original step-goto loop
					const targets = (event.targets || []).slice(0);
					let result;
					while (targets.length) {
						const target = targets.shift();
						if (!target.isIn()) {
							continue;
						}
						event.target = target;

						// step 0 -> await the choice
						result = await target
							.chooseToDiscard({
								prompt: "弃置一张牌或失去1点体力",
								ai: card => 9 - get.value(card),
							})
							.forResult();
						if (!target.isIn()) {
							continue;
						}

						// step 1
						if (!result?.bool) {
							await target.loseHp();
						}

						// step 2
						await target.addSkills("rechanyuan");
					}
				},
			},
		},
	},
	rechanyuan: {
		init(player, skill) {
			if (player.hp <= 1) {
				player.logSkill(skill);
			}
			player.addSkillBlocker(skill);
		},
		onremove(player, skill) {
			player.removeSkillBlocker(skill);
		},
		skillBlocker(skill, player) {
			return skill != "chanyuan" && skill != "rechanyuan" && !lib.skill[skill].charlotte && !lib.skill[skill].persevereSkill && player.hp <= 1;
		},
		mark: true,
		intro: {
			content(storage, player, skill) {
				var str = "<li>锁定技，你不能于〖蛊惑〗的结算流程中进行质疑。当你的体力值不大于1时，你的其他技能失效。";
				var list = player.getSkills(null, false, false).filter(function (i) {
					return lib.skill.rechanyuan.skillBlocker(i, player);
				});
				if (list.length) {
					str += "<br><li>失效技能：" + get.translation(list);
				}
				return str;
			},
		},
		audio: 2,
		trigger: { player: "changeHp" },
		filter(event, player) {
			if (event.changedHp == 0) {
				return false;
			}
			return get.sgn(player.hp - 1.5) != get.sgn(player.hp - 1.5 - event.changedHp);
		},
		forced: true,
		async content(event, trigger, player) {},
	},
};

export const translate = {
	xin_yuji: "界于吉",
	xin_yuji_prefix: "界",
	reguhuo: "蛊惑",
	reguhuo_info: `每名角色的回合限一次，你可以扣置一张手牌当作一张基本牌或普通锦囊牌使用或打出。其他角色同时选择是否质疑。然后，你展示此牌。若有质疑的角色：若此牌为假，则此牌作废，且所有质疑者各摸一张牌；为真，则所有质疑角色于此牌结算完成后依次弃置一张牌或失去1点体力，并获得技能${get.poptip("rechanyuan")}。`,
	rechanyuan: "缠怨",
	rechanyuan_info: `锁定技。你不能于${get.poptip("reguhuo")}的结算流程中进行质疑。当你的体力值不大于1时，你的其他技能失效。`,
	reguhuo_ally: "信任",
	reguhuo_betray: "质疑",
	reguhuo_ally_bg: "真",
	reguhuo_betray_bg: "假",
	"#reguhuo1": "这牌，猜对了吗？",
	"#reguhuo2": "真真假假，虚实难测。",
	"#xin_yuji:die": "符水失效，此病难医……",
	"#rechanyuan1": "此咒甚重，怨念缠身。",
	"#rechanyuan2": "不信吾法，无福之缘。",
};

export const characterTitle = {
	xin_yuji: "缠怨索魂",
};

export const rank = "c";

export const rarity = "rare";
