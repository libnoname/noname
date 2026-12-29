import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["pottuntian", "potzaoxian", "potjixi"],
	},
};

export const skill = {
	//势邓艾·重做
	pottuntian: {
		audio: 2,
		chargeSkill: 0,
		locked: false,
		forced: true,
		group: ["pottuntian_phaseUse"],
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "gainAfter", "addToExpansionAfter", "addJudgeAfter", "equipAfter", "phaseBegin"],
		},
		filter(event, player) {
			if (event.name == "phase") {
				return !player.countCharge(true);
			}
			if (!event.getl?.(player)?.cards2.some(card => !get.is.damageCard(card)) || !player.countCharge(true)) {
				return false;
			}
			const evt2 = event.relatedEvent || event.getParent();
			if (evt2.name === "useCard" && evt2.player === player && get.type(evt2.card, null, false) === "equip") {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			if (trigger.name == "phase") {
				await player.draw();
				game.log(player, "的蓄力值上限+1");
				player.addMark(event.name, 1, false);
				player.markSkill("charge");
			} else {
				player.addCharge(1);
			}
		},
		mod: {
			maxCharge(player, num) {
				return num + player.countMark("pottuntian");
			},
		},
		subSkill: {
			phaseUse: {
				audio: "pottuntian",
				enable: "phaseUse",
				filter(event, player) {
					return player.countCharge() > 0;
				},
				usable: 1,
				async precontent(event, trigger, player) {
					const skill = event.name.slice(4);
					const result = await player
						.chooseNumbers(`###${get.translation(skill)}###出牌阶段限一次，你可以消耗任意点蓄力值，令至多等量名角色从牌堆或弃牌堆中各获得一张红桃牌`, [{ prompt: "请选择要移去的蓄力值", min: 1, max: player.countCharge() }])
						.set("processAI", () => {
							const player = get.player();
							const num = Math.min(player.countCharge(), 7);
							return [num];
						})
						.forResult();
					if (result?.bool && result.numbers?.length) {
						event.result = {
							bool: true,
						};
						event.getParent().set(skill, result.numbers[0]);
					} else {
						event.getParent().goto(0);
					}
				},
				async content(event, trigger, player) {
					const { [event.name]: num } = event.getParent(2);
					if (!num) {
						return;
					}
					player.removeCharge(num);
					const result = await player
						.chooseTarget(`屯田：令至多${num}名角色各获得一张红桃牌`, [1, num], true)
						.set("ai", target => get.attitude(get.player(), target) > 0)
						.forResult();
					const { targets } = result;
					if (!targets?.length) {
						return;
					}
					player.line(targets);
					await game.doAsyncInOrder(targets, async target => {
						const card = get.cardPile(card => get.suit(card) == "heart");
						if (card) {
							return target.gain(card, "gain2");
						} else if (target != player) {
							//牢萌最爱的免费鸡蛋
							target.throwEmotion(player, "egg");
							target.chat("我的免费鸡蛋呢");
						}
					});
				},
				ai: {
					order: 8,
					result: {
						player: 1,
					},
				},
			},
		},
	},
	potzaoxian: {
		audio: 2,
		forced: true,
		trigger: { player: "removeMark" },
		filter(event, player) {
			return event.markName == "charge" && event.num >= 2;
		},
		async content(event, trigger, player) {
			const { num } = trigger;
			const list = ["wuzhong", "wuxie", "wugu"];
			const numList = [2, 5, 7],
				cards = [];
			for (let i = 0; i < numList.length; i++) {
				if (num >= numList[i]) {
					const card = get.discardPile(card => get.name(card) == list[i]);
					if (card) {
						cards.push(card);
					} else {
						player.chat(`没有${get.translation(list[i])}!`);
					}
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
	potjixi: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return get.info("potjixi").getTargets(player).length && _status.currentPhase?.countDiscardableCards(player, "he") > 0;
		},
		getTargets(player) {
			return player
				.getHistory("useCard")
				.flatMap(evt => evt.targets || [])
				.unique()
				.remove(player);
		},
		logTarget: () => _status.currentPhase,
		check(event, player) {
			return get
				.info("potjixi")
				.getTargets(player)
				.some(target => get.effect(target, { name: "shunshou" }, player, player) > 0);
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.discardPlayerCard({ target, position: "he", forced: true });
			const card = get.autoViewAs({ name: "shunshou", isCard: true });
			const targets = get
				.info(event.name)
				.getTargets(player)
				.filter(target => player.canUse(card, target, false));
			if (targets.length) {
				await player
					.chooseUseTarget({
						card,
						prompt: `急袭：视为对任意名其他角色使用一张无距离限制的【顺手牵羊】`,
						selectTarget: [1, targets.length],
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
					})
					.set("targets", targets);
			}
		},
	},
};

export const translate = {
	pot_dengai: "势邓艾",
	pot_dengai_prefix: "势",
	pottuntian: "屯田",
	pottuntian_info: "蓄力技（0/0），当你不因自己使用装备牌而失去非伤害牌后，你获得1点蓄力值；出牌阶段限一次，你可以消耗任意点蓄力值，令至多等量名角色从牌堆或弃牌堆中各获得一张红桃牌；一名角色的回合开始时，若你蓄力值已满，你摸一张牌且蓄力值上限+1。",
	potjixi: "急袭",
	potjixi_info: "一名角色的回合结束时，若场上存在本回合你使用过牌指定为目标的其他角色，你可弃置当前回合角色一张牌，然后视为使用一张指定其中任意名角色为目标的无视距离的【顺手牵羊】。",
	potzaoxian: "凿险",
	potzaoxian_info: "锁定技，当你一次性消耗的蓄力值数量：不小于2，你从弃牌堆中获得一张【无中生有】；不小于5，你从弃牌堆中获得一张【无懈可击】；不小于7，你从弃牌堆中获得一张【五谷丰登】。",
	"#pottuntian1": "屯田开渠，为军农要用。",
	"#pottuntian2": "农者，胜之本也。",
	"#potjixi1": "今掩其空虚，破之必矣。",
	"#potjixi2": "存亡之分，在此一举。",
	"#potzaoxian1": "乘胜进击，一鼓作气。",
	"#potzaoxian2": "为建破蜀之功，何惧丧身之险。",
	"#pot_dengai:die": "忠心天日可表，奈何为乱贼所蔽。",
};

export const characterTitle = {
	pot_dengai: "勇气陵云",
};

export const rank = "d";

export const rarity = "junk";
