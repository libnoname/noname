import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olgongjie", "olxiangxv", "olxiangzuo"],
	},
};

export const skill = {
	//曹宇
	olgongjie: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			let history = player.actionHistory,
				isRound = false;
			history.forEach((evt, index) => {
				if (evt.isRound) {
					isRound = index;
				}
			});
			if (isRound === false) {
				return false;
			}
			for (let num = 0; num < history.length - 1; num++) {
				if (num < isRound || history[num].isSkipped) {
					continue;
				}
				return num == history.length - 1;
			}
			return true;
		},
		direct: true,
		async content(event, trigger, player) {
			var num = player.countCards("he"),
				draws = [];
			var { bool, targets } = await player
				.chooseTarget(get.prompt2("olgongjie"), [1, num], lib.filter.notMe)
				.set("ai", target => get.attitude(_status.event.player, target))
				.forResult();
			if (!bool) {
				return;
			}
			targets = targets.sortBySeat();
			player.logSkill("olgongjie", targets);
			for (var target of targets) {
				var { bool, cards } = await target.gainPlayerCard(player, true, "he").forResult();
				if (bool) {
					draws.add(get.suit(cards[0], player));
				}
			}
			player.draw(draws.length);
		},
	},
	olxiangxv: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const target = _status.currentPhase;
			if (!target?.isIn() || !player.hasSkill("olxiangxv_in")) {
				return false;
			}
			const num = target.countCards("h") - player.countCards("h");
			if (num == 0 || (num > 0 && player.countCards("h") >= 5)) {
				return false;
			}
			return num > 0 || player.countDisabledSlot(player, "h");
		},
		check(event, player) {
			const target = _status.currentPhase,
				num = target.countCards("h") - player.countCards("h");
			return num > 0 || (num == -2 && player.isDamaged());
		},
		usable: 1,
		logTarget: () => _status.currentPhase,
		async content(event, trigger, player) {
			const target = _status.currentPhase,
				num = target.countCards("h") - player.countCards("h");
			if (num > 0) {
				if (player.countCards("h") < 5) {
					await player.draw(Math.min(5 - player.countCards("h"), num));
				}
			} else {
				const result = await player.chooseToDiscard(-num, "h", true, "allowChooseAll").forResult();
				if (result?.bool && result.cards?.length > 1) {
					if (player.isDamaged()) {
						await player.recover();
					}
				}
			}
		},
		group: "olxiangxv_mark",
		subSkill: {
			mark: {
				charlotte: true,
				trigger: {
					player: "loseAfter",
					global: ["gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (!_status.currentPhase || !_status.currentPhase.isIn()) {
						return false;
					}
					if (!player.isMinHandcard()) {
						return false;
					}
					const evt = event.getl(player);
					return evt?.player == player && evt?.hs?.length > 0;
				},
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addTempSkill("olxiangxv_in");
				},
			},
			in: { charlotte: true },
		},
	},
	olxiangzuo: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(target => target != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					selectCard: [1, Infinity],
					filterTarget: lib.filter.notMe,
					position: "he",
					allowChooseAll: true,
					ai1(card) {
						const player = get.event().player;
						if (!ui.selected.targets.length) {
							return 0;
						}
						const target = ui.selected.targets[0];
						if (
							player.hasAllHistory("useSkill", evt => {
								return evt.skill == "olgongjie" && (evt.targets || [evt.target]).includes(target);
							}) &&
							player.hasAllHistory("useSkill", evt => {
								return evt.skill == "olxiangxv" && (evt.targets || [evt.target]).includes(target);
							})
						) {
							if (get.attitude(player, target) > 0) {
								return 1;
							}
							if (player.canSaveCard(card, player)) {
								return 0;
							}
							if (ui.selected.cards.length + player.hp >= player.maxHp) {
								return 0;
							}
							return 20 - get.value(card);
						}
						if (get.attitude(player, target) > 0 && !player.countCards("he", cardx => player.canSaveCard(cardx, player))) {
							return 1;
						}
						return 0;
					},
					ai2(target) {
						const player = get.event().player;
						const goon =
								player.hasAllHistory("useSkill", evt => {
									return evt.skill == "olgongjie" && (evt.targets || [evt.target]).includes(target);
								}) &&
								player.hasAllHistory("useSkill", evt => {
									return evt.skill == "olxiangxv" && (evt.targets || [evt.target]).includes(target);
								}),
							att = get.attitude(player, target);
						if (goon) {
							return 5 * att;
						}
						if (player.countCards("he", cardx => player.canSaveCard(cardx, player)) > 0) {
							return att;
						}
						return 0;
					},
				})
				.forResult();
		},
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = event.cards;
			player.awakenSkill(event.name);
			await player.give(cards, target);
			if (
				player.hasAllHistory("useSkill", evt => {
					return evt.skill == "olgongjie" && evt.targets.includes(target);
				}) &&
				player.hasAllHistory("useSkill", evt => {
					return evt.skill == "olxiangxv" && evt.targets.includes(target);
				})
			) {
				await player.recover(cards.length);
			}
		},
		ai: {
			combo: "olgongjie",
		},
	},
	//OL飞扬
	olfeiyang: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return (
				player.countCards("h", card => {
					return _status.connectMode || lib.filter.cardDiscardable(card, player);
				}) >= lib.skill.olfeiyang.getNum && player.countCards("j")
			);
		},
		direct: true,
		limited: true,
		getNum: 2,
		//skillAnimation:true,
		//animationColor:'orange',
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard(get.prompt2("olfeiyang"), lib.skill.olfeiyang.getNum)
				.set("ai", function (card) {
					var player = _status.event.player;
					if (player.hasSkill("dckanyu", null, false, false) && !player.hasCards("j", card => card.name == "lebu")) {
						return false;
					}
					if (
						player.hasCard(function (card) {
							return (
								get.effect(
									player,
									{
										name: card.viewAs || card.name,
										cards: [card],
									},
									player,
									player
								) < 0
							);
						}, "j")
					) {
						return 9 - get.value(card);
					}
					return 0;
				})
				.set("logSkill", "olfeiyang")
				.forResult();
			if (result.bool) {
				player.awakenSkill(event.name);
				await player.discardPlayerCard(player, "j", true);
			}
		},
	},
};

