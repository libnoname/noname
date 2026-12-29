import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["rexingshang", "refangzhu", "songwei"],
		isZhugong: true,
	},
};

export const skill = {
	rexingshang: {
		audio: 2,
		audioname: ["v_caopi"],
		audioname2: { caoying: "lingren_xingshang" },
		trigger: { global: "die" },
		filter(event, player) {
			return player.isDamaged() || event.player.countCards("he") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			let result;

			// step 0
			const choice = [];
			if (player.isDamaged()) {
				choice.push("回复体力");
			}
			if (trigger.player.countCards("he")) {
				choice.push("获得牌");
			}
			choice.push("cancel2");

			result = await player
				.chooseControl(choice)
				.set("prompt", get.prompt2("rexingshang"))
				.set("ai", function () {
					if (choice.length == 2) {
						return 0;
					}
					if (get.value(trigger.player.getCards("he")) > 8) {
						return 1;
					}
					return 0;
				})
				.forResult();

			// step 1
			if (result.control != "cancel2") {
				player.logSkill(event.name, trigger.player);
				if (result.control == "获得牌") {
					const togain = trigger.player.getCards("he");
					await player.gain(togain, trigger.player, "giveAuto", "bySelf");
				} else {
					await player.recover();
				}
			}
		},
	},
	refangzhu: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			// step 0
			let next = player.chooseTarget(get.prompt2("refangzhu"), function (card, player, target) {
				return player != target;
			});
			next.ai = function (target) {
				if (target.hasSkillTag("noturn")) {
					return 0;
				}
				var player = _status.event.player;
				if (get.attitude(_status.event.player, target) == 0) {
					return 0;
				}
				if (get.attitude(_status.event.player, target) > 0) {
					if (target.classList.contains("turnedover")) {
						return 1000 - target.countCards("h");
					}
					if (player.getDamagedHp() < 3) {
						return -1;
					}
					return 100 - target.countCards("h");
				} else {
					if (target.classList.contains("turnedover")) {
						return -1;
					}
					if (player.getDamagedHp() >= 3) {
						return -1;
					}
					return 1 + target.countCards("h");
				}
			};
			result = await next.forResult();

			// step 1
			if (result.bool) {
				player.logSkill("refangzhu", result.targets);
				event.target = result.targets[0];
				if (player.isHealthy()) {
					result = { bool: false };
				} else {
					let next2 = event.target.chooseToDiscard("he", player.getDamagedHp());
					next2.set("ai", function (card) {
						var player = _status.event.player;
						if (player.isTurnedOver() || _status.event.getTrigger().player.getDamagedHp() > 2) {
							return -1;
						}
						return player.hp * player.hp - get.value(card);
					});
					next2.set("prompt", "弃置" + get.cnNumber(player.getDamagedHp()) + "张牌并失去1点体力；或选择不弃置，将武将牌翻面并摸" + get.cnNumber(player.getDamagedHp()) + "张牌。");
					result = await next2.forResult();
				}
			} else {
				return;
			}

			// step 2
			if (result.bool) {
				await event.target.loseHp();
			} else {
				if (player.isDamaged()) {
					await event.target.draw(player.getDamagedHp()).forResult();
				}
				await event.target.turnOver().forResult();
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -1.5];
						}
						if (target.hp <= 1) {
							return;
						}
						if (!target.hasFriend()) {
							return;
						}
						var hastarget = false;
						var turnfriend = false;
						var players = game.filterPlayer();
						for (var i = 0; i < players.length; i++) {
							if (get.attitude(target, players[i]) < 0 && !players[i].isTurnedOver()) {
								hastarget = true;
							}
							if (get.attitude(target, players[i]) > 0 && players[i].isTurnedOver()) {
								hastarget = true;
								turnfriend = true;
							}
						}
						if (get.attitude(player, target) > 0 && !hastarget) {
							return;
						}
						if (turnfriend || target.hp == target.maxHp) {
							return [0.5, 1];
						}
						if (target.hp > 1) {
							return [1, 0.5];
						}
					}
				},
			},
		},
	},
	repolu: {
		audio: 1,
		trigger: {
			source: "dieAfter",
			player: "die",
		},
		forceDie: true,
		filter(event, player, name) {
			return name == "die" || player.isIn();
		},
		direct: true,
		async content(event, trigger, player) {
			let result;

			// step 0
			if (!player.storage.repolu) {
				player.storage.repolu = 0;
			}
			event.num = player.storage.repolu + 1;
			result = await player
				.chooseTarget([1, Infinity], get.prompt("repolu"), "令任意名角色摸" + get.cnNumber(event.num) + "张牌")
				.set("forceDie", true)
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();

			// step 1
			if (result.bool) {
				player.storage.repolu++;
				result.targets.sortBySeat();
				player.logSkill("repolu", result.targets);
				await game.asyncDraw(result.targets, event.num);
			} else {
				return;
			}

			// step 2
			await game.delay();
		},
	},
};

export const translate = {
	re_caopi: "界曹丕",
	re_caopi_prefix: "界",
	repolu: "破虏",
	repolu_info: `当你杀死一名角色/死亡时，你可以令任意名角色摸X+1张牌（X为你此前发动过此技能的次数）。`,
	rexingshang: "行殇",
	rexingshang_info: "当其他角色死亡后，你可以选择一项：回复1点体力，或获得其所有牌。",
	refangzhu: "放逐",
	refangzhu_info: "当你受到伤害后，你可以令一名其他角色选择一项：摸X张牌并将武将牌翻面，或弃置X张牌并失去1点体力。（X为你已损失的体力值）。",
	"#rexingshang1": "群燕辞归鹄南翔，念君客游思断肠。",
	"#rexingshang2": "霜露纷兮文下，木叶落兮凄凄。",
	"#refangzhu1": "国法不可废耳，汝先退去。",
	"#refangzhu2": "将军征战辛苦，孤当赠以良宅。",
	"#re_caopi:die": "建平所言八十，谓昼夜也，吾其决矣……",
	"#repolu1": "斩敌复城，扬我江东军威！",
	"#songwei2_re_caopi1": "藩屏大宗，御侮厌难！",
	"#songwei2_re_caopi2": "朕，承符运，终受革命！",
};

export const characterTitle = {
	re_caopi: "霸业的继承者",
};

export const rank = "b";

export const rarity = "rare";
