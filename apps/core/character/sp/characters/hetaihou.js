import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hetaihou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zhendu", "qiluan"],
		names: "何|null",
	},
};

export const skill = {
	zhendu: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return /*(get.mode()!='guozhan'||event.player!=player)&&*/ event.player.isIn() && player.countCards("h") > 0 && event.player.hasUseTarget({ name: "jiu" }, null, event);
		},
		direct: true,
		preHidden: true,
		async content(event, trigger, player) {
			let nono = Math.abs(get.attitude(player, trigger.player)) < 3;
			if (player == trigger.player || get.damageEffect(trigger.player, player, player) <= 0 || !trigger.player.hasUseTarget({ name: "jiu" }, null, trigger)) {
				nono = true;
			} else if (trigger.player.hp > 2) {
				nono = true;
			} else if (trigger.player.hp > 1 && player.countCards("h") < 3 && trigger.player.canUse("sha", player) && !player.countCards("h", "shan") && trigger.player.countCards("h") >= 3) {
				nono = true;
			}
			const next = player.chooseToDiscard(get.prompt2("zhendu", trigger.player));
			next.set("ai", function (card) {
				if (_status.event.nono) {
					return -1;
				}
				return 7 - get.useful(card);
			});
			next.set("logSkill", ["zhendu", trigger.player]);
			next.set("nono", nono);
			next.setHiddenSkill("zhendu");
			let result = await next.forResult();
			if (result.bool) {
				const childResult = await trigger.player.chooseUseTarget({ name: "jiu" }, true, "noTargetDelay", "nodelayx").forResult();
				if (childResult) {
					result = childResult;
				}
			} else {
				event.finish();
				return;
			}
			if (result.bool && trigger.player != player) {
				await trigger.player.damage();
			}
		},
		ai: {
			threaten: 2,
			expose: 0.3,
		},
	},
	qiluan: {
		audio: "qiluan2",
		preHidden: true,
		trigger: { global: "phaseEnd" },
		frequent: true,
		filter(event, player) {
			return game.hasPlayer2(function (current) {
				return current.getStat("kill") > 0;
			});
		},
		prompt(event, player) {
			var num = game.countPlayer2(function (current) {
				return (current.getStat("kill") || 0) * (current == player ? 3 : 1);
			});
			return get.prompt("qiluan") + "（可摸" + get.cnNumber(num) + "张牌）";
		},
		async content(event, trigger, player) {
			//if(get.mode()=='guozhan'){
			//	player.draw(3);
			//}
			//else{
			player.draw(
				game.countPlayer2(current => {
					return (current.getStat("kill") || 0) * (current === player ? 3 : 1);
				})
			);
			//}
		},
		subSkill: {
			draw: {
				audio: "qiluan2",
				trigger: { global: "dieAfter" },
				frequent: true,
				filter(event, player) {
					return /*get.mode()!='guozhan'&&*/ player != event.source;
				},
				async content(event, trigger, player) {
					player.draw();
				},
			},
		},
	},
	qiluan2: {
		audio: 2,
	},
	zniaoxiang: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" && !event.getParent().directHit.includes(event.target);
		},
		//priority:-1,
		logTarget: "target",
		async content(event, trigger, player) {
			const id = trigger.target.playerid;
			const map = trigger.getParent().customArgs;
			if (!map[id]) {
				map[id] = {};
			}
			if (typeof map[id].shanRequired === "number") {
				map[id].shanRequired++;
			} else {
				map[id].shanRequired = 2;
			}
		},
	},
	shangyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target && target.countCards("h");
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardButton(event.target, event.target.getCards("h"))
				.set("filterButton", function (button) {
					return get.color(button.link) == "black";
				})
				.forResult();
			if (result.bool) {
				await event.target.discard(result.links[0]);
			}
		},
		ai: {
			order: 11,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
			threaten: 1.1,
		},
	},
	shengxi: {
		trigger: { player: "phaseDiscardBegin" },
		frequent: true,
		filter(event, player) {
			return !player.getStat("damage");
		},
		async content(event, trigger, player) {
			player.draw(2);
		},
		audio: 2,
		audioname: ["liushan"],
	},
	shoucheng: {
		init(player) {
			game.addGlobalSkill("shoucheng_draw", player);
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("shoucheng", null, null, false), true)) {
				game.removeGlobalSkill("shoucheng_draw");
			}
		},
		trigger: {
			global: ["equipAfter", "addJudgeAfter", "loseAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		audio: 2,
		direct: true,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				if (current == _status.currentPhase) {
					return false;
				}
				var evt = event.getl(current);
				return evt && evt.hs && evt.hs.length && current.countCards("h") == 0;
			});
		},
		async content(event, trigger, player) {
			event.list = game
				.filterPlayer(function (current) {
					if (current == _status.currentPhase) {
						return false;
					}
					var evt = trigger.getl(current);
					return evt && evt.hs && evt.hs.length;
				})
				.sortBySeat(_status.currentPhase);
			while (true) {
				const target = event.list.shift();
				event.target = target;
				if (target.isIn() && target.countCards("h") == 0) {
					const result = await player
						.chooseBool(get.prompt2("shoucheng", target))
						.set("ai", function () {
							return get.attitude(_status.event.player, _status.event.getParent().target) > 0;
						})
						.forResult();
					if (result.bool) {
						player.logSkill(event.name, target);
						if (player !== target && (get.mode() !== "identity" || player.identity !== "nei")) {
							player.addExpose(0.15);
						}
						await target.draw();
					}
				}
				if (!event.list.length) {
					break;
				}
			}
		},
		ai: {
			threaten: 1.3,
		},
		subSkill: {
			draw: {
				trigger: { player: "dieAfter" },
				filter(event, player) {
					return !game.hasPlayer(current => {
						return current.hasSkill("shoucheng", null, null, false);
					}, true);
				},
				async content(event, trigger, player) {
					game.removeGlobalSkill("shoucheng_draw");
				},
				ai: {
					noh: true,
					skillTagFilter(player, tag, arg) {
						if (player === _status.currentPhase || player.countCards("h") !== 1) {
							return false;
						}
						return game.hasPlayer(current => {
							return current.hasSkill("shoucheng") && player.isFriendOf(current);
						});
					},
				},
			},
		},
	},
};

