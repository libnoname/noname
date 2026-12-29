import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["starweilin", "starzhangrong", "starhaoshou"],
		isZhugong: true,
	},
};

export const skill = {
	//星董卓
	starweilin: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			if (_status.currentPhase !== player) {
				return false;
			}
			return !event.player.getHistory("damage").length && player.getHistory("useCard").length >= event.player.getHp();
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	starzhangrong: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getHp() > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			var str = get.cnNumber(player.getHp());
			var choiceList = ["令至多" + str + "名体力值大于等于你的角色各失去1点体力", "令至多" + str + "名手牌数大于等于你的角色各弃置一张手牌"],
				list = ["cancel2"];
			if (
				game.hasPlayer(target => {
					if (target == player) {
						return player.countCards("h", card => lib.filter.cardDiscardable(card, player));
					}
					return target.countCards("h") >= Math.max(1, player.countCards("h"));
				})
			) {
				list.unshift("弃牌");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			list.unshift("扣血");
			var result = await player
				.chooseControl(list)
				.set("prompt", "###" + get.prompt("starzhangrong") + "###选择其中一项令任意名符合条件的角色执行，然后你摸等量的牌，回合结束时，若这些角色中有本回合未受到过伤害的角色，则你失去1点体力")
				.set("ai", () => {
					var player = _status.event.player;
					var controls = _status.event.controls.slice();
					/*
				var cards=player.getCards('hes',card=>get.tag(card,'damage')&&player.hasValueTarget(card));
				var cardx=cards.filter(card=>get.name(card)=='sha');
				cardx.sort((a,b)=>player.getUseValue(b)-player.getUseValue(a));
				cardx=cardx.slice(Math.min(cardx.length,player.getCardUsable('sha')),cardx.length);
				cards.removeArray(cardx);
				*/
					var targets1 = game.filterPlayer(target => get.attitude(player, target) < 0 && target.getHp() >= player.getHp() && get.effect(target, { name: "losehp" }, player, player) > 0 /*&&cards.some(card=>player.canUse(card,target))*/);
					_status.starzhangrong_check = true;
					var targets2 = game.filterPlayer(target => get.attitude(player, target) < 0 && target.countCards("h") >= Math.max(1, player.countCards("h")) && get.effect(target, { name: "guohe_copy2" }, player, player) > 0 /*&&cards.some(card=>player.canUse(card,target))*/);
					delete _status.starzhangrong_check;
					[targets1, targets2].forEach(list => {
						list.sort((a, b) => get.damageEffect(b) - get.damageEffect(a));
						list = list.slice(0, Math.min(player.getHp() /*,cards.length*/));
					});
					if (!controls.includes("弃牌")) {
						return 1 - get.sgn(targets1.length);
					}
					return Math.max(0, get.sgn(targets2.length - targets1.length));
				})
				.set("choiceList", choiceList)
				.forResult();
			if (result.control != "cancel2") {
				var choice = result.index;
				var result2 = await player
					.chooseTarget([1, player.getHp()], "请选择【掌戎】的目标", "令至多" + str + "名" + (choice ? "手牌数" : "体力值") + "大于你的角色各" + (choice ? "弃置一张手牌" : "失去1点体力"), (card, player, target) => {
						var name = _status.event.card.name;
						if (name == "guohe_copy2") {
							if (target == player) {
								return player.countCards("h", card => lib.filter.cardDiscardable(card, player));
							}
							return target.countCards("h") >= Math.max(1, player.countCards("h"));
						}
						return target.getHp() >= player.getHp();
					})
					.set("ai", target => {
						var player = _status.event.player;
						if (get.attitude(player, target) >= 0) {
							return 0;
						}
						return get.effect(target, _status.event.card, player, player);
					})
					.set("card", { name: choice ? "guohe_copy2" : "losehp" })
					.forResult();
				if (result2.bool) {
					var targets = result2.targets.sortBySeat();
					player.logSkill("starzhangrong", targets);
					targets.forEach(target => {
						target.addTempSkill("starzhangrong_threaten");
						if (choice) {
							target.chooseToDiscard("h", true);
						} else {
							target.loseHp();
						}
					});
					player.draw(targets.length);
					player.when("phaseEnd").step(async () => {
						targets.forEach(target => target.removeSkill("starzhangrong_threaten"));
						var targetx = targets.filter(target => !target.getHistory("damage").length);
						if (targetx.length) {
							targetx.forEach(target => target.chat("乐"));
							player.popup("杯具");
							await player.loseHp();
							return;
						}
						player.popup("洗具");
					});
				}
			}
		},
		global: "starzhangrong_check",
		subSkill: {
			check: {
				mod: {
					canBeDiscarded(card, player, target) {
						if (!_status.starzhangrong_check) {
							return;
						}
						if (player.hasSkill("starzhangrong") && get.position(card) != "h") {
							return false;
						}
					},
				},
			},
			threaten: {
				charlotte: true,
				trigger: { player: "damageEnd" },
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill("starzhangrong_threaten");
				},
				ai: { threaten: 114514 + 1919810 },
				mark: true,
				markimage: "image/card/sha.png",
				intro: { content: "我还没受到伤害哟！" },
			},
		},
	},
	starhaoshou: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return event.player != player && event.card.name == "jiu" && player.isDamaged() && event.player.group == "qun";
		},
		direct: true,
		zhuSkill: true,
		async content(event, trigger, player) {
			var target = trigger.player;
			var result = await target
				.chooseBool(get.prompt("starhaoshou", player), "令" + get.translation(player) + "回复1点体力")
				.set("choice", get.recoverEffect(player, target, target) > 0)
				.forResult();
			if (result.bool) {
				target.line(player);
				player.logSkill("starhaoshou");
				player.recover(target);
			}
		},
		//global:'starhaoshou_global',
		subSkill: {
			global: {
				audio: "starhaoshou",
				forceaudio: true,
				filter(event, player) {
					if (
						!player.countCards("hes", card => {
							if (get.position(card) == "h" && _status.connectMode) {
								return true;
							}
							return get.name(card) == "jiu";
						})
					) {
						return false;
					}
					return event.type == "dying" && event.dying && event.dying != player && event.dying.hp <= 0 && event.dying.hasZhuSkill("starhaoshou") && player.group == "qun";
				},
				filterCard(card, player) {
					return get.name(card) == "jiu";
				},
				check: () => 1,
				viewAs: { name: "tao" },
				position: "hes",
				prompt() {
					return "将一张【酒】当作【桃】对" + get.translation(_status.event.dying) + "使用";
				},
				ai: {
					save: true,
					skillTagFilter(player, arg, target) {
						if (
							!player.countCards("hes", card => {
								if (get.position(card) == "h" && _status.connectMode) {
									return true;
								}
								return get.name(card) == "jiu";
							}) ||
							player == target ||
							!target.hasSkill("starhaoshou") ||
							player.group != "qun"
						) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	star_dongzhuo: "星董卓",
	star_dongzhuo_prefix: "星",
	starweilin: "威临",
	starweilin_info: "锁定技，当你于回合内对一名角色造成伤害时，若其本回合未受到过伤害，且你本回合使用的牌数大于等于其体力值，则此伤害+1。",
	starzhangrong: "掌戎",
	starzhangrong_info: "准备阶段，你可以选择令至多X名体力值大于等于你的角色各失去1点体力或令至多X名手牌数大于等于你的角色各弃置一张手牌（X为你的体力值）。若如此做，你摸等同于选择角色数的牌，且本回合结束时，若这些角色中存在本回合未受到过伤害的角色，则你失去1点体力。",
	starhaoshou: "豪首",
	//starhaoshou_info:'主公技。①其他群势力角色使用【酒】结算完毕后，其可以令你回复1点体力。②当你处于濒死状态时，其他群势力角色可以将【酒】当作【桃】对你使用。',
	starhaoshou_info: "主公技，其他群势力角色使用【酒】结算完毕后，其可以令你回复1点体力。",
	"#starweilin1": "今吾入京城，欲寻人而食。",
	"#starweilin2": "天下事在我，我今为之，谁敢不从？",
	"#starzhangrong1": "尔欲行大事，问过吾掌中兵刃否？",
	"#starzhangrong2": "西凉铁骑曳城，天下高楼可摧！",
	"#starhaoshou1": "满朝诸公，视吾剑不利否？",
	"#starhaoshou2": "顺我者生，逆我者十死无生！",
	"#star_dongzhuo:die": "美人迷人眼，溢权昏人智……",
};

export const characterTitle = {
	star_dongzhuo: "千里草的魔阀",
};

export const rank = "am";

export const rarity = "epic";
