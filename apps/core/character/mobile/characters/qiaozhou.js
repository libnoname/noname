import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qiaozhou: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zhiming", "xingbu"],
	},
};

export const skill = {
	//谯周
	zhiming: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseDiscardEnd"] },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			if (player.countCards("he") > 0) {
				const next = player.chooseCard("he", "知命：是否将一张牌置于牌堆顶？");
				if (trigger.name == "phaseZhunbei") {
					next.set("ai", function (card) {
						var player = _status.event.player,
							js = player.getCards("j");
						if (js.length) {
							var judge = get.judge(js[0]);
							if (judge && judge(card) >= 0) {
								return 20 - get.value(card);
							}
						}
						return 0;
					});
				} else {
					next.set("ai", function (card) {
						var player = _status.event.player,
							js = player.next.getCards("j");
						if (js.length) {
							var judge = get.judge(js[0]);
							if (judge && (judge(card) + 0.01) * get.attitude(player, player.next) > 0) {
								return 20 - get.value(card);
							}
						}
						return 0;
					});
				}
				const result = await next.forResult();
				if (result.bool && result.cards?.length) {
					player.$throw(get.position(result.cards[0]) == "e" ? result.cards[0] : 1, 1000);
					game.log(player, "将", get.position(result.cards[0]) == "e" ? result.cards[0] : "#y一张手牌", "置于了牌堆顶");
					await player.lose(result.cards, ui.cardPile, "insert");
					await game.delayx();
				}
			}
		},
		ai: { guanxing: true },
	},
	xingbu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		prompt2: "亮出牌堆顶的三张牌，并可以根据其中红色牌的数量，令一名其他角色获得一种效果",
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await player.showCards(cards, get.translation(player) + "发动了【星卜】", true).set("clearArena", false);
			let num = cards.filter(card => get.color(card, false) == "red").length;
			event.num = num;
			let prompt = "";
			if (num <= 1) {
				prompt = "其于准备阶段开始时弃置一张手牌";
			} else if (num == 2) {
				prompt = "其使用【杀】的次数上限-1，跳过弃牌阶段";
			} else {
				prompt = "其摸牌阶段多摸两张牌，使用【杀】的次数上限+1";
			}
			if (!game.hasPlayer(current => player != current)) {
				return;
			}
			const result = await player
				.chooseTarget("星卜：你可以一名其他角色直到其回合结束获得以下效果", prompt, lib.filter.notMe)
				.set("ai", target => {
					const player = get.player(),
						num = get.event().getParent().num;
					let att = get.attitude(player, target);
					if (num <= 1) {
						return -att * (target.countCards("h") + 0.1);
					}
					if (num == 2) {
						if (target.hasJudge("lebu")) {
							if (target.needsToDiscard() > 2) {
								return att;
							}
							return -1.4 * att;
						}
						if (att < 0 && target.countCards("h") <= 3) {
							return -1.4 * att;
						}
						return 0;
					}
					if (num == 3) {
						return att;
					}
					return 0;
				})
				.forResult();
			game.broadcastAll(ui.clear);
			if (result?.bool && result.targets?.length) {
				const skill = "xingbu_effect" + Math.max(1, num),
					target = result.targets[0];
				player.line(target, "green");
				game.log(player, "选择了", target);
				target.addTempSkill(skill, { player: "phaseEnd" });
				target.addMark(skill, 1, false);
				await game.delayx();
			}
		},
		subSkill: {
			effect1: {
				charlotte: true,
				onremove: true,
				intro: { content: "准备阶段开始时弃置#张手牌" },
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				filter(event, player) {
					return player.countCards("h") > 0;
				},
				async content(event, trigger, player) {
					await player.chooseToDiscard("h", true, player.countMark(event.name));
				},
			},
			effect2: {
				charlotte: true,
				onremove: true,
				intro: { content: "使用【杀】的次数上限-#，跳过弃牌阶段" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num - player.countMark("xingbu_effect2");
						}
					},
				},
				trigger: { player: "phaseDiscardBegin" },
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			effect3: {
				charlotte: true,
				onremove: true,
				intro: { content: "摸牌阶段多摸2*#张牌，使用【杀】的次数上限+#。" },
				trigger: { player: ["phaseDrawBegin2"] },
				forced: true,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					if (trigger.name == "phaseDraw") {
						trigger.num += player.countMark(event.name) * 2;
					}
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("xingbu_effect3");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	qiaozhou: "手杀谯周",
	qiaozhou_prefix: "手杀",
	zhiming: "知命",
	zhiming_info: "准备阶段开始时或弃牌阶段结束时，你摸一张牌，然后可以将一张牌置于牌堆顶。",
	xingbu: "星卜",
	xingbu_info: "结束阶段，你可以亮出牌堆顶的三张牌，然后你可以根据X值（X为这三张牌中红色牌的数量），令一名其他角色获得对应的效果直到其下回合结束：①三张：其摸牌阶段多摸两张牌，使用【杀】的次数上限+1。②两张：其使用【杀】的次数上限-1，跳过弃牌阶段。③小于两张：其于准备阶段开始时弃置一张手牌。",
	"#zhiming1": "天定人命，仅可一窥。",
	"#zhiming2": "知命而行，尽诸人事。",
	"#xingbu1": "天现祥瑞，此乃大吉之兆。",
	"#xingbu2": "天象显异，北伐万不可期。",
	"#qiaozhou:die": "老夫死不足惜，但求蜀地百姓无虞！",
};

export const characterTitle = {
	qiaozhou: "观星知命",
};

export const characterIntro = {
	qiaozhou: "谯周（201年－270年），字允南，巴西郡西充国县（今四川西充县槐树镇）人。三国时期蜀汉大臣、学者、儒学家、史学家。幼年丧父，少读典籍，精研六经，颇晓天文，成为蜀地大儒之一，门下有陈寿、罗宪等学生。诸葛亮担任益州牧时，授劝学从事。诸葛亮死后，不顾朝令，前往奔丧。后主刘禅册立太子时，授太子仆，迁太子家令、光禄大夫。反对姜维北伐，著《仇国论》，力陈北伐之失。炎兴元年（263年），邓艾攻打成都时期，力劝刘禅投降，“有全国之功”，投降魏国后，受封阳城亭侯，迁骑都尉。泰始六年（270年），授散骑常侍，同年去世，时年七十岁。",
};

export const rank = "bp";

export const rarity = "rare";
