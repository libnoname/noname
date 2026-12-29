import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunluyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["new_meibu", "new_mumu"],
	},
};

export const skill = {
	//新孙鲁育
	new_meibu: {
		audio: "meibu",
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			return event.player != player && event.player.isIn() && player.countCards("he") > 0 && event.player.inRange(player);
		},
		direct: true,
		derivation: ["new_zhixi"],
		checkx(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			var e2 = player.getEquip(2);
			if (e2) {
				if (e2.name == "tengjia" || e2.name == "rewrite_tengjia") {
					return true;
				}
				if (e2.name == "bagua" || e2.name == "rewrite_bagua") {
					return true;
				}
			}
			return event.player.countCards("h") > event.player.hp;
		},
		async content(event, trigger, player) {
			const check = lib.skill.new_meibu.checkx(trigger, player);
			const result = await player
				.chooseToDiscard(get.prompt2("new_meibu", trigger.player), "he")
				.set("ai", function (card) {
					if (_status.event.check) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("check", check)
				.set("logSkill", ["new_meibu", trigger.player])
				.forResult();
			if (result.bool) {
				const target = trigger.player;
				const card = result.cards[0];
				player.line(target, "green");
				target.addTempSkills("new_zhixi", "phaseUseAfter");
				if (card.name != "sha" && !(get.type(card, "trick") == "trick" && get.color(card) == "black")) {
					target.addTempSkill("new_meibu_range", "phaseUseAfter");
					target.markAuto("new_meibu_range", player);
				}
				target.markSkillCharacter("new_meibu", player, "魅步", "锁定技，出牌阶段，你至多可使用X张牌，你使用了锦囊牌后不能再使用牌（X为你的体力值）。");
			}
		},
		ai: {
			expose: 0.2,
		},
		subSkill: {
			range: {
				onremove: true,
				charlotte: true,
				mod: {
					globalFrom(from, to, num) {
						if (from.getStorage("new_meibu_range").includes(to)) {
							return -Infinity;
						}
					},
				},
				sub: true,
			},
		},
	},
	new_mumu: {
		audio: "mumu",
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current == player) {
					return current.getEquips(2).length > 0;
				}
				return current.countCards("e") > 0;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("new_mumu"), "弃置一名其他角色装备区内的一张牌，或者获得一名角色装备区内的防具牌", function (card, player, target) {
					if (target == player) {
						return target.getEquips(2).length > 0;
					}
					return target.countCards("e") > 0;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					var att = get.attitude(player, target);
					if (target.getEquip(2) && player.hasEmptySlot(2)) {
						return -2 * att;
					}
					return -att;
				})
				.forResult();
			const target = event.target;
			let result2 = result;
			if (result.bool && result.targets && result.targets.length) {
				event.target = result.targets[0];
				player.logSkill("new_mumu", event.target);
				player.line(event.target, "green");
				const e = event.target.getEquips(2);
				event.e = e;
				if (target == player) {
					event.choice = "获得一张防具牌";
				} else if (e.length > 0) {
					result2 = await player
						.chooseControl("弃置一张装备牌", "获得一张防具牌")
						.set("ai", function () {
							if (_status.event.player.getEquips(2).length > 0) {
								return "弃置一张装备牌";
							}
							return "获得一张防具牌";
						})
						.forResult();
				} else {
					event.choice = "弃置一张装备牌";
				}
			} else {
				event.finish();
				return;
			}
			const choice = event.choice || result2.control;
			if (choice == "弃置一张装备牌") {
				await player.discardPlayerCard(event.target, "e", true);
			} else {
				if (event.e) {
					const next = player.gain(event.e, event.target, "give", "bySelf");
					player.addTempSkill("new_mumu_notsha");
					await next;
				}
			}
		},
		subSkill: {
			notsha: {
				mark: true,
				intro: {
					content: "不能使用或打出【杀】",
				},
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (card.name == "sha") {
							return false;
						}
					},
					cardRespondable(card) {
						if (card.name == "sha") {
							return false;
						}
					},
				},
			},
		},
	},
	new_zhixi: {
		mod: {
			cardEnabled(card, player) {
				if (player.storage.new_zhixi2 || player.countMark("new_zhixi") >= player.hp) {
					return false;
				}
			},
			cardUsable(card, player) {
				if (player.storage.new_zhixi2 || player.countMark("new_zhixi") >= player.hp) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.storage.new_zhixi2 || player.countMark("new_zhixi") >= player.hp) {
					return false;
				}
			},
		},
		trigger: {
			player: "useCard1",
		},
		forced: true,
		popup: false,
		firstDo: true,
		init(player, skill) {
			player.storage[skill] = 0;
			var evt = _status.event.getParent("phaseUse");
			if (evt && evt.player == player) {
				player.getHistory("useCard", function (evtx) {
					if (evtx.getParent("phaseUse") == evt) {
						player.storage[skill]++;
						if (get.type2(evtx.card) == "trick") {
							player.storage.new_zhixi2 = true;
						}
					}
				});
			}
		},
		onremove(player) {
			player.unmarkSkill("new_meibu");
			delete player.storage.new_zhixi;
			delete player.storage.new_zhixi2;
		},
		async content(event, trigger, player) {
			player.addMark("new_zhixi", 1, false);
			if (get.type2(trigger.card) === "trick") {
				player.storage.new_zhixi2 = true;
			}
		},
		ai: {
			presha: true,
			pretao: true,
			neg: true,
			nokeep: true,
		},
	},
	meibu: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player != player && get.distance(event.player, player, "attack") > 1;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			var e2 = player.getEquip(2);
			if (e2) {
				if (e2.name == "tengjia" || e2.name == "rewrite_tengjia") {
					return true;
				}
				if (e2.name == "bagua" || e2.name == "rewrite_bagua") {
					return true;
				}
			}
			return player.countCards("h", "shan") > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			target.addTempSkill("meibu_viewas");
			target.addTempSkill("meibu_range");
			target.storage.meibu = player;
			target.markSkillCharacter("meibu", player, "魅步", `锦囊牌均视为杀且${get.translation(player)}视为在攻击范围内`);
		},
		ai: {
			expose: 0.2,
		},
		subSkill: {
			range: {
				mod: {
					targetInRange(card, player, target) {
						if (card.name == "sha" && target == player.storage.meibu) {
							return true;
						}
					},
				},
				onremove(player) {
					game.broadcast(function (player) {
						if (player.marks.meibu) {
							player.marks.meibu.delete();
							delete player.marks.meibu;
						}
					}, player);
					if (player.marks.meibu) {
						player.marks.meibu.delete();
						delete player.marks.meibu;
						game.addVideo("unmark", player, "meibu");
					}
				},
				trigger: { player: "useCard" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill == "meibu_viewas";
				},
				async content(event, trigger, player) {
					player.removeSkill("meibu_viewas");
					game.broadcastAll(player => {
						if (player.marks.meibu && player.marks.meibu.info) {
							player.marks.meibu.info.content = player.marks.meibu.info.content.slice(8);
						}
					}, player);
				},
			},
			viewas: {
				mod: {
					cardEnabled(card, player) {
						if (card.name != "sha" && get.type(card, "trick") == "trick") {
							return false;
						}
					},
					cardUsable(card, player) {
						if (card.name != "sha" && get.type(card, "trick") == "trick") {
							return false;
						}
					},
					cardRespondable(card, player) {
						if (card.name != "sha" && get.type(card, "trick") == "trick") {
							return false;
						}
					},
					cardSavable(card, player) {
						if (card.name != "sha" && get.type(card, "trick") == "trick") {
							return false;
						}
					},
				},
				enable: ["chooseToUse", "chooseToRespond"],
				filterCard(card) {
					return get.type(card, "trick") == "trick";
				},
				viewAs: { name: "sha" },
				check() {
					return 1;
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "respondSha") && current < 0) {
								return 0.8;
							}
						},
					},
					respondSha: true,
					order: 4,
					useful: -1,
					value: -1,
				},
			},
		},
	},
	mumu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard(card, player, target) {
			return card.name == "sha" || (get.type(card, "trick") == "trick" && get.color(card) == "black");
		},
		check(card) {
			return 7 - get.value(card);
		},
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			return target.getEquips(1).length > 0 || target.getEquips(2).length > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const e1 = target.getEquips(1);
			const e2 = target.getEquips(2);
			event.e1 = e1;
			event.e2 = e2;
			let result;
			if (e1.length && e2.length) {
				result = await player
					.chooseControl("武器牌", "防具牌")
					.set("ai", function () {
						if (_status.event.player.getEquip(2)) {
							return "武器牌";
						}
						return "防具牌";
					})
					.forResult();
			} else if (e1.length) {
				event.choice = "武器牌";
			} else {
				event.choice = "防具牌";
			}
			const choice = event.choice || result.control;
			if (choice == "武器牌") {
				if (event.e1) {
					await target.discard(event.e1);
				}
				await player.draw();
			} else {
				if (event.e2) {
					const equipNext = player.equip(event.e2);
					target.$give(event.e2, player);
					await equipNext;
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (target.getEquip(2) && !player.getEquip(2)) {
						return -2;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	sunluyu: "OL孙鲁育",
	sunluyu_prefix: "OL",
	new_meibu: "魅步",
	new_meibu_info: `其他角色的出牌阶段开始时，若你在其攻击范围内，你可以弃置一张牌，令该角色于本回合内获得技能${get.poptip("new_zhixi")}。若你以此法弃置的牌不是【杀】或黑色锦囊牌，则本回合其与你的距离视为1。`,
	new_mumu: "穆穆",
	new_mumu_info: "出牌阶段开始时，你可以选择一项：1.弃置一名其他角色装备区里的一张牌；2.获得一名角色装备区里的一张防具牌，若如此做，你本回合不能使用或打出【杀】。",
	new_zhixi: "止息",
	new_zhixi_info: "锁定技，出牌阶段内，若你使用过锦囊牌或使用过的牌数不小于X，则你不能使用牌（X为你的体力值）。",
	meibu: "魅步",
	meibu_info: "其他角色的出牌阶段开始时，若你不在其攻击范围内，你可以令该角色的锦囊牌均视为【杀】，直到该角色以此法使用了一张【杀】或回合结束。若如此做，则直到回合结束，视为你在其攻击范围内。",
	mumu: "穆穆",
	mumu_info: "出牌阶段限一次，你可以弃置一张【杀】或黑色锦囊牌，然后选择一项：弃置场上的一张武器牌，然后摸一张牌；或将场上的一张防具牌移动到你的装备区里（可替换原防具）。",
	"#meibu1": "若要动手，就请先杀我吧！",
	"#meibu2": "萧墙之乱，宫闱之衅，实为吴国之祸啊！",
	"#mumu1": "只求相夫教子，不求参政议事。",
	"#mumu2": "立储乃国家大事，我们姐妹不便参与。",
	"#sunluyu:die": "姐姐，你且好自为之……",
};

export const characterTitle = {
	sunluyu: "舍身饲虎",
};

export const characterIntro = {
	sunluyu: "又名小虎，孙权与步练师之女。吴后期，孙鲁班诬陷孙鲁育参与谋反，于是孙峻杀害了孙鲁育。",
};

export const rank = "b";

export const rarity = "rare";
