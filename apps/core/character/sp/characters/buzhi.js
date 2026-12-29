import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	buzhi: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["hongde", "dingpan"],
	},
};

export const skill = {
	dingpan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.dingpan.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.countCards("e") > 0;
		},
		usable(skill, player) {
			let num,
				mode = get.mode();
			if (mode == "identity" || mode == "doudizhu") {
				if (mode == "identity" && _status.mode == "purple") {
					num = player.getEnemies().length;
				} else {
					num = get.population("fan");
				}
			} else if (mode == "versus") {
				if (!_status.mode || _status.mode != "two") {
					num = player.getEnemies().length;
				} else {
					const target = game.findPlayer(x => {
						return !game.hasPlayer(y => {
							return x != y && y.getFriends().length > x.getFriends().length;
						});
					});
					num = target ? target.getFriends(true).length : 1;
				}
			} else {
				num = 1;
			}
			return num;
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.draw();
			let goon = get.damageEffect(target, player, target) >= 0;
			if (!goon && target.hp >= 4 && get.attitude(player, target) < 0) {
				const es = target.getCards("e");
				for (let i = 0; i < es.length; i++) {
					if (get.equipValue(es[i], target) >= 8) {
						goon = true;
						break;
					}
				}
			}
			const result = await target
				.chooseControl(function () {
					if (_status.event.goon) {
						return "选项二";
					}
					return "选项一";
				})
				.set("goon", goon)
				.set("prompt", "定叛")
				.set("choiceList", ["令" + get.translation(player) + "弃置你装备区里的一张牌", "获得你装备区内的所有牌并受到1点伤害"])
				.forResult();
			if (result.control == "选项一") {
				await player.discardPlayerCard(target, true, "e");
				event.finish();
				return;
			}
			await target.gain(target.getCards("e"), "gain2");
			await game.delay(0.5);
			await target.damage();
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (get.damageEffect(target, player, target) >= 0) {
						return 2;
					}
					var att = get.attitude(player, target);
					if (att == 0) {
						return 0;
					}
					var es = target.getCards("e");
					if (att > 0 && (target.countCards("h") > 2 || target.needsToDiscard(1))) {
						return 0;
					}
					if (es.length == 1 && att > 0) {
						return 0;
					}
					for (var i = 0; i < es.length; i++) {
						var val = get.equipValue(es[i], target);
						if (val <= 4) {
							if (att > 0) {
								return 1;
							}
						} else if (val >= 7) {
							if (att < 0) {
								return -1;
							}
						}
					}
					return 0;
				},
			},
		},
	},
	hongde: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		direct: true,
		filter(event, player) {
			var num = event.getl(player).cards2.length;
			if (event.getg) {
				num = Math.max(num, event.getg(player).length);
			}
			return num > 1;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("hongde"), "令一名其他角色摸一张牌", function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					return get.attitude(get.player(), target);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("hongde", result.targets);
				await result.targets[0].draw();
			}
		},
	},
};

export const translate = {
	buzhi: "步骘",
	hongde: "弘德",
	hongde_info: "当你一次获得或失去至少两张牌后，你可以令一名其他角色摸一张牌。",
	dingpan: "定叛",
	dingpan_info_identity: "出牌阶段限X次，你可以令一名装备区里有牌的角色摸一张牌，然后其选择一项：1.令你弃置其装备区里的一张牌；2.获得其装备区里的所有牌，若如此做，你对其造成1点伤害。（X为场上存活的反贼数）",
	dingpan_info_doudizhu: "出牌阶段限X次，你可以令一名装备区里有牌的角色摸一张牌，然后其选择一项：1.令你弃置其装备区里的一张牌；2.获得其装备区里的所有牌，若如此做，你对其造成1点伤害。（X为场上存活的农民数）",
	dingpan_info_versus_two: "出牌阶段限X次，你可以令一名装备区里有牌的角色摸一张牌，然后其选择一项：1.令你弃置其装备区里的一张牌；2.获得其装备区里的所有牌，若如此做，你对其造成1点伤害。（X为场上存活的最大阵营角色数）",
	dingpan_info_versus: "出牌阶段限X次，你可以令一名装备区里有牌的角色摸一张牌，然后其选择一项：1.令你弃置其装备区里的一张牌；2.获得其装备区里的所有牌，若如此做，你对其造成1点伤害。（X为场上存活的敌方角色数）",
	dingpan_info: "出牌阶段限一次，你可以令一名装备区里有牌的角色摸一张牌，然后其选择一项：1.令你弃置其装备区里的一张牌；2.获得其装备区里的所有牌，若如此做，你对其造成1点伤害。",
	"#hongde1": "江南重义，东吴尚德。",
	"#hongde2": "德无单行，福必双至。",
	"#dingpan1": "从孙者生，从刘者死！",
	"#dingpan2": "多行不义必自毙！",
	"#buzhi:die": "交州已定，主公尽可放心……",
};

export const characterTitle = {
	buzhi: "积跬靖边",
};

export const characterIntro = {
	buzhi: "吴重臣，最初避难江东，于孙权统事后，被召为主记。后游历吴地，又任海盐县长，还任东曹掾，出领鄱阳太守。建安十五年，转交州刺史、立武中郎将，率军接管往交州，追拜使持节、征南中郎将。次年，以平定交州功，加平戎将军，封广信侯。后迁右将军、左护军，改封临湘侯。孙权称帝后，拜骠骑将军，领冀州牧，后因冀州分与蜀汉而解牧职。又都督西陵。赤乌九年，代陆逊为丞相。",
};

export const rank = "b";

export const rarity = "rare";
