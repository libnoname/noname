import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunluyu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["remeibu", "remumu"],
		dieAudios: ["sunluyu"],
	},
};

export const skill = {
	//小虎
	remeibu: {
		audio: "meibu",
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			return event.player != player && event.player.isIn() && event.player.inRange(player) && player.countCards("he") > 0;
		},
		direct: true,
		derivation: ["rezhixi"],
		checkx(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			return event.player.countCards("h") > event.player.hp;
		},
		async content(event, trigger, player) {
			const check = lib.skill.new_meibu.checkx(trigger, player);
			const result = await player
				.chooseToDiscard(get.prompt2("remeibu", trigger.player), "he")
				.set("ai", card => {
					if (_status.event.check) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("check", check)
				.set("logSkill", ["remeibu", trigger.player])
				.forResult();
			if (result.bool) {
				const target = trigger.player;
				const card = result.cards[0];
				player.line(target, "green");
				player.markAuto("remeibu_gain", [get.suit(card, player)]);
				player.addTempSkill("remeibu_gain");
				target.addTempSkills("rezhixi", "phaseUseEnd");
			}
		},
		ai: {
			expose: 0.2,
		},
		subSkill: {
			gain: {
				trigger: { global: "loseAfter" },
				forced: true,
				charlotte: true,
				popup: false,
				onremove: true,
				filter(event, player) {
					return event.getParent(3).name == "rezhixi" && player.getStorage("remeibu_gain").includes(get.suit(event.cards[0], event.player)) && get.position(event.cards[0]) == "d";
				},
				async content(event, trigger, player) {
					player.gain(trigger.cards[0], "gain2");
				},
			},
		},
	},
	remumu: {
		audio: "mumu",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("e") > 0;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target.countCards("e") > 0;
				})
				.set("ai", function (target) {
					const player = _status.event.player;
					const att = get.attitude(player, target);
					const es = target.getCards("e");
					let val = 0;
					let eff;
					for (const i of es) {
						eff = -(get.value(i, target) - 0.1) * att;
						if (eff > val) {
							val = eff;
						}
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let result;
			if (player == target) {
				result = { index: 0 };
			} else {
				const str = get.translation(target);
				result = await player
					.chooseControl()
					.set("choiceList", ["弃置" + str + "装备区的一张牌且本阶段使用【杀】的次数上限+1", "获得" + str + "装备区的一张牌且本阶段使用【杀】的次数上限-1"])
					.set("ai", function () {
						const player = _status.event.player;
						if (
							player.countCards("hs", function (card) {
								return get.name(card, player) == "sha" && player.hasValueTarget(card);
							}) < Math.max(1, player.getCardUsable("sha"))
						) {
							return 1;
						}
						return 0;
					})
					.forResult();
			}
			if (result?.index == 0) {
				player.addTempSkill(`${event.name}_effect`, "phaseUseAfter");
				await player.discardPlayerCard({ target, position: "e", forced: true });
			} else {
				player.addTempSkill(`${event.name}_debuff`, "phaseUseAfter");
				await player.gainPlayerCard({ target, position: "e", forced: true });
			}
		},
		subSkill: {
			debuff: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num - 1;
						}
					},
				},
				mark: true,
				intro: {
					markcount: () => -1,
					content: "出杀次数-1",
				},
			},
			effect: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + 1;
						}
					},
				},
				mark: true,
				intro: {
					markcount: () => 1,
					content: "出杀次数+1",
				},
			},
		},
	},
	rezhixi: {
		trigger: {
			player: "useCard",
		},
		forced: true,
		filter(event, player) {
			return (event.card.name == "sha" || get.type(event.card) == "trick") && player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			player.chooseToDiscard("h", true);
		},
		ai: {
			neg: true,
			nokeep: true,
		},
	},
};

export const translate = {
	re_sunluyu: "孙鲁育",
	remeibu: "魅步",
	remeibu_info: `其他角色的出牌阶段开始时，若你在其攻击范围内，你可以弃置一张牌A，该角色于本阶段内拥有${get.poptip("rezhixi")}，且当其因${get.poptip("rezhixi")}弃置与牌A花色相同的牌时，你获得之。`,
	rezhixi: "止息",
	rezhixi_info: "锁定技，当你使用【杀】或普通锦囊牌时，你弃置一张手牌。",
	remumu: "穆穆",
	remumu_info: "出牌阶段开始时，你可以选择一项：1.弃置一名其他角色装备区里的一张牌，然后你本回合可使用【杀】的次数+1；2.获得其他角色装备区里的一张牌，然后你本回合可使用【杀】的次数-1。",
};

export const characterTitle = {
	re_sunluyu: "舍身饲虎",
};

export const rank = "bm";

export const rarity = "rare";
