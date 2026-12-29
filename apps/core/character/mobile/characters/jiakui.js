import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiakui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["tongqu", "xinwanlan"],
	},
};

export const skill = {
	//苏飞，新贾逵
	tongqu: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "dying", "phaseDrawBegin2"],
			player: ["enterGame", "phaseZhunbeiBegin"],
		},
		direct: true,
		filter(event, player) {
			if (event.name == "phaseDraw") {
				return event.player.hasMark("tongqu");
			}
			if (event.name == "dying") {
				return event.player.hasMark("tongqu");
			}
			if (event.name == "phaseZhunbei") {
				return game.hasPlayer(function (current) {
					return !current.hasMark("tongqu");
				});
			}
			return !player.hasMark("tongqu") && (event.name != "phase" || game.phaseNumber == 0);
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseDraw") {
				player.logSkill("tongqu", trigger.player);
				await trigger.player.draw("nodelay");
				trigger.player.addTempSkill("tongqu2", "phaseDrawAfter");
				return;
			}
			if (trigger.name == "dying") {
				player.logSkill("tongqu", trigger.player);
				trigger.player.removeMark("tongqu", 1);
				return;
			}
			if (trigger.name == "phaseZhunbei") {
				const result = await player
					.chooseTarget(get.prompt2("tongqu"), function (card, player, target) {
						return !target.hasMark("tongqu");
					})
					.set("ai", function (target) {
						if (_status.event.player.hp < 3) {
							return 0;
						}
						return get.attitude(_status.event.player, target);
					})
					.forResult();
				if (result.bool) {
					const target = result.targets[0];
					await player.loseHp();
					player.logSkill("tongqu", target);
					target.addMark("tongqu", 1);
				}
				return;
			}
			player.logSkill("tongqu");
			player.addMark("tongqu", 1);
		},
		marktext: "渠",
		intro: { content: "mark", name2: "渠" },
	},
	tongqu2: {
		trigger: { player: "phaseDrawEnd" },
		forced: true,
		silent: true,
		sourceSkill: "tongqu",
		filter(event, player) {
			var bool = game.hasPlayer(function (current) {
				return current != player && current.hasMark("tongqu");
			});
			return (
				player.countCards("he", function (card) {
					if (bool) {
						return true;
					}
					return lib.filter.cardDiscardable(card, player);
				}) > 0
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					forced: true,
					position: "he",
					filterCard: true,
					filterTarget(card, player, target) {
						return player != target && target.hasMark("tongqu");
					},
					selectTarget() {
						if (ui.selected.cards.length && !lib.filter.cardDiscardable(ui.selected.cards[0], _status.event.player)) {
							return [1, 1];
						}
						return [0, 1];
					},
					prompt: "弃置一张牌，或将一张牌交给一名有“渠”的其他角色",
					ai1(card) {
						var player = _status.event.player;
						if (get.name(card) == "du") {
							return 20;
						}
						if (get.position(card) == "e" && get.value(card) <= 0) {
							return 14;
						}
						if (
							get.position(card) == "h" &&
							game.hasPlayer(function (current) {
								return current != player && current.hasMark("tongqu") && get.attitude(player, current) > 0 && current.getUseValue(card) > player.getUseValue(card) && current.getUseValue(card) > player.getUseValue(card);
							})
						) {
							return 12;
						}
						if (
							game.hasPlayer(function (current) {
								return current != player && current.hasMark("tongqu") && get.attitude(player, current) > 0;
							})
						) {
							if (card.name == "wuxie") {
								return 11;
							}
							if (card.name == "shan" && player.countCards("h", "shan") > 1) {
								return 9;
							}
						}
						return 6 / Math.max(1, get.value(card));
					},
					ai2(target) {
						var player = _status.event.player;
						var card = ui.selected.cards[0];
						var att = get.attitude(player, target);
						if (card.name == "du") {
							return -6 * att;
						}
						if (att > 0) {
							if (get.position(card) == "h" && target.getUseValue(card) > player.getUseValue(card)) {
								return 4 * att;
							}
							if (target.hasUseTarget(card)) {
								return 2 * att;
							}
							return 1.2 * att;
						}
						return 0;
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			if (result.targets.length) {
				const target = result.targets[0];
				await player.give(result.cards, target);
				const card = result.cards[0];
				if (target.getCards("h").includes(card) && get.type(card) == "equip") {
					await target.chooseUseTarget(card, true).forResult();
				}
			} else {
				await player.discard(result.cards);
			}
		},
	},
	xinwanlan: {
		audio: "wanlan",
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return event.player.hp <= event.num && player.countCards("e") >= 1;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) < 4) {
				return false;
			}
			if (player.countCards("hs", card => player.canSaveCard(card, event.player)) >= 1 + event.num - event.player.hp) {
				return false;
			}
			if (event.player == player || event.player == get.zhu(player)) {
				return true;
			}
			return !player.hasUnknown();
		},
		async content(event, trigger, player) {
			player.discard(player.getCards("e"));
			trigger.cancel();
		},
	},
	wanlan: {
		audio: 2,
		trigger: { global: "dying" },
		check(event, player) {
			if (get.attitude(player, event.player) < 4) {
				return false;
			}
			if (player.countCards("hs", card => player.canSaveCard(card, event.player)) >= 1 - event.player.hp) {
				return false;
			}
			if (event.player == player || event.player == get.zhu(player)) {
				return true;
			}
			if (_status.currentPhase && get.damageEffect(_status.currentPhase, player, player) < 0) {
				return false;
			}
			if (get.recoverEffect(event.player, player, player) <= 0) {
				return false;
			}
			return !player.hasUnknown();
		},
		limited: true,
		filter(event, player) {
			return event.player.hp <= 0;
		},
		skillAnimation: true,
		animationColor: "thunder",
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const hs = player.getCards("h");
			if (hs.length) {
				await player.modedDiscard(hs);
			}
			await trigger.player.recoverTo(1);
			if (_status.currentPhase?.isIn()) {
				player
					.when({ global: "dyingAfter" })
					.filter(evt => evt === trigger)
					.step(async () => await _status.currentPhase?.damage());
			}
		},
	},
};