export const translate = {
	hetaihou: "何太后",
	shengxi: "生息",
	shoucheng: "守成",
	shangyi: "尚义",
	zniaoxiang: "鸟翔",
	zhendu: "鸩毒",
	qiluan: "戚乱",
	qiluan2: "戚乱",
	qiluan_info: "一名角色的回合结束时，你可以摸3X+Y张牌（X为你本回合内杀死过的角色数，Y为本回合内其他角色杀死过的角色数）。",
	//qiluan_info_guozhan:'一名角色的回合结束时，若你于回合内杀死过角色，则你可以摸三张牌。',
	zhendu_info: "一名角色的出牌阶段开始时，你可以弃置一张手牌，视为该角色使用了一张【酒】。若该角色不是你，你对其造成1点伤害。",
	//zhendu_info_guozhan:'其他角色的出牌阶段开始时，你可以弃置一张手牌，视为该角色使用了一张【酒】。若如此做，你对其造成1点伤害。',
	shangyi_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后弃置其中的一张黑色牌。",
	zniaoxiang_info: "锁定技，当你使用【杀】指定目标后，你令目标角色响应此【杀】所需要使用的【闪】的数目+1。",
	shoucheng_info: "当一名角色于其回合外失去手牌时，若其没有手牌，则你可令该角色摸一张牌。",
	shengxi_info: "弃牌阶段开始时，若你本回合内未造成过伤害，则你可以摸两张牌。",
	"#zhendu1": "怪只怪你，不该生有皇子！",
	"#zhendu2": "后宫之中，岂有你的位置！",
	"#qiluan21": "待我召吾兄入宫，谁敢不从？",
	"#qiluan22": "本后自有哥哥在外照应，有什么好担心的！",
	"#hetaihou:die": "你们男人造的孽，非要说什么红颜祸水……",
	"#shangyi1": "大丈夫为人坦荡，看下手牌算什么。",
	"#shangyi2": "敌情已了然于胸，即刻出发！",
};

export const characterTitle = {
	hetaihou: "弄权之蛇蝎",
};

export const characterIntro = {
	hetaihou: "大将军何进的妹妹，汉灵帝刘宏第二任皇后，汉少帝刘辩的生母。何氏出身于屠户家庭，后选入掖庭，得到汉灵帝临幸，生下皇子刘辩，并受封贵人。光和三年（180年），立为皇后。中平六年（189年），汉灵帝去世，刘辩继位，尊何氏为皇太后。董卓进京，废黜刘辩，不久毒杀刘辩及何氏。",
};

export const rank = "bm";

export const rarity = "rare";
