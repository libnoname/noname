import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_liyàn: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhenhu", "twlvren"],
	},
};

export const skill = {
	//李彦
	twzhenhu: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (!event.isFirstTarget || !get.is.damageCard(event.card)) {
				return false;
			}
			return !player.hasSkillTag("noCompareSource") && game.hasPlayer(target => player.canCompare(target, true));
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt2("twzhenhu"),
					selectTarget: [1, 3],
					filterTarget: (_card, player, target) => player.canCompare(target, true),
					ai: target => {
						const player = _status.event.player;
						const targets = _status.event.getTrigger().targets;
						let num = 0;
						if (player.hasSkill("twlvren")) {
							num += 2 * (ui.selected.targets.length + 1);
						}
						if (player.hasSkill("twchuanshu_effect")) {
							num += 3;
						}
						const hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
						if (!hs.length) {
							return -1;
						}
						const ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
						if (Math.min(13, get.number(hs[0]) + num) <= get.number(ts[0])) {
							return -1;
						}
						return get.effect(target, { name: "guohe_copy2" }, player, player) / 2 + (targets.includes(target) ? get.damageEffect(target, player, player) : 0);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const targets = result.targets.sortBySeat();
			event.targets = targets;
			player.logSkill("twzhenhu", targets);
			await player.draw();
			const compareResult = await player
				.chooseToCompare(targets, card => get.number(card))
				.setContent("chooseToCompareMeanwhile")
				.forResult();
			if (compareResult.winner === player) {
				targets.remove(compareResult.winner);
				player.line(targets, trigger.card.nature);
				player.addTempSkill("twzhenhu_add");
				if (!trigger.card.storage) {
					trigger.card.storage = {};
				}
				trigger.card.storage.twzhenhu = targets;
				return;
			}
			await player.loseHp();
		},
		subSkill: {
			add: {
				charlotte: true,
				onremove: true,
				forced: true,
				popup: false,
				trigger: { global: "damageBegin1" },
				filter(event, player) {
					if (!event.card || !event.card.storage) {
						return false;
					}
					const targets = event.card.storage.twzhenhu;
					return targets && targets.includes(event.player);
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
	twlvren: {
		audio: 2,
		trigger: { source: "damageBegin3" },
		filter(event, player) {
			return event.player !== player && event.player.isIn() && !event.player.hasMark("twlvren");
		},
		logTarget: "player",
		forced: true,
		locked: false,
		group: ["twlvren_more", "twlvren_add"],
		async content(event, trigger, player) {
			trigger.player.addMark("twlvren", 1);
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (target && target.hasMark("twlvren")) {
						return 0.33;
					}
				},
			},
		},
		marktext: "刃",
		intro: { name2: "刃", content: "mark" },
		subSkill: {
			more: {
				audio: "twlvren",
				trigger: { player: "useCard2" },
				filter(event, player) {
					const card = event.card;
					const info = get.info(card);
					if (info.allowMultiple === false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						return (
							get.is.damageCard(event.card) &&
							event.targets &&
							game.hasPlayer(target => {
								return target.hasMark("twlvren") && !event.targets.includes(target) && lib.filter.targetEnabled2(card, player, target);
							})
						);
					}
					return false;
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: `为${get.translation(trigger.card)}额外指定一个有“刃”的角色为目标`,
							filterTarget: (card, player, target) => {
								return target.hasMark("twlvren") && !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
							},
							ai: target => get.effect(target, trigger.card, player),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					player.line(targets, trigger.card.nature);
					trigger.targets.addArray(targets);
					for (const target of targets) {
						target.removeMark("twlvren", target.countMark("twlvren"), false);
					}
				},
			},
			add: {
				audio: "twlvren",
				trigger: { player: "compare", target: "compare" },
				filter(event, player) {
					if (player !== event.target && event.iwhile) {
						return false;
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = 2 * trigger.lose_list.length;
					if (player === trigger.player) {
						trigger.num1 += num;
						if (trigger.num1 > 13) {
							trigger.num1 = 13;
						}
					} else {
						trigger.num2 += num;
						if (trigger.num2 > 13) {
							trigger.num2 = 13;
						}
					}
					game.log(player, "的拼点牌点数+", num);
				},
			},
		},
	},
};

export const translate = {
	xia_liyàn: "李彦",
	twzhenhu: "震虎",
	twzhenhu_info: `当你使用伤害牌指定第一个目标时，你可以摸一张牌并与至多三名其他角色${get.poptip("rule_gongtongpindian")}。若你赢，此牌对所有本次拼点没赢的角色造成的伤害+1；若你没赢，你失去1点体力。`,
	twlvren: "履刃",
	twlvren_info: "①当你对其他角色造成伤害时，你令其获得1枚“刃”标记。②当你使用伤害牌时，你可以额外指定一名有“刃”的角色并移去其所有“刃”。③你的拼点牌点数+2X（X为参与此次拼点的角色数）。",
	"#twzhenhu1": "戟出势如虎，百兽尽皆服！",
	"#twzhenhu2": "横戟冲阵，敌纵为猛虎凶豺，亦不敢前！",
	"#twlvren1": "坚甲利刃，破之如鲁缟！",
	"#twlvren2": "攻城破阵，如履平地！",
	"#xia_liyàn:die": "戾气入髓，不可再起杀心……",
};

export const characterTitle = {
	xia_liyàn: "暴虎冯河",
};

export const rank = "b";

export const rarity = "rare";
