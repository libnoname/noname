import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_bulianshi: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["reanxu", "zhuiyi"],
	},
};

export const skill = {
	//步练师
	reanxu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				game.countPlayer() > 2 &&
				game.hasPlayer(function (current) {
					return current != player && current.countCards("he");
				})
			);
		},
		selectTarget: 2,
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			if (!ui.selected.targets.length) {
				return target.countCards("he") > 0;
			}
			return target != ui.selected.targets[0] && ui.selected.targets[0].countGainableCards(target, "he") > 0;
		},
		multitarget: true,
		targetprompt: ["被拿牌", "得到牌"],
		async content(event, trigger, player) {
			const targets = event.targets;
			await targets[1].gainPlayerCard(targets[0], "he", true);
			if (
				targets[0].getHistory("lose", function (evt) {
					return evt.getParent(3) == event && !evt.es.length;
				}).length
			) {
				await player.draw();
			}
			if (targets[0].isIn() && targets[1].isIn() && targets[0].countCards("h") != targets[1].countCards("h")) {
				event.target = targets[targets[0].countCards("h") > targets[1].countCards("h") ? 1 : 0];
				const result = await player
					.chooseBool("是否令" + get.translation(event.target) + "摸一张牌？")
					.set("ai", function () {
						var evt = _status.event.getParent();
						return get.attitude(evt.player, evt.target) > 0;
					})
					.forResult();
				if (result.bool) {
					await event.target.draw();
				}
			}
		},
		ai: {
			expose: 0.2,
			threaten: 2,
			order: 9,
			result: {
				player(player, target) {
					if (ui.selected.targets.length) {
						return 0.01;
					}
					return target.countCards("e") ? 0 : 0.5;
				},
				target(player, target) {
					if (ui.selected.targets.length) {
						player = target;
						target = ui.selected.targets[0];
						if (get.attitude(player, target) > 1) {
							return 0;
						}
						return target.countCards("h") - player.countCards("h") > (target.countCards("e") ? 2 : 1) ? 2 : 1;
					} else {
						if (get.attitude(player, target) <= 0) {
							return target.countCards("he", function (card) {
								return card.name == "tengjia" || get.value(card) > 0;
							}) > 0
								? -1.5
								: 1.5;
						}
						return target.countCards("he", function (card) {
							return card.name != "tengjia" && get.value(card) <= 0;
						}) > 0
							? 1.5
							: -1.5;
					}
				},
			},
		},
	},
	//蒋干
	spdaoshu: {
		audio: 3,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			var goon = event.player != player && (get.mode() == "identity" || get.mode() == "guozhan" || event.player.isEnemyOf(player));
			return goon && event.player.countCards("h") > 0 && event.player.hasUseTarget({ name: "jiu", isCard: true }, null, true);
		},
		round: 1,
		logTarget: "player",
		check(event, player) {
			var target = event.player;
			var att = get.attitude(player, target);
			if (att > 0) {
				return false;
			}
			if (att == 0) {
				return !player.inRangeOf(target);
			}
			return true;
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			const target = trigger.player;
			await target.chooseUseTarget("jiu", true);
			if (!target.countCards("h")) {
				return;
			}
			var list = [];
			for (var i of lib.inpile) {
				if (get.type(i) == "basic") {
					list.push(i);
				}
			}
			if (!list.length) {
				return;
			}
			const result1 = await target
				.chooseControl(list)
				.set("prompt", "请声明一种基本牌")
				.set("ai", () => _status.event.rand)
				.set("rand", get.rand(0, list.length - 1))
				.forResult();
			const cardname = result1.control;
			target.chat("我声明" + get.translation(cardname));
			game.log(target, "声明的牌名为", "#y" + get.translation(cardname));
			await game.delayx();
			const result2 = await player
				.chooseControl("有！", "没有！")
				.set("prompt", "你觉得" + get.translation(target) + "的手牌区里有" + get.translation(cardname) + "吗？")
				.set("ai", function () {
					return _status.event.choice;
				})
				.set(
					"choice",
					(function () {
						var rand =
							{
								sha: 0.273,
								shan: 0.149,
								tao: 0.074,
								jiu: 0.031,
							}[cardname] || 0.1;
						return 1 - Math.pow(1 - rand, target.countCards("h")) > 0.5 ? "有！" : "没有！";
					})()
				)
				.forResult();
			player.chat(result2.control);
			game.log(player, "认为", "#y" + result2.control);
			await game.delayx();
			var bool1 = result2.index == 0;
			var bool2 = target.hasCard(function (card) {
				return get.name(card, target) == cardname;
			}, "h");
			if (bool1 == bool2) {
				player.popup("判断正确", "wood");
				game.broadcastAll(function () {
					if (lib.config.background_speak) {
						game.playAudio("skill", "spdaoshu2");
					}
				});
				await player.gainPlayerCard(target, "h", 2, true);
			} else {
				player.popup("判断错误", "fire");
				game.broadcastAll(function () {
					if (lib.config.background_speak) {
						game.playAudio("skill", "spdaoshu3");
					}
				});
			}
		},
		ai: { expose: 0.3 },
		subSkill: {
			respond: {
				trigger: { global: "useCard1" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.player == _status.currentPhase;
				},
				async content(event, trigger, player) {
					trigger.directHit.add(player);
				},
			},
		},
	},
};

export const translate = {
	spdaoshu: "盗书",
	spdaoshu_info: "每轮限一次。一名敌方角色的出牌阶段开始时，若其有手牌，则你可以令其视为使用一张【酒】。其须声明一个基本牌的牌名，然后你判断其手牌区内是否有该牌名的牌。若你判断正确，则你获得其两张手牌。",
	spdaoshu_info_identity: "每轮限一次。一名其他角色的出牌阶段开始时，若其有手牌，则你可以令其视为使用一张【酒】。其须声明一个基本牌的牌名，然后你判断其手牌区内是否有该牌名的牌。若你判断正确，则你获得其两张手牌。",
	spdaoshu_info_guozhan: "每轮限一次。一名其他角色的出牌阶段开始时，若其有手牌，则你可以令其视为使用一张【酒】。其须声明一个基本牌的牌名，然后你判断其手牌区内是否有该牌名的牌。若你判断正确，则你获得其两张手牌。",
	re_bulianshi: "手杀界步练师",
	re_bulianshi_prefix: "手杀界",
	reanxu: "安恤",
	reanxu_info: "出牌阶段限一次，你可以选择两名其他角色，令其中一名角色获得另一名角色的一张牌。若以此法移动的牌不来自装备区，则你摸一张牌。然后你可以令二者中手牌数较少的一名角色摸一张牌。",
	"#reanxu1": "贤淑重礼，育人育己。",
	"#reanxu2": "雨露均沾，后宫不乱。",
	"#re_bulianshi:die": "今生先君逝，来世再侍君……",
	"#zhuiyi_re_bulianshi1": "化作桃园只为君。",
	"#zhuiyi_re_bulianshi2": "魂若有灵，当助夫君。",
};

export const characterTitle = {
	re_bulianshi: "无冕之后",
};

export const rank = "b";

export const rarity = "rare";
