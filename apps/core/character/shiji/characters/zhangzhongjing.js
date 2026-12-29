import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangzhongjing: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jishi", "xinliaoyi", "binglun"],
	},
};

export const skill = {
	//张机
	jishi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			return event.cards.filterInD().length > 0 && !player.getHistory("sourceDamage", evt => evt.card === event.card).length;
		},
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			game.log(player, "将", cards, "置于了仁库");
			await game.cardsGotoSpecial(cards, "toRenku");
		},
		init(player) {
			player.storage.renku = true;
		},
		group: "jishi_draw",
		subSkill: {
			draw: {
				audio: "jishi",
				trigger: {
					global: ["gainAfter", "cardsDiscardAfter"],
				},
				forced: true,
				filter(event, player) {
					return event.fromRenku === true && !event.outRange;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
		ai: {
			combo: "binglun",
		},
	},
	xinliaoyi: {
		audio: "liaoyi",
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			if (_status.renku.length) {
				return true;
			}
			return event.player.countCards("h") > event.player.getHp();
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const num = Math.max(0, target.countCards("h") - target.getHp());
			const choiceList = ["令其从仁库中获得一张牌", `令其将${get.cnNumber(num)}张手牌置入仁库`];
			const choices = [];
			if (_status.renku.length) {
				choices.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (target.countCards("h") > target.getHp()) {
				choices.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!choices.length) {
				return;
			}
			const result = await player
				.chooseControl(choices, "cancel2")
				.set("prompt", get.prompt("xinliaoyi", target))
				.set("choiceList", choiceList)
				.set("ai", () => {
					const { player, target, controls } = get.event();
					const att = get.attitude(player, target);
					if (att > 0) {
						if (controls.includes("选项一")) {
							return "选项一";
						}
						return "cancel2";
					}
					if (controls.includes("选项二")) {
						return "选项二";
					}
					return "cancel2";
				})
				.set("target", target)
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const control = event.cost_data;
			if (control === "选项一") {
				if (!_status.renku.length) {
					return;
				}
				const result = await target
					.chooseButton(true, ["选择获得一张牌", _status.renku])
					.set("ai", button => get.value(button.link, get.player()))
					.set("direct", true)
					.forResult();
				if (result?.bool) {
					await target.gain(result.links, "gain2", "fromRenku");
				}
			} else {
				const hs = target.getCards("h");
				const num = Math.max(0, target.countCards("h") - target.getHp());
				if (!hs.length) {
					return;
				}
				const result = hs.length <= num ? { bool: true, cards: hs } : await target.chooseCard("h", true, `将${get.cnNumber(num)}张手牌置于仁库中`, num).forResult();
				if (result?.bool) {
					target.$throw(result.cards, 1000);
					game.log(target, "将", result.cards, "置入了仁库");
					await target.lose(result.cards, ui.special, "toRenku");
					await game.delayx();
				}
			}
		},
		init(player) {
			player.storage.renku = true;
		},
		ai: { threaten: 3.4 },
	},
	liaoyi: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			const num = event.player.getHp() - event.player.countCards("h");
			if (num < 0) {
				return true;
			}
			return num > 0 && _status.renku.length >= Math.min(4, num);
		},
		logTarget: "player",
		prompt2(event, player) {
			const target = event.player;
			const num = target.getHp() - target.countCards("h");
			if (num < 0) {
				return `令${get.translation(target)}将${get.cnNumber(Math.min(4, -num))}张牌置入仁库`;
			}
			return `令${get.translation(target)}从仁库中获得${get.cnNumber(Math.min(4, num))}张牌`;
		},
		check(event, player) {
			const target = event.player;
			const num = target.getHp() - target.countCards("h");
			const att = get.attitude(player, target);
			if (num < 0) {
				if (target.countCards("e", card => get.value(card, target) <= 0) >= -num / 2) {
					return att > 0;
				}
				return att <= 0;
			}
			return att > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let num = target.getHp() - target.countCards("h");
			if (num < 0) {
				num = Math.min(4, -num);
				const hs = target.getCards("he");
				if (!hs.length) {
					return;
				}
				const result = hs.length <= num ? { bool: true, cards: hs } : await target.chooseCard("he", true, `将${get.cnNumber(num)}张牌置于仁库中`, num).forResult();
				if (result?.bool) {
					target.$throw(result.cards, 1000);
					game.log(target, "将", result.cards, "置入了仁库");
					await target.lose(result.cards, ui.special, "toRenku");
					await game.delayx();
				}
			} else {
				num = Math.min(4, num);
				if (!_status.renku.length) {
					return;
				}
				const result = await target
					.chooseButton([`选择获得${get.cnNumber(num)}张牌`, _status.renku], num, true)
					.set("ai", button => get.value(button.link, get.player()))
					.set("direct", true)
					.forResult();
				if (result?.bool) {
					await target.gain(result.links, "gain2", "fromRenku");
				}
			}
		},
	},
	binglun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return _status.renku.length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("病论", _status.renku);
			},
			backup(links, player) {
				const obj = lib.skill.binglun_backup;
				obj.card = links[0];
				return obj;
			},
			prompt: () => "请选择【病论】的目标",
		},
		subSkill: {
			backup: {
				audio: "binglun",
				filterCard: () => false,
				selectCard: -1,
				filterTarget: true,
				delay: false,
				async content(event, trigger, player) {
					const card = lib.skill.binglun_backup.card;
					const { target } = event;
					game.log(card, "从仁库进入了弃牌堆");
					player.$throw(card, 1000);
					await game.delayx();
					const discard = game.cardsDiscard(card);
					discard.fromRenku = true;
					await discard;
					const control = await target
						.chooseControl()
						.set("choiceList", ["摸一张牌", "于自己的下回合结束后回复1点体力"])
						.set("ai", () => (_status.event.player.isHealthy() ? 0 : 1))
						.forResult();
					if (control.index === 0) {
						await target.draw();
					} else {
						target.addSkill("binglun_recover");
						target.addMark("binglun_recover", 1, false);
					}
				},
				ai: {
					result: {
						target(player, target) {
							if (target.isDamaged()) {
								return 1.5;
							}
							return 1;
						},
					},
				},
			},
			recover: {
				trigger: { player: "phaseEnd" },
				forced: true,
				popup: false,
				onremove: true,
				charlotte: true,
				async content(event, trigger, player) {
					if (player.isDamaged()) {
						player.logSkill("binglun_recover");
						player.recover({ num: player.countMark("binglun_recover") });
					}
					player.removeSkill("binglun_recover");
				},
				intro: {
					content: "下回合结束时回复#点体力",
				},
				ai: { threaten: 1.7 },
			},
		},
		ai: {
			combo: "jishi",
			order: 2,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	zhangzhongjing: "张机",
	jishi: "济世",
	jishi_info: "锁定技。①当你使用的牌结算完成后，若你未因此牌造成过伤害，则你将此牌对应的所有实体牌置于仁库中。②当有牌不因溢出而离开仁库时，你摸一张牌。",
	liaoyi: "疗疫",
	liaoyi_info: "其他角色的回合开始时，若其：①手牌数小于体力值且仁库内牌数大于等于X，则你可令其从仁库中获得X张牌；②手牌数大于体力值，则你可以令其将X张牌置于仁库中（X为其手牌数与体力值之差且至多为4）。",
	xinliaoyi: "疗疫",
	xinliaoyi_info: "其他角色的回合开始时，你可选择一项：①令其从仁库中获得一张牌。②若其手牌数大于体力值，则令其将X张手牌置入仁库（X为其手牌数与体力值之差）。",
	binglun: "病论",
	binglun_info: "出牌阶段限一次，你可以将仁库中的一张牌置于弃牌堆并选择一名角色。该角色选择一项：①摸一张牌。②于其下回合结束时回复1点体力。",
	"#jishi1": "勤求古训，常怀济人之志。",
	"#jishi2": "博采众方，不随趋势之徒。",
	"#liaoyi1": "麻黄之汤，或可疗伤寒之疫。",
	"#liaoyi2": "望闻问切，因病施治。",
	"#binglun1": "受病有深浅，使药有重轻。",
	"#binglun2": "三分需外治，七分靠内养。",
	"#zhangzhongjing:die": "得人不传，恐成坠绪……",
};

export const characterTitle = {
	zhangzhongjing: "医理圣哲",
};

export const characterIntro = {
	zhangzhongjing: "张仲景（约公元150～154年—约公元215～219年），名机，字仲景，南阳涅阳县（今河南省邓州市穰东镇张寨村）人。东汉末年著名医学家，被后人尊称为“医圣”。张仲景广泛收集医方，写出了传世巨著《伤寒杂病论》。它确立的“辨证论治”原则，是中医临床的基本原则，是中医的灵魂所在。在方剂学方面，《伤寒杂病论》也做出了巨大贡献，创造了很多剂型，记载了大量有效的方剂。其所确立的六经辨证的治疗原则，受到历代医学家的推崇。这是中国第一部从理论到实践、确立辨证论治法则的医学专著，是中国医学史上影响最大的著作之一，是后学者研习中医必备的经典著作，广泛受到医学生和临床大夫的重视。",
};

export const rank = "bm";

export const rarity = "rare";
