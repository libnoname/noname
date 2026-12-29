import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["oltianxiang", "olhongyan", "piaoling"],
		names: "桥|null",
	},
};

export const skill = {
	oltianxiang: {
		audio: "tianxiang",
		audioname: ["daxiaoqiao", "re_xiaoqiao", "ol_xiaoqiao"],
		trigger: { player: "damageBegin4" },
		direct: true,
		filter(event, player) {
			return (
				player.countCards("he", function (card) {
					if (_status.connectMode && get.position(card) == "h") {
						return true;
					}
					return get.suit(card, player) == "heart";
				}) > 0 && event.num > 0
			);
		},
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseCardTarget({
					filterCard(card, player) {
						return get.suit(card) == "heart" && lib.filter.cardDiscardable(card, player);
					},
					filterTarget(card, player, target) {
						return player != target;
					},
					position: "he",
					ai1(card) {
						return 10 - get.value(card);
					},
					ai2(target) {
						var att = get.attitude(_status.event.player, target);
						var trigger = _status.event.getTrigger();
						var da = 0;
						if (_status.event.player.hp == 1) {
							da = 10;
						}
						var eff = get.damageEffect(target, trigger.source, target);
						if (att == 0) {
							return 0.1 + da;
						}
						if (eff >= 0 && att > 0) {
							return att + da;
						}
						if (att > 0 && target.hp > 1) {
							if (target.maxHp - target.hp >= 3) {
								return att * 1.1 + da;
							}
							if (target.maxHp - target.hp >= 2) {
								return att * 0.9 + da;
							}
						}
						return -att + da;
					},
					prompt: get.prompt("oltianxiang"),
					prompt2: lib.translate.oltianxiang_info,
				})
				.forResult();
			// step 1
			if (result.bool) {
				await player.discard(result.cards);
				var target = result.targets[0];
				const result2 = await player
					.chooseControlList(
						true,
						function (event, player) {
							var target = _status.event.target;
							var att = get.attitude(player, target);
							if (target.hasSkillTag("maihp")) {
								att = -att;
							}
							if (att > 0) {
								return 0;
							} else {
								return 1;
							}
						},
						["令" + get.translation(target) + "受到伤害来源对其造成的1点伤害，然后摸X张牌（X为其已损失体力值且至多为5）", "令" + get.translation(target) + "失去1点体力，然后获得" + get.translation(result.cards)]
					)
					.set("target", target)
					.forResult();
				player.logSkill(event.name, target);
				trigger.cancel();
				event.target = target;
				event.card = result.cards[0];
				// step 2
				if (typeof result2.index == "number") {
					event.index = result2.index;
					if (result2.index) {
						event.related = event.target.loseHp();
					} else {
						const param = trigger.source ? { source: trigger.source, nocard: true } : { nosource: true, nocard: true };
						event.related = event.target.damage(param);
					}
					await event.related;
				} else {
					return;
				}
				// step 3
				if (event.related.cancelled || target.isDead()) {
					return;
				}
				if (event.index && event.card.isInPile()) {
					await target.gain(event.card, "gain2");
				} else if (target.getDamagedHp()) {
					await target.draw({ num: Math.min(5, target.getDamagedHp()) });
				}
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (get.tag(card, "damage") && target.countCards("he") > 1) {
						return 0.7;
					}
				},
			},
		},
	},
	olhongyan: {
		audio: "rehongyan",
		mod: {
			suit(card, suit) {
				if (suit == "spade") {
					return "heart";
				}
			},
			maxHandcardBase(player, num) {
				if (
					player.countCards("e", function (card) {
						return get.suit(card, player) == "heart";
					})
				) {
					return player.maxHp;
				}
			},
		},
	},
	piaoling: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const result = await player
				.judge(function (card) {
					return get.suit(card) == "heart" ? 2 : 0;
				})
				.set("judge2", function (result) {
					return result.bool ? true : false;
				})
				.forResult();
			if (result?.card && result.suit == "heart") {
				const { card } = result;
				if (get.position(card, true) == "d") {
					const result2 = await player
						.chooseTarget("飘零：令一名角色获得" + get.translation(card) + "，或点【取消】将其置于牌堆顶")
						.set("ai", function (target) {
							var player = _status.event.player;
							var att = get.attitude(player, target);
							if (player == target) {
								att /= 2;
							}
							return att;
						})
						.forResult();
					if (result2.bool && result2.targets?.length) {
						const {
							targets: [target],
						} = result2;
						player.line(target, "green");
						await target.gain(card, "gain2");
						if (player == target) {
							await player.chooseToDiscard("he", true);
						}
					} else {
						game.log(player, "将", card, "置于牌堆顶");
						await game.cardsGotoPile(card, "insert");
					}
				}
			}
		},
	},
	xinyicong: {
		audio: "yicong",
		mod: {
			globalFrom(from, to, current) {
				return current - Math.max(0, from.hp - 1);
			},
			globalTo(from, to, current) {
				return current + Math.max(0, to.getDamagedHp() - 1);
			},
		},
		ai: {
			threaten: 0.8,
		},
	},
	rezongshi: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup();
			},
		},
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") > player.hp;
		},
		async content(event, trigger, player) {
			player.addTempSkill("rezongshi_paoxiao");
		},
	},
	rezongshi_paoxiao: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return Infinity;
				}
			},
		},
	},
	rehongyan: {
		audio: 2,
		mod: {
			suit(card, suit) {
				if (suit == "spade") {
					return "heart";
				}
			},
		},
		trigger: { player: "loseEnd" },
		filter(event, player) {
			if (player == _status.currentPhase || !event.visible || player.hp <= player.countCards("h")) {
				return false;
			}
			for (var i = 0; i < event.cards2.length; i++) {
				if (get.suit(event.cards2[i], player) == "heart") {
					return true;
				}
			}
			return false;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	ol_xiaoqiao: "界小乔",
	ol_xiaoqiao_prefix: "界",
	rehongyan: "红颜",
	rehongyan_info: "锁定技，你区域内的黑桃牌和黑桃判定牌均视为红桃。当你于回合外正面朝上失去红桃牌后，若你的手牌数小于体力值，你摸一张牌。",
	rezongshi: "宗室",
	rezongshi_info: "锁定技，你的手牌上限+X（X为存活势力数）。准备阶段，若你的手牌数大于体力值，则你本回合内使用【杀】无次数限制。",
	xinyicong: "义从",
	xinyicong_info: "锁定技，你计算与其他角色的距离时-X，其他角色计算与你的距离时+Y（X为你的体力值-1，Y为你的已损失体力值-1）。",
	oltianxiang: "天香",
	oltianxiang_info: "当你受到伤害时，你可以弃置一张红桃牌，防止此伤害并选择一名其他角色，然后你选择一项：1.令其受到伤害来源对其造成的1点伤害，然后摸X张牌（X为其已损失体力值且至多为5）；2.令其失去1点体力，然后获得你弃置的牌。",
	olhongyan: "红颜",
	olhongyan_info: "锁定技，你的黑桃牌的花色视为红桃。若你的装备区内有红桃牌，则你的手牌上限基数视为体力上限。",
	piaoling: "飘零",
	piaoling_info: "结束阶段，你可以进行判定。若判定结果为红桃，则你选择一项：1.将此牌交给一名角色。若你交给了自己，则你弃置一张牌。2.将此牌置于牌堆顶。",
	"#rehongyan1": "红颜娇花好，折花门前盼。",
	"#rehongyan2": "我的容貌，让你心动了吗？",
	"#piaoling1": "清风拂枝，落花飘零。",
	"#piaoling2": "花自飘零水自流。",
	"#ol_xiaoqiao:die": "同心而离居，忧伤以终老……",
	"#tianxiang_ol_xiaoqiao1": "你岂会懂我的美丽？",
	"#tianxiang_ol_xiaoqiao2": "碧玉闺秀，只可远观。",
};

export const characterTitle = {
	ol_xiaoqiao: "仙姿玉质",
};

export const rank = "bm";

export const rarity = "rare";