export const translate = {
	olfeiyang: "飞扬",
	olfeiyang_info: "限定技，准备阶段，你可以弃置两张手牌，然后弃置判定区的一张牌。",
	//olfeiyang_info: "准备阶段，你可以弃置三张牌，然后弃置判定区的一张牌。",
	caoyu: "曹宇",
	olgongjie: "恭节",
	olgongjie_info: "每轮的首个回合开始时，你可以令任意名角色获得你的一张牌，然后你摸X张牌（X为你本次失去的花色数）。",
	olxiangxv: "相胥",
	olxiangxv_info: "一名角色的回合结束时，若你本回合的手牌数因失去手牌变为过全场最少，则你可以将手牌数调整至与当前回合角色手牌数相同（至多摸至五张），然后若你以此法弃置了至少两张手牌，则你回复1点体力。",
	olxiangzuo: "襄胙",
	olxiangzuo_info: `限定技，当你进入濒死状态时，你可以交给一名其他角色任意张牌，然后若你已对其发动过${get.poptip("olgongjie")}和${get.poptip("olxiangxv")}，你回复等量的体力。`,
	"#olgongjie1": "身负浩然之气，当以恭节待人。",
	"#olgongjie2": "生于帝王之家，不可忘恭失节。",
	"#olxiangxv1": "今之大魏，非一家一姓之国。",
	"#olxiangxv2": "宇内同庆，奏凯歌于长垣。",
	"#olxiangzuo1": "怀济沧海之心，徒拔剑而茫然。",
	"#olxiangzuo2": "执三尺之青锋，卫大魏之宗庙。",
	"#caoyu:die": "满园秋霜落，一人叹奈何……",
};

export const characterTitle = {
	caoyu: "燕王",
};

export const characterIntro = {
	caoyu: "曹宇（？－278年），字彭祖，沛国谯县（今安徽亳州）人。三国时期魏国宗室，魏武帝曹操与环夫人之子，邓哀王曹冲同母兄弟。太和六年，封为燕王。魏明帝病危，欲以大将军辅政，不果。其子常道乡公曹奂，是魏国末代皇帝，史称魏元帝。晋朝建立后，降封燕公。咸宁四年（278年），曹宇去世。",
};

export const rank = "b";

export const rarity = "rare";
