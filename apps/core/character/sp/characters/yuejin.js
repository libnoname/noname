import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuejin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xiaoguo"],
	},
};

export const skill = {
	xiaoguo: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.isIn() && event.player != player && player.countCards("h");
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player.chooseToDiscard(get.prompt("xiaoguo", trigger.player));
			next.set("ai", function (card) {
				return _status.event.eff - get.useful(card);
			});
			next.set("logSkill", ["xiaoguo", trigger.player]);
			next.set(
				"eff",
				(function () {
					if (trigger.player.hasSkillTag("noe")) {
						return get.attitude(_status.event.player, trigger.player);
					}
					return get.damageEffect(trigger.player, player, _status.event.player);
				})()
			);
			const result = await next.forResult();
			if (result.bool) {
				if (get.mode() !== "identity" || player.identity !== "nei") {
					player.addExpose(0.15);
				}
				const result2 = await trigger.player
					.chooseToDiscard("he", "弃置一张装备牌并令" + get.translation(player) + "摸一张牌，或受到1点伤害", { type: "equip" })
					.set("ai", function (card) {
						if (_status.event.damage > 0) {
							return 0;
						}
						if (_status.event.noe) {
							return 12 - get.value(card);
						}
						return -_status.event.damage - get.value(card);
					})
					.set("damage", get.damageEffect(trigger.player, player, trigger.player))
					.set("noe", trigger.player.hasSkillTag("noe"))
					.forResult();
				if (result2.bool) {
					await player.draw();
				} else {
					await trigger.player.damage();
				}
			} else {
				event.finish();
			}
		},
	},
	suishi: {
		audio: 2,
		trigger: { global: "dying" },
		forced: true,
		popup: false,
		logAudio(event, player, name) {
			if (name == "dying") {
				return "suishi1.mp3";
			}
			return "suishi2.mp3";
		},
		filter(event, player) {
			return event.player != player && event.parent.name == "damage" && event.parent.source && event.parent.source != event.player;
		},
		async content(event, trigger, player) {
			let str;
			if (trigger.parent.source == player) {
				str = "随势：是否摸一张牌？";
			} else {
				str = "随势：是否令" + get.translation(player) + "摸一张牌？";
			}
			const result = await trigger.parent.source
				.chooseBool(str)
				.set("ai", function () {
					return get.attitude(_status.event.player, _status.event.target) > 0;
				})
				.set("target", player)
				.forResult();
			if (result.bool) {
				player.logSkill("suishi");
				trigger.parent.source.line(player, "green");
				await player.draw();
			}
		},
		ai: {
			halfneg: true,
		},
		group: "suishi2",
	},
	suishi2: {
		trigger: { global: "dieAfter" },
		forced: true,
		popup: false,
		sourceSkill: "suishi",
		filter(event, player) {
			return event.player != player && event.source && event.source != player && event.source != event.player;
		},
		async content(event, trigger, player) {
			let str;
			if (trigger.source == player) {
				str = "随势：是否失去1点体力？";
			} else {
				str = "随势：是否令" + get.translation(player) + "失去1点体力？";
			}
			const result = await trigger.source
				.chooseBool(str)
				.set("ai", function () {
					return get.attitude(_status.event.player, _status.event.target) < 0;
				})
				.set("target", player)
				.forResult();
			if (result.bool) {
				player.logSkill("suishi");
				trigger.source.line(player, "green");
				await player.loseHp();
			}
		},
	},
	sijian: {
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		direct: true,
		audio: 2,
		preHidden: true,
		filter(event, player) {
			if (player.countCards("h")) {
				return false;
			}
			if (event.name == "gain" && event.player == player) {
				return false;
			}
			var evt = event.getl(player);
			return evt && evt.hs && evt.hs.length > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("sijian"), "弃置一名其他角色的一张牌", function (card, player, target) {
					return player != target && target.countCards("he") > 0;
				})
				.set("ai", function (target) {
					return -get.attitude(_status.event.player, target);
				})
				.setHiddenSkill(event.name)
				.forResult();
			if (result.bool) {
				player.logSkill("sijian", result.targets);
				event.target = result.targets[0];
				await player.discardPlayerCard(event.target, true);
			} else {
				event.finish();
			}
		},
		ai: {
			expose: 0.2,
		},
	},
};

export const translate = {
	yuejin: "乐进",
	sijian: "死谏",
	suishi: "随势",
	suishi2: "随势",
	xiaoguo: "骁果",
	xiaoguo_info: "其他角色的结束阶段开始时，你可以弃置一张手牌，令该角色选择一项：1.弃置一张装备牌，然后你摸一张牌；2.受到你对其造成的1点伤害。",
	sijian_info: "当你失去最后的手牌时，你可以弃置一名其他角色的一张牌。",
	suishi_info: "当其他角色进入濒死状态时，伤害来源可以令你摸一张牌；当其他角色死亡时，伤害来源可以令你失去1点体力。",
	"#xiaoguo1": "三军听我号令，不得撤退！",
	"#xiaoguo2": "看我先登城头，立下首功！",
	"#yuejin:die": "箭疮发作，吾命休矣……",
	"#suishi2": "一损俱损……",
};

export const characterTitle = {
	yuejin: "奋强突固",
};

export const characterIntro = {
	yuejin: "字文谦，魏“五子良将”之一。容貌短小，以胆烈跟从曹操，南征北讨，战功无数。从击袁绍于官渡，奋勇力战，斩袁绍部将淳于琼。又从击袁绍子谭、尚于黎阳，斩其大将严敬。从平荆州，留屯襄阳，进击关羽、苏非等人，击退其众，南郡诸郡的山谷蛮夷都前往乐进处投降。后来从曹操征孙权，假进节。曹操回师后，留乐进与张辽、李典屯于合肥。又以乐进数有军功，迁右将军。建安二十三年逝世，谥曰威侯。",
};

export const rank = "b";

export const rarity = "rare";
