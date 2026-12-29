import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuantanyuanshang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["neifa"],
		names: "袁|谭-袁|尚",
	},
};

export const skill = {
	//二袁
	neifa: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		async content(event, trigger, player) {
			_status.noclearcountdown = true;
			let result;
			if (
				game.hasPlayer(function (current) {
					return current.countGainableCards(player, "ej") > 0;
				})
			) {
				result = await player
					.chooseControl("cancel2")
					.set("choiceList", ["摸两张牌，然后弃置一张牌", "获得场上的一张牌，然后弃置一张牌"])
					.set("prompt", get.prompt("neifa"))
					.set("ai", function () {
						if (
							game.hasPlayer(function (current) {
								var att = get.attitude(player, current);
								if (att == 0) {
									return false;
								}
								if (att < 0) {
									return (
										current.countCards("e", function (card) {
											return get.value(card, current) > 5;
										}) > 0
									);
								}
								return (
									current.countCards("ej", function (card) {
										return get.position(card) == "j" || get.value(card, current) <= 0;
									}) > 0
								);
							})
						) {
							return 1;
						}
						return 0;
					})
					.forResult();
			} else {
				result = await player.chooseControl("ok", "cancel2").set("prompt", get.prompt2("neifa")).forResult();
			}
			if (result.control == "cancel2") {
				delete _status.noclearcountdown;
				if (!_status.noclearcountdown) {
					game.stopCountChoose();
				}
				event.finish();
				return;
			} else if (result.index == 1) {
				const result2 = await player
					.chooseTarget("请选择一名角色，获得其装备区或判定区内的一张牌", true, function (card, player, target) {
						return target.countGainableCards(player, "ej") > 0;
					})
					.set("ai", function (target) {
						var player = _status.event.player;
						var att = get.attitude(player, target);
						if (
							att > 0 &&
							target.countCards("ej", function (card) {
								return get.position(card) == "j" || get.value(card, target) <= 0;
							})
						) {
							return 2 * att;
						} else if (
							att < 0 &&
							target.countCards("e", function (card) {
								return get.value(card, target) > 5;
							})
						) {
							return -att;
						}
						return -1;
					})
					.forResult();
				delete _status.noclearcountdown;
				if (!_status.noclearcountdown) {
					game.stopCountChoose();
				}
				if (result2.bool) {
					const target = result2.targets[0];
					player.logSkill("neifa", target);
					await player.gainPlayerCard(target, "ej", true);
				}
			} else {
				delete _status.noclearcountdown;
				if (!_status.noclearcountdown) {
					game.stopCountChoose();
				}
				player.logSkill("neifa");
				await player.draw(2);
			}
			const result3 = await player
				.chooseToDiscard(true, "he")
				.set("ai", function (cardx) {
					var card = event.card;
					var player = _status.event.player;
					var num = 0;
					var hs = player.getCards("h");
					var muniu = player.getEquip("muniu");
					var subs = [];
					if (muniu && muniu.cards) {
						hs = hs.concat(muniu.cards);
					}
					if (get.type(cardx) == "basic") {
						var shas = hs.filter(function (card) {
							return card != cardx && get.name(card, player) == "sha" && player.hasValueTarget(card);
						});
						var numx = player.countCards("h", function (card) {
							return get.type2(card, player) != "basic";
						});
						num += Math.min(numx, Math.max(0, shas.length - player.getCardUsable("sha"))) * 0.7;
						num +=
							Math.min(
								player.getCardUsable("sha") + numx,
								shas.filter(function (card) {
									return (
										game.countPlayer(function (current) {
											return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
										}) > 1
									);
								}).length
							) * 1.1;
						var taos = Math.min(
							player.maxHp - player.hp,
							hs.filter(function (card) {
								return cardx != card && get.name(card, player) == "tao";
							}).length
						);
						num += taos * player.getDamagedHp() * 1.2;
					} else {
						var numx = Math.sqrt(
							Math.min(
								5,
								player.countCards("h", function (card) {
									return get.type2(card, player) == "basic";
								})
							)
						);
						if (numx) {
							num +=
								(numx *
									Math.min(
										2,
										hs.filter(function (card) {
											if (card == cardx || get.type(card) != "equip" || !player.hasUseTarget(card)) {
												return false;
											}
											subs.add(get.subtype(card));
											return true;
										}).length
									) *
									(2.5 + player.countCards("e"))) /
								2.5;
						}
						num +=
							hs.filter(function (card) {
								return card != cardx && get.type2(card) == "trick" && player.hasValueTarget(card);
							}).length * 0.65;
					}
					if (get.position(cardx) == "e" && cardx.name != "muniu" && subs.includes(get.subtype(card))) {
						num += 3;
					}
					return num * 1.5 - get.value(cardx);
				})
				.forResult();
			if (result3.bool && result3.cards && result3.cards.length) {
				const name = get.type(result3.cards[0]) == "basic" ? "neifa_basic" : "neifa_nobasic";
				player.addTempSkill(name);
				const num = Math.min(
					5,
					player.countCards("h", function (cardx) {
						return (name == "neifa_basic") != (get.type2(cardx, player) == "basic");
					})
				);
				if (num > 0) {
					player.addMark(name, num, false);
				} else {
					player.storage[name] = 0;
				}
			}
		},
		ai: {
			threaten: 3,
		},
	},
	neifa_basic: {
		mark: true,
		marktext: "伐",
		onremove: true,
		intro: {
			name: "内伐 - 基本牌",
			content: "本回合内不能使用锦囊牌和装备牌，使用【杀】选择目标时可以额外指定一个目标且使用【杀】的目标次数上限+#。",
		},
		mod: {
			cardEnabled(card, player) {
				if (["trick", "equip"].includes(get.type(card, "trick"))) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (["trick", "equip"].includes(get.type(card, "trick"))) {
					return false;
				}
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("neifa_basic");
				}
			},
		},
		trigger: { player: "useCard2" },
		sourceSkill: "neifa",
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("neifa"), "为" + get.translation(trigger.card) + "额外指定一个目标", function (card, player, target) {
					return !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target);
				})
				.set("sourcex", trigger.targets)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.set("card", trigger.card)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.targets = result.targets;
			} else {
				event.finish();
				return;
			}
			player.logSkill("neifa", event.targets);
			trigger.targets.addArray(event.targets);
		},
	},
	neifa_nobasic: {
		trigger: { player: "useCard2" },
		direct: true,
		mark: true,
		marktext: "伐",
		onremove: true,
		mod: {
			cardEnabled(card, player) {
				if (get.type(card) == "basic") {
					return false;
				}
			},
			cardSavable(card, player) {
				if (get.type(card) == "basic") {
					return false;
				}
			},
		},
		intro: {
			name: "内伐 - 非基本牌",
			content: "本回合内不能使用基本牌，使用普通锦囊牌选择目标时可以增加或减少一个目标，且本回合的出牌阶段内前两次使用装备牌时摸#张牌。",
		},
		sourceSkill: "neifa",
		filter(event, player) {
			if (get.type(event.card) != "trick") {
				return false;
			}
			if (event.targets && event.targets.length > 0) {
				return true;
			}
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(function (current) {
						return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const prompt2 = "为" + get.translation(trigger.card) + "增加或减少一个目标";
			const result = await player
				.chooseTarget(get.prompt("neifa"), function (card, player, target) {
					var player = _status.event.player;
					if (_status.event.targets.includes(target)) {
						return true;
					}
					return lib.filter.targetEnabled2(_status.event.card, player, target) && lib.filter.targetInRange(_status.event.card, player, target);
				})
				.set("prompt2", prompt2)
				.set("ai", function (target) {
					var trigger = _status.event.getTrigger();
					var player = _status.event.player;
					return get.effect(target, trigger.card, player, player) * (_status.event.targets.includes(target) ? -1 : 1);
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.targets = result.targets;
			} else {
				event.finish();
				return;
			}
			if (event.targets) {
				player.logSkill("neifa", event.targets);
				if (trigger.targets.includes(event.targets[0])) {
					trigger.targets.removeArray(event.targets);
				} else {
					trigger.targets.addArray(event.targets);
				}
			}
		},
		group: "neifa_use",
	},
	neifa_use: {
		audio: "neifa",
		usable: 2,
		trigger: { player: "useCard" },
		forced: true,
		sourceSkill: "neifa",
		filter(event, player) {
			return get.type(event.card) == "equip" && player.countMark("neifa_nobasic") > 0;
		},
		async content(event, trigger, player) {
			player.draw(player.countMark("neifa_nobasic"));
		},
		ai: {
			reverseOrder: true,
			skillTagFilter(player) {
				if (player.storage.counttrigger && player.storage.counttrigger.neifa_use >= 2) {
					return false;
				}
			},
			effect: {
				player_use(card, player, target) {
					if (player.countSkill("neifa_use") < 2 && get.type(card) == "equip") {
						return [1, player.countMark("neifa_nobasic")];
					}
				},
			},
		},
	},
};

export const translate = {
	yuantanyuanshang: "袁谭袁尚",
	neifa: "内伐",
	neifa_info: `出牌阶段开始时，你可以摸两张牌或获得场上的一张牌，然后弃置一张牌。若弃置的牌是基本牌，本回合你不能使用锦囊和装备牌，且【杀】的使用次数+X且目标+1；若弃置的不是基本牌，本回合你不能使用基本牌，且使用普通锦囊牌选择目标时可以增加或减少一个目标，前两次使用装备牌时摸X张牌（X为你发动此技能弃牌后手牌中因此不能使用的牌的数量且最多为5）。`,
	neifa_use: "内伐",
	"#neifa1": "自相恩残，相煎何急。",
	"#neifa2": "同室内伐，贻笑外人。",
	"#yuantanyuanshang:die": "兄弟难齐心，该有此果……",
};

export const characterTitle = {
	yuantanyuanshang: "兄弟阋墙",
};

export const characterIntro = {
	yuantanyuanshang: "袁谭、袁尚分别是袁绍的长子和第三子。袁绍坐拥青州、冀州、幽州、并州，本是北方最强诸侯，却于官渡大败，惭恨而终。虽然袁绍生前偏爱小儿子袁尚，却并未在继承人上有明确表态，这也导致本应以嫡长子身份继承的袁谭因郭图、审配伪立遗令未能如愿。曹操击败袁绍后，进而渡过黄河追击袁家残余势力，袁谭告急，但袁尚仅给他少量兵力。曹操得郭嘉之计退兵坐观其变，恰使两人此前的种种矛盾彻底爆发，袁谭不敌便引狼入室，派辛毗作为使者向曹操求援，让袁尚不得不北逃投奔乌桓。但袁谭也在之后背叛曹操兵败被杀。没多久，乌桓也被平定，袁熙、袁尚二人投奔公孙康后被斩首送还曹操。",
};

export const rank = "a";

export const rarity = "legend";
