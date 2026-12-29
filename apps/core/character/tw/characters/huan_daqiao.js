import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twguose", "twliuli"],
		names: "桥|null",
	},
};

export const skill = {
	// 幻大乔
	twguose: {
		audio: 2,
		trigger: { global: ["changeHpAfter", "gainMaxHpAfter", "loseMaxHpAfter"] },
		filter(event, player) {
			if ((!event.player || !event.player.isDisabledJudge()) && event.player?.hasJudge("lebu")) {
				return false;
			}
			if (!player.hasCards("he") && (!event.player || !event.player.hasCards("he"))) {
				return false;
			}
			return get.info("twguose").damageStatusChanged(event.player, event);
		},
		damageStatusChanged(player, evt) {
			if (!evt.changedMaxHp) {
				if (evt.changedHp > 0) {
					return !player.isDamaged();
				}
				if (evt.changedHp < 0) {
					return player.hp - evt.changedHp === player.maxHp;
				}
			}
			if (evt.changedMaxHp > 0) {
				return player.maxHp - evt.changedMaxHp === player.getHp();
			}
			if (evt.changedMaxHp < 0) {
				return !player.isDamaged() && evt.changedHp !== evt.changedMaxHp;
			}
			return false;
		},
		async skipDiscard(event, trigger, player) {
			if (event._result.bool === false) {
				player.skip("phaseDiscard");
			}
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			if (target?.hasJudge("lebu")) {
				return;
			}
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill, target),
					prompt2: `选择一名角色，将其一张牌当【乐不思蜀】置入${get.translation(target)}的判定区，然后摸两张牌`,
					filterTarget(card, player, target) {
						const targetx = get.event().targetx;
						if (![player, targetx].includes(target)) {
							return false;
						}
						return target.hasCards("he", cardx => targetx.canAddJudge(get.autoViewAs({ name: "lebu" }, [cardx])));
					},
					ai(target) {
						// 如果是队友就随机盖一方的牌（若残血盖自己的）
						// 如果是敌人且贴乐收益为正则选对方的牌
						const player = get.player();
						const targetx = get.event().targetx;
						const att = get.attitude(player, targetx);
						if (target === player && att >= 0) {
							return Math.random();
						}
						if (att <= 0) {
							return 20 + get.effect(targetx, { name: "lebu" }, player, player);
						} else if (targetx.hp <= 1) {
							return 0;
						}
						return Math.random();
					},
				})
				.set("targetx", target)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("he", card => trigger.player.canAddJudge(get.autoViewAs({ name: "lebu" }, [card])))) {
				return;
			}
			const result = await player
				.choosePlayerCard({
					prompt: `选择一张牌当作【乐不思蜀】置入${get.translation(trigger.player)}的判定区`,
					filterButton(button) {
						const targetx = get.event().targetx;
						return targetx.canAddJudge(get.autoViewAs({ name: "lebu" }, [button.link]));
					},
					target,
					targetx: trigger.player,
					position: "he",
					forced: true,
					ai(button) {
						const player = get.player();
						// 如果不是自己就随机选，否则若变化角色为队友就优先红
						if (get.event().target !== player) {
							return Math.random();
						} else {
							const bool = get.color(button.link) === "red" && get.event().att > 0 ? 2 : 0;
							return 6 + bool - get.value(button.link);
						}
					},
					att: get.attitude(player, trigger.player),
				})
				.forResult();
			if (result?.bool) {
				const card = result.cards[0];
				target.$give(card, trigger.player, false);
				await trigger.player.addJudge({ name: "lebu" }, [card]);
				await player.draw(2);
			}
		},
		group: "twguose_effect",
		global: "twguose_ai",
		subSkill: {
			effect: {
				audio: "twguose",
				trigger: { global: "judgeEnd" },
				filter(event, player) {
					return event.card?.name === "lebu" && !event.result?.bool;
				},
				prompt2(event, player) {
					return `帼色：是否将${get.translation(event.player)}的${get.translation(event.card)}的效果改为跳过弃牌阶段？`;
				},
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0];
					const card = trigger.card;
					target
						.when("lebuBegin")
						.filter(evt => evt.getParent() == trigger.getParent())
						.then(async (event, trigger, player) => {
							trigger.setContent(get.info("twguose").skipDiscard);
						});
					game.log(player, "将", get.translation(card), "改为跳过弃牌阶段");
				},
			},
			ai: {
				ai: {
					effect: {
						target(card, player, target, result2) {
							if (card.name != "lebu") {
								return;
							}
							if (game.hasPlayer(current => current.hasSkill("twguose") && get.attitude(current, target) > 1)) {
								if (result2 < 0) {
									return [-1, 0];
								}
							}
						},
					},
				},
			},
		},
	},
	twliuli: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			const card = event.card;
			const target = event.target;
			if (!get.is.damageCard(card)) {
				return false;
			}
			return target?.hasCards("ej", card => lib.filter.cardDiscardable(card, player, "twliuli") && get.color(card) === "red");
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			event.result = await player
				.discardPlayerCard({
					target,
					position: "ej",
					prompt: `流俪：是否弃置${get.translation(target)}场上的一张红色牌，令${get.translation(trigger.card)}对其无效？`,
					filterButton(button) {
						return get.color(button.link) === "red" && lib.filter.cardDiscardable(button.link, get.player(), "twliuli");
					},
					ai(button) {
						return 6 - get.value(button.link);
					},
				})
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			await target.discard(event.cards).set("discarder", player);
			trigger.getParent().excluded.add(target);
			game.log(trigger.card, "对", target, "无效");
			if (player.isDamaged() === target.isDamaged()) {
				await player.draw(2);
			}
		},
	},
};

export const translate = {
	huan_daqiao: "幻大乔",
	huan_daqiao_prefix: "幻",
	twguose: "帼色",
	twguose_info: `有角色${get.poptip({
		id: "twguose_tip",
		name: "受伤状态",
		type: "character",
		info: "即未受伤/受伤的状态，受伤状态变化后即体力值/上限变化后，若该状态发生变化。",
	})}变化后，若其判定区未废除且没有【乐不思蜀】，你可将你或其的一张牌当作【乐不思蜀】置入其判定区中，然后你摸两张牌。有【乐不思蜀】判定生效后，你可将此【乐不思蜀】的效果改为跳过弃牌阶段。`,
	twliuli: "流俪",
	twliuli_info: `有角色成为伤害牌的目标后，你可弃置其场上一张红色牌，令此牌对其无效，然后若其${get.poptip("twguose_tip")}与你相同，你摸两张牌。`,
	"#twguose1": "夫君今统一方，更应慎之再慎。",
	"#twguose2": "如今江南初定，何不与民生息？",
	"#twliuli1": "每忆数载情深，更忧生死别离。",
	"#twliuli2": "居安防微杜渐，危时方得无忧。",
	"#huan_daqiao:die": "不求肇建之功，只求此生不离……",
};

export const characterTitle = {
	huan_daqiao: "温矜姝华",
};

export const rank = "ap";

export const rarity = "epic";
