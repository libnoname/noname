import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_sunliang: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xinzhizheng", "xinkuizhu", "xinlijun"],
		isZhugong: true,
		dieAudios: ["sunliang"],
	},
};

export const skill = {
	//孙亮
	xinkuizhu: {
		audio: "nzry_kuizhu",
		trigger: { player: "phaseDiscardAfter" },
		filter(event, player) {
			return player.getHistory("lose", function (evt) {
				return evt.type == "discard" && evt.getParent("phaseDiscard") == event;
			}).length;
		},
		direct: true,
		async content(event, trigger, player) {
			var cards = [];
			player.getHistory("lose", function (evt) {
				if (evt.type == "discard" && evt.getParent("phaseDiscard") == trigger) {
					cards.addArray(evt.cards2);
				}
			});
			var num = cards.length;
			var str1 = "令至多" + num + "名角色摸一张牌";
			var str2 = "对任意名体力值之和为" + num + "的角色造成1点伤害";
			var result = await player
				.chooseControl("cancel2")
				.set("ai", function () {
					if (
						game.countPlayer(function (current) {
							return get.attitude(player, current) < 0 && current.hp == event.num;
						}) > 0 &&
						event.num <= 3
					) {
						return 1;
					}
					return 0;
				})
				.set("choiceList", [str1, str2])
				.set("prompt", "是否发动【溃诛】？")
				.forResult();
			if (result.control == "cancel2") {
				return;
			}
			var control = [str1, str2][result.index];
			var str = "请选择〖溃诛〗的目标";
			while (true) {
				if (control == str2) {
					var result2 = await player
						.chooseTarget(str, function (card, player, target) {
							var targets = ui.selected.targets;
							var num = 0;
							for (var i = 0; i < targets.length; i++) {
								num += targets[i].hp;
							}
							return num + target.hp <= _status.event.num;
						})
						.set("ai", function (target) {
							if (ui.selected.targets[0] != undefined) {
								return -1;
							}
							return get.attitude(player, target) < 0;
						})
						.set("promptbar", "none")
						.set("num", num)
						.set("selectTarget", function () {
							var targets = ui.selected.targets;
							var num = 0;
							for (var i = 0; i < targets.length; i++) {
								num += targets[i].hp;
							}
							if (num == _status.event.num) {
								return ui.selected.targets.length;
							}
							return ui.selected.targets.length + 1;
						})
						.forResult();
					if (!result2.bool) {
						return;
					}
					var targets = result2.targets.sortBySeat();
					var sum = 0;
					for (var i = 0; i < targets.length; i++) {
						sum += targets[i].hp;
					}
					if (sum < num) {
						str = "<br>所选目标体力之和不足" + num + "，请重选";
						continue;
					}
					player.logSkill("xinkuizhu", targets);
					for (var i of targets) {
						await i.damage();
					}
					if (targets.length >= 2) {
						await player.loseHp();
					}
					return;
				}
				var result2 = await player
					.chooseTarget("请选择〖溃诛〗的目标", "令至多" + get.cnNumber(num) + "名角色各摸一张牌", [1, num])
					.set("ai", function (target) {
						return get.attitude(_status.event.player, target);
					})
					.forResult();
				if (!result2.bool) {
					return;
				}
				var targets = result2.targets.sortBySeat();
				player.logSkill("xinkuizhu", targets);
				await game.asyncDraw(targets);
				return;
			}
		},
	},
	xinzhizheng: {
		audio: "nzry_zhizheng",
		mod: {
			playerEnabled(card, player, target) {
				var info = get.info(card);
				if (target != player && (!info || !info.singleCard || !ui.selected.targets.length) && player.isPhaseUsing() && !target.inRange(player)) {
					return false;
				}
			},
		},
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.getHistory("useCard", function (evt) {
					return evt.getParent("phaseUse") == event;
				}).length <
					game.countPlayer(function (current) {
						return current != player && !current.inRange(player);
					}) &&
				game.hasPlayer(function (target) {
					return target != player && !target.inRange(player) && target.countDiscardableCards(player, "he");
				})
			);
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("请选择〖掣政〗的目标", "弃置一名攻击范围内不包含你的角色的一张牌", true, function (card, player, target) {
					return target != player && !target.inRange(player) && target.countDiscardableCards(player, "he");
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
			if (result.bool) {
				player.line(result.targets);
				await player.discardPlayerCard(result.targets[0], "he", true);
			}
		},
	},
	xinlijun: {
		audio: "nzry_lijun1",
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			if (_status.currentPhase != event.player || event.player.group != "wu") {
				return false;
			}
			if (!player.hasZhuSkill("xinlijun", event.player) || player == event.player) {
				return false;
			}
			return event.cards.filterInD().length;
		},
		zhuSkill: true,
		direct: true,
		async content(event, trigger, player) {
			const bool = await trigger.player
				.chooseBool(get.prompt("xinlijun"), "将" + get.translation(trigger.cards) + "交给" + get.translation(player))
				.set("choice", get.attitude(trigger.player, player) > 0)
				.forResult();
			if (!bool.bool) {
				return;
			}
			player.logSkill("xinlijun", trigger.player);
			await player.gain(trigger.cards.filterInD(), "gain2");
			const bool2 = await player
				.chooseBool()
				.set("prompt", "是否令" + get.translation(trigger.player) + "摸一张牌？")
				.set("choice", get.attitude(player, trigger.player) > 0)
				.forResult();
			if (bool2.bool) {
				await trigger.player.draw();
			}
		},
	},
};

export const translate = {
	xin_sunliang: "手杀孙亮",
	xin_sunliang_prefix: "手杀",
	xinkuizhu: "溃诛",
	xinkuizhu_info: "弃牌阶段结束后，你可以选择一项：1.令至多X名角色各摸一张牌。2.对任意名体力值之和为X的角色造成1点伤害，若你以此法选择的角色数不小于2，你失去1点体力。（X为你此阶段弃置的牌数）",
	xinzhizheng: "掣政",
	xinzhizheng_info: "锁定技，你的出牌阶段内，攻击范围内不包含你的其他角色不能成为你使用牌的目标。出牌阶段结束时，若你本阶段内使用的牌数小于这些角色的数量，则你弃置其中一名角色的一张牌。",
	xinlijun: "立军",
	xinlijun_info: "主公技，其他吴势力角色于其回合内使用【杀】结算完毕后，其可以将此【杀】对应的实体牌交给你，然后你可以令其摸一张牌。",
};

export const characterTitle = {
	xin_sunliang: "寒江枯木",
};

export const rank = "bm";

export const rarity = "junk";
