import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_lvbu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mblvezhen", "mbhengwei"],
	},
};

export const skill = {
	//缘吕布
	mblvezhen: {
		audio: 2,
		frequent: true,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(target => target != player);
		},
		logTarget: (event, player) => game.filterPlayer(target => target != player),
		check: () => true,
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const num = target.countMark("mblvezhen_show") + 1;
				const hs = target.getCards("h");
				let result;
				if (!hs.length) {
					result = { bool: false };
				} else if (hs.length <= num) {
					result = await target
						.chooseBool({
							prompt: `掠阵：是否展示所有手牌，或者取消令${get.translation(player)}视为对你使用一张无距离次数限制的【杀】`,
							choice: Math.random() > 0.5,
						})
						.forResult();
					result.cards = hs;
				} else {
					result = await target
						.chooseCard({
							prompt: `掠阵：是否展示${num}张手牌，或者取消令${get.translation(player)}视为对你使用一张无距离次数限制的【杀】`,
							selectCard: num,
							position: "h",
							ai(card) {
								const { sourcex, player, cardx, num } = get.event();
								if (!sourcex.canUse(cardx, player, false, false) || !sourcex.hasSkill("mbhengwei") || get.effect(player, cardx, sourcex, player) > 0) {
									return 0;
								}
								const att = get.attitude(player, sourcex);
								if (att > 0 || player.countCards("h", card => get.color(card) != "red") >= num) {
									return get.color(card) == "red" ? Math.random() : Math.random() + 1;
								}
								return Math.random() - 0.5;
							},
						})
						.set("sourcex", player)
						.set("num", num)
						.set("cardx", get.autoViewAs({ name: "sha", isCard: true }))
						.forResult();
				}
				if (result?.bool) {
					target.addMark("mblvezhen_show", 1, false);
					return target.showCards(result.cards);
				} else {
					const card = get.autoViewAs({ name: "sha", isCard: true });
					if (player.canUse(card, target, false, false)) {
						return player.useCard({ card: card, targets: [target], addCount: false });
					}
				}
			});
		},
	},
	mbhengwei: {
		audio: 2,
		forced: true,
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			return event.player != player;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (!target.countGainableCards(player, "h")) {
				trigger.num++;
			} else {
				const result = await target
					.chooseCard(`横威：是否${get.translation(player)}交给一张手牌， 否则此次伤害+1`, "h")
					.set("ai", card => {
						const trigger = get.event().getTrigger();
						const { player } = get.event();
						if (trigger.num + 1 >= player.getHp()) {
							return 7.5 - get.value(card);
						}
						return 6 - get.value(card);
					})
					.forResult();
				if (result?.bool) {
					const { cards } = result;
					await target.showCards(cards);
					await target.give(cards, player);
				} else {
					trigger.num++;
				}
			}
		},
		group: ["mbhengwei_show"],
		subSkill: {
			show: {
				audio: "mbhengwei",
				forced: true,
				trigger: {
					global: ["showCardsAfter"],
				},
				filter(event, player, name, target) {
					return _status.currentPhase == player && target?.isIn();
				},
				getIndex(event, player) {
					if (_status.currentPhase != player) {
						return [];
					}
					return game.filterPlayer(target => target != player && event.getShown(target)?.cards2?.length);
				},
				logTarget(event, player, name, target) {
					return target;
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const cards = trigger.getShown(target).cards2;
					target.addTempSkill("mbhengwei_debuff");
					target.markAuto("mbhengwei_debuff", cards.map(i => get.color(i)).unique());
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "不能使用$的手牌",
				},
				mod: {
					cardEnabled(card, player, result) {
						if (!card.cards?.length) {
							return;
						}
						const hs = player.getCards("h");
						const colors = player.getStorage("mbhengwei_debuff");
						if (card.cards?.some(i => hs.includes(i) && colors.includes(get.color(i)))) {
							return false;
						}
					},
					cardSavable(card, player, target, result) {
						return get.info("mbhengwei_debuff").mod?.cardEnabled?.call(this, card, player, result);
					},
				},
			},
		},
	},
};

export const translate = {
	o_lvbu: "缘吕布",
	o_lvbu_prefix: "缘",
	mblvezhen: "掠阵",
	mblvezhen_info: "出牌阶段开始时，你可以令所有其他角色依次选择一项：1.展示X张手牌（X为其选择此选项的次数+1）；2.令你视为对其使用一张无距离和次数限制的【杀】。",
	mbhengwei: "横威",
	mbhengwei_info: "锁定技，当你对一名其他角色造成伤害时，除非其展示一张手牌并交给你，否则你令此伤害+1。你的回合内，其他角色展示牌后，其不能使用与展示牌相同颜色的手牌直到本回合结束。",
	"#mblvezhen1": "哼！曹操万军，吾视之如草芥！",
	"#mblvezhen2": "吾当亲率兵马，掠阵斩此逆贼！",
	"#mbhengwei1": "曹操小儿尔等何虑？待其下寨吾自擒之！",
	"#mbhengwei2": "十八路诸侯尚惧我三分，况尔等小卒？",
	"#o_lvbu:die": "刘备小儿，安敢害我！",
};

export const characterTitle = {
	o_lvbu: "人中赤兔",
};

export const rank = "b";

export const rarity = "rare";
