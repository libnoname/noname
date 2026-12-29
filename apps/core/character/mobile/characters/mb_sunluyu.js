import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_sunluyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["mbmeibu", "mbmumu"],
		dieAudios: ["sunluyu"],
	},
};

export const skill = {
	//手杀差异化孙鲁育
	mbmumu: {
		audio: "mumu",
		inherit: "new_mumu",
		filter(event, player) {
			return game.hasPlayer(current => {
				return current.countCards("e") > 0;
			});
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("mbmumu"), "弃置场上的一张装备牌，或者获得场上的一张防具牌。", function (card, player, target) {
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
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("mbmumu", target);
			player.line(target, "green");
			const e = target.getEquips(2);
			let choice = "弃置一张装备牌";
			if (e.length > 0) {
				const control = await player
					.chooseControl("弃置一张装备牌", "获得一张防具牌")
					.set("ai", function () {
						if (_status.event.player.getEquips(2).length > 0) {
							return "弃置一张装备牌";
						}
						return "获得一张防具牌";
					})
					.forResult();
				choice = control.control;
			}
			if (choice == "弃置一张装备牌") {
				await player.discardPlayerCard(target, "e", true);
			} else if (e.length) {
				await player.gain(e, target, "give", "bySelf");
				player.addTempSkill("new_mumu_notsha");
			}
		},
	},
	mbmeibu: {
		inherit: "new_meibu",
		derivation: ["mbzhixi"],
		async content(event, trigger, player) {
			const check = lib.skill.new_meibu.checkx(trigger, player);
			const result = await player
				.chooseToDiscard(get.prompt2("mbmeibu", trigger.player), "he")
				.set("ai", function (card) {
					if (_status.event.check) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("check", check)
				.set("logSkill", ["mbmeibu", trigger.player])
				.forResult();
			if (!result.bool) {
				return;
			}
			var target = trigger.player;
			var card = result.cards[0];
			player.line(target, "green");
			target.addTempSkills("mbzhixi", "phaseEnd");
			if (card.name != "sha" && !(get.type(card, "trick") == "trick" && get.color(card) == "black")) {
				target.addTempSkill("new_meibu_range", "phaseEnd");
				target.markAuto("new_meibu_range", player);
			}
			target.markSkillCharacter("mbmeibu", player, "魅步", "锁定技。出牌阶段，若你于此阶段使用过的牌数不小于X，你不能使用牌（X为你的体力值）；当你使用锦囊牌时，你结束此阶段。");
		},
	},
	mbzhixi: {
		mod: {
			cardEnabled(card, player) {
				if (player.countMark("mbzhixi") >= player.hp) {
					return false;
				}
			},
			cardUsable(card, player) {
				if (player.countMark("mbzhixi") >= player.hp) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.countMark("mbzhixi") >= player.hp) {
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
					}
				});
			}
		},
		onremove(player) {
			player.unmarkSkill("mbmeibu");
			delete player.storage.mbzhixi;
		},
		async content(event, trigger, player) {
			player.addMark("mbzhixi", 1, false);
			player.addTempSkill("mbzhixi_clear", "phaseChange");
			if (get.type2(trigger.card) == "trick") {
				var evt = trigger.getParent("phaseUse");
				if (evt && evt.player == player) {
					evt.skipped = true;
					game.log(player, "结束了出牌阶段");
				}
			}
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player) {
					player.clearMark("mbzhixi", false);
				},
			},
		},
		ai: {
			presha: true,
			pretao: true,
			neg: true,
			nokeep: true,
		},
	},
};

export const translate = {
	mb_sunluyu: "手杀孙鲁育",
	mb_sunluyu_prefix: "手杀",
	mbmumu: "穆穆",
	mbmumu_info: "出牌阶段开始时，你可以选择一项：1.弃置场上的一张装备牌；2.获得场上的一张防具牌，然后你本回合不能使用或打出【杀】。",
	mbmeibu: "魅步",
	mbmeibu_info: `其他角色的出牌阶段开始时，若你在其攻击范围内，你可以弃置一张牌，令该角色于本回合内获得${get.poptip("mbzhixi")}。若你以此法弃置的牌不是【杀】或黑色锦囊牌，则本回合其与你的距离视为1。`,
	mbzhixi: "止息",
	mbzhixi_info: "锁定技，出牌阶段，若你于此阶段使用过的牌数不小于X，你不能使用牌（X为你的体力值）；当你使用锦囊牌时，你结束此阶段。",
};

export const characterTitle = {
	mb_sunluyu: "舍身饲虎",
};

export const rank = "bp";

export const rarity = "rare";
