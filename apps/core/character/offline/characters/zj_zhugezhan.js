import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhugezhan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zj_zhongwang", "zj_fuyin"],
		dieAudios: ["zhugezhan"],
	},
};

export const skill = {
	//诸葛瞻
	zj_zhongwang: {
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseEnd"],
		},
		locked: true,
		filter(event, player) {
			return event.name !== "phase" || event?.zhongwangMap?.has(player);
		},
		async cost(event, trigger, player) {
			if (trigger.name === "phase") {
				const targets = trigger.zhongwangMap?.get(player)?.filter(target => target?.isIn());
				let num = 0;
				if (player.isMinHandcard()) {
					num++;
				}
				if (player.hasHistory("sourceDamage")) {
					num++;
				}
				if (!player.hasHistory("lose", evt => evt.type === "discard")) {
					num++;
				}
				event.result = {
					bool: true,
					cost_data: num >= 2,
					targets: [...targets],
				};
				if (num < 2) {
					event.result.targets.add(player);
				}
				if (!event.result.targets?.length) {
					event.result.bool = false;
				}
				event.result.targets.sortBySeat();
			} else {
				event.result = {
					bool: true,
					targets: game.filterPlayer(current => current !== player).sortBySeat(),
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				let doing;
				if (event.cost_data) {
					player.popup("不负众望", "fire");
					doing = target => target.draw(2);
				} else {
					player.popup("有负重托", "wood");
					doing = target => target.loseHp();
				}
				await game.doAsyncInOrder(event.targets, doing);
				return;
			}
			const list = [];
			for (const target of event.targets) {
				const result = await target
					.chooseCard(`###众望：是否相信${get.translation(player)}？###将至少一张牌置于牌堆顶`, [1, Infinity])
					.set("allowChooseAll", true)
					.set("ai", card => {
						const { player, att } = get.event();
						if (att <= 0 || ui.selected.cards?.length) {
							return 0;
						}
						if (get.tag(card, "damage") && card.name !== "sha") {
							return 10 - get.value(card);
						}
						return player.getUseValue(card);
					})
					.set("att", get.attitude(target, player))
					.forResult();
				if (result.bool) {
					list.add(target);
					const cards = result.cards;
					target.$throw(cards, 1000);
					game.log(target, "将", cards, "置于了牌堆顶");
					await target.lose(cards, ui.cardPile, "insert", "visible");
				}
			}
			const map = trigger.getParent().zhongwangMap || new Map();
			map.set(player, list);
			trigger.getParent().zhongwangMap = map;
			await game.delayx(4);
			await player.draw(5);
		},
	},
	zj_fuyin: {
		trigger: {
			target: "useCardToTarget",
		},
		filter(event, player) {
			return event.card.name === "sha";
		},
		forced: true,
		async content(event, trigger, player) {
			const history = game.getGlobalHistory("useCard", evt => evt.card?.name === "sha" && evt.targets?.includes(player));
			if (history.indexOf(trigger.getParent()) === 0) {
				trigger.getParent().excluded.add(player);
			} else {
				player.addTempSkill("zj_fuyin_ranji");
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + game.countPlayer(current => current.group === "shu");
			},
		},
		subSkill: {
			ranji: {
				charlotte: true,
				mark: true,
				intro: { content: "不能回复体力" },
				trigger: { player: "recoverBefore" },
				forced: true,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "recover")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	zj_zhugezhan: "智将诸葛瞻",
	zj_zhugezhan_prefix: "智将",
	zj_zhongwang: "众望",
	zj_zhongwang_info: "锁定技，准备阶段，你令所有其他角色选择是否将至少一张牌置于牌堆顶，然后你摸五张牌；回合结束时，若你本回合满足以下至少两种条件，本回合以此法盖牌的角色各摸两张牌，否则你与这些角色各失去1点体力：造成过伤害、未弃置过牌、手牌数全场最少。",
	zj_fuyin: "负荫",
	zj_fuyin_info: "锁定技，你的手牌上限+X（X为蜀势力角色数）；你成为【杀】的目标时，若为你本回合首次成为【杀】的目标，取消之，否则你本回合不能回复体力。",
};

export const characterTitle = {
	zj_zhugezhan: "绵竹之殇",
};

export const rank = "am";

export const rarity = "epic";
