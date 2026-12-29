import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qinghegongzhu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["zengou", "qhzhangji"],
		names: "曹|null",
	},
};

export const skill = {
	//清河公主
	zengou: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			return (
				event.card.name == "shan" &&
				player.inRange(event.player) &&
				(player.hp > 0 ||
					player.hasCard(function (card) {
						return get.type(card) != "basic" && lib.filter.cardDiscardable(card, player, "zengou");
					}, "eh"))
			);
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			if (get.damageEffect(event.player, event.getParent(3).player, player, get.nature(event.card)) <= 0) {
				return false;
			}
			if (
				player.hasCard(function (card) {
					return get.type(card) != "basic" && get.value(card) < 7 && lib.filter.cardDiscardable(card, player, "zengou");
				}, "eh")
			) {
				return true;
			}
			return player.hp > Math.max(1, event.player.hp);
		},
		async content(event, trigger, player) {
			trigger.all_excluded = true;
			let str = "弃置一张非基本牌";
			if (player.hp > 0) {
				str += "，或点「取消」失去1点体力";
			}
			const next = player
				.chooseToDiscard(
					str,
					function (card) {
						return get.type(card) != "basic";
					},
					"he"
				)
				.set("ai", function (card) {
					return 7 - get.value(card);
				});
			if (player.hp <= 0) {
				next.set("forced", true);
			}
			const result = await next.forResult();
			if (!result.bool) {
				await player.loseHp();
			}
			const cards = trigger.cards.filterInD();
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
	qhzhangji: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			if (!event.player.isIn()) {
				return false;
			}
			if (player.getHistory("sourceDamage").length > 0) {
				return true;
			}
			if (player.getHistory("damage").length > 0) {
				return event.player.countCards("he") > 0;
			}
			return false;
		},
		async content(event, trigger, player) {
			event.target = trigger.player;
			if (player.getHistory("sourceDamage").length) {
				const result = await player
					.chooseBool(get.prompt("qhzhangji", event.target), "令" + get.translation(event.target) + "摸两张牌")
					.set("choice", get.attitude(player, event.target) > 0)
					.set("ai", () => _status.event.choice)
					.forResult();
				if (result.bool) {
					player.logSkill("qhzhangji", event.target);
					event.logged = true;
					await event.target.draw(2);
				}
			}
			if (event.target.isIn() && event.target.countCards("he") > 0 && player.getHistory("damage").length > 0) {
				const result2 = await player
					.chooseBool(get.prompt("qhzhangji", event.target), "令" + get.translation(event.target) + "弃置两张牌")
					.set("choice", get.attitude(player, event.target) < 0)
					.set("ai", () => _status.event.choice)
					.forResult();
				if (result2.bool) {
					if (!event.logged) {
						player.logSkill("qhzhangji", event.target);
					}
					await event.target.chooseToDiscard("he", true, 2);
				}
			} else {
				event.finish();
				return;
			}
		},
	},
	//十周年夏侯霸
	rebaobian: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			for (var i of lib.skill.rebaobian.derivation) {
				if (!player.hasSkill(i, null, null, false)) {
					return true;
				}
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			for (const i of lib.skill.rebaobian.derivation) {
				if (!player.hasSkill(i, null, null, false)) {
					player.addSkills(i);
					break;
				}
			}
		},
		ai: {
			maixie: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && !target.hasSkill("tiaoxin", null, null, false)) {
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0, 1];
						}
					}
				},
			},
		},
		derivation: ["tiaoxin", "olpaoxiao", "xinshensu"],
	},
};

export const translate = {
	rebaobian: "豹变",
	rebaobian_info: `锁定技，当你受到伤害后，你获得以下技能中第一个未拥有的技能：${get.poptip("tiaoxin")}/${get.poptip("olpaoxiao")}/${get.poptip("xinshensu")}。`,
	qinghegongzhu: "清河公主",
	zengou: "谮构",
	zengou_info: "当有角色使用【闪】时，若其在你的攻击范围内，则你可以弃置一张非基本牌或失去1点体力，然后取消此【闪】的目标并获得其对应的实体牌。",
	qhzhangji: "长姬",
	qhzhangji_info: "一名角色的结束阶段，若你本回合内：造成过伤害，则你可以令其摸两张牌；受到过伤害，则你可以令其弃置两张牌。",
	"#zengou1": "此书定能置夏侯楙于死地。",
	"#zengou2": "夏侯违制，请君上定夺。",
	"#qhzhangji1": "魏武有子数十，唯我最长。",
	"#qhzhangji2": "长姐为大，众弟怎可悖之？",
	"#qinghegongzhu:die": "我言非虚，君上何疑于我？",
};

export const characterTitle = {
	qinghegongzhu: "蛊虿之谗",
};

export const characterIntro = {
	qinghegongzhu: "清河长公主，沛国谯县人，曹操长女（按其与曹操长子曹昂同出于刘夫人，而刘夫人又早死，故其年龄应长于曹丕等其他曹操诸子女，又按长公主亦有年最长之意，故应为曹操之长女）。母刘夫人，得到曹操喜爱。清河公主后来下嫁夏侯楙。曹操初欲嫁丁仪，曹丕劝其嫁与夏侯楙。后与小叔子设计欲谋害丈夫，未果。",
};

export const rank = "b";

export const rarity = "rare";