export const translate = {
	jiakui: "贾逵",
	wanlan: "挽澜",
	wanlan_info: "限定技，当一名角色进入濒死状态时，你可以弃置所有手牌（无牌可不弃）。其回复体力至1点，然后你对当前回合角色造成1点伤害。",
	tongqu: "通渠",
	tongqu_info: "游戏开始时，你拥有一个“渠”标记。准备阶段，你可以失去1点体力令一名没有“渠”标记的角色获得“渠”标记。有“渠”的角色摸牌阶段额外摸一张牌，然后将一张牌交给其他有“渠”的角色或弃置。若以此法给出的是装备牌则使用之。当有“渠”的角色进入濒死状态时，移除其“渠”标记。",
	xinwanlan: "挽澜",
	xinwanlan_info: "当一名角色受到伤害值不小于体力值的伤害时，你可以弃置装备区中的所有牌（至少一张） 防止此伤害。",
	"#tongqu1": "断山蓄水，以备不虞之变。",
	"#tongqu2": "开渠联镇，但求百姓得利。",
	"#wanlan1": "挽狂澜于既倒，扶大厦于将倾。",
	"#wanlan2": "深受国恩，今日便是报偿之时！",
	"#jiakui:die": "不斩孙权，九泉之下羞见先帝啊！",
};

export const characterTitle = {
	jiakui: "肃齐万里",
};

export const characterIntro = {
	jiakui: "贾逵（174年—228年），本名贾衢，字梁道，河东襄陵人（今山西临汾县）。汉末三国时期魏国名臣，西晋开国功臣贾充父亲。初为并州郡吏，迁渑池县令，拜弘农太守，历仕曹操、曹丕、曹叡三世，是曹魏政权中具有军政才干的人物，终其一生为魏国统一事业作出卓越贡献。担任豫州刺史期间，兴修水利，凿通运河二百余里，时称“贾侯渠”，便利民生。随同曹丕伐吴，进封阳里亭侯，加号建威将军。石亭之战，率军救出曹休。太和二年，去世，赠本官，谥号为肃，《唐会要》将其尊为魏晋八君子之一。",
};

export const rank = "b";

export const rarity = "epic";
