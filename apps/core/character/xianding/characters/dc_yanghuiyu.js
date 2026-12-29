import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_yanghuiyu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcguqing", "dczunhou"],
		groupBorder: "jin",
	},
};

export const skill = {
	//羊徽瑜
	dcguqing: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer() > 1;
		},
		filterTarget(card, player, target) {
			if (!ui.selected.targets?.length) {
				return target != player;
			}
			return target != ui.selected.targets[0];
		},
		selectTarget: 2,
		targetprompt: ["交给牌", "获得牌"],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const {
				targets: [give, gain],
			} = event;
			const result = give.hasCards("h")
				? await give
						.chooseToGive({
							target: gain,
							position: "h",
							selectCard: [1, 2],
							prompt: `固请：交给${get.translation(gain)}至多两张手牌，你每少给一张，你失去1点体力且${get.translation(player)}回复1点体力`,
							ai(card) {
								//AI写AI
								const { player: give, gain, source } = get.event();
								const attGain = get.attitude(give, gain);
								const attSource = get.attitude(give, source);
								const hand = give.getCards("h");
								const handCount = hand.length;
								const selectedCount = ui.selected?.cards?.length || 0;
								// 手牌给出去对 give 的收益：友方尽量给对其有用且自己不太需要的牌；敌方则是负收益。
								function cardScore(c) {
									const own = get.value(c, give);
									const other = get.value(c, gain);
									if (attGain > 0) return 10 + other - own;
									if (attGain < 0) return -other - own;
									return -own;
								}
								const hpCost = give.hp <= 2 ? 100 : 8;
								const healValue = source.isDamaged() ? Math.sign(attSource) * 8 : 0;
								const wuxieValue = handCount > 0 ? Math.min(handCount, 4) * 3 : 0;
								const sorted = hand.slice().sort((a, b) => cardScore(b) - cardScore(a));
								// 0 张：失去2体力 + 回复 source 2体力 + 所有手牌当无懈可击
								// 1 张：失去1体力 + 回复 source 1体力 + 给1张
								// 2 张：不失去体力、不回复，给2张
								function totalValue(giveCount) {
									let value = 0;
									for (let i = 0; i < giveCount; i++) value += cardScore(sorted[i]);
									const missing = 2 - giveCount;
									value += missing * (healValue - hpCost);
									if (giveCount === 0) value += wuxieValue;
									return value;
								}
								const maxGive = Math.min(2, handCount);
								let want = 0;
								let bestValue = totalValue(0);
								for (let n = 1; n <= maxGive; n++) {
									const currentValue = totalValue(n);
									if (currentValue > bestValue) {
										bestValue = currentValue;
										want = n;
									}
								}
								if (want === 0) return -1;
								if (selectedCount >= want) return -1;
								// 正数保证 AI 会选牌，排序由 cardScore 决定；超过 want 后再返回负数停止。
								return 100 + cardScore(card);
							},
							gain,
							source: player,
						})
						.forResult()
				: { bool: false, cards: [] };
			const cards = result?.cards ?? [];
			const num = 2 - cards.length;
			if (num > 0) {
				await give.loseHp(num);
				await player.recover(num);
			}
			if (num == 2 && give.hasCards("h")) {
				give.addTempSkill(event.name + "_wuxie", { player: "phaseEnd" });
				give.addGaintag(give.getCards("h"), event.name + "_wuxie");
			}
		},
		subSkill: {
			wuxie: {
				charlotte: true,
				onremove: (player, skill) => player.removeGaintag(skill),
				mod: {
					cardname(card) {
						if (get.itemtype(card) !== "card" || get.position(card) !== "h") {
							return;
						}
						if (card.hasGaintag("dcguqing_wuxie")) {
							return "wuxie";
						}
					},
					cardnature(card) {
						if (get.itemtype(card) !== "card" || get.position(card) !== "h") {
							return;
						}
						if (card.hasGaintag("dcguqing_wuxie")) {
							return false;
						}
					},
				},
			},
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (!ui.selected.targets?.length) {
						return -1;
					}
					return 1;
				},
			},
		},
	},
	dczunhou: {
		audio: 2,
		forced: true,
		trigger: {
			target: "useCardToTarget",
			player: ["phaseEnd", "damageBegin3"],
		},
		filter(event, player) {
			if (["phase", "damage"].includes(event.name)) return player.hasExpansions("dczunhou");
			const num = get.number(event.card);
			return typeof num == "number" && num > 0 && !player.getExpansions("dczunhou").some(card => get.number(card) == num);
		},
		async content(event, trigger, player) {
			if (["phase", "damage"].includes(trigger.name)) {
				const cards = player.getExpansions(event.name);
				if (!cards.length) return;
				const result = await player
					.chooseTarget({
						forced: true,
						prompt: `尊后：请将${get.translation(cards)}交给一名角色`,
						ai: target => get.attitude(get.player(), target),
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target, "green");
					await target.gain({ cards, animate: "gain2", give: player });
				}
			} else {
				const num = get.number(trigger.card);
				const card = get.cardPile2(card => get.number(card) == num);
				if (card) {
					await player.addToExpansion({ cards: [card], animate: "gain2", gaintag: [event.name] });
				} else {
					player.popup("杯具");
				}
			}
		},
		marktext: "尊",
		intro: {
			name: "尊（尊后）",
			markcount: "expansion",
			content: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
	},
};

export const translate = {
	dc_yanghuiyu: "新杀羊徽瑜",
	dc_yanghuiyu_prefix: "新杀",
	dcguqing: "固请",
	dcguqing_info: "出牌阶段限一次，你可令一名其他角色选择是否交给你选择的另一名角色至多两张手牌，其每少交出一张牌，其失去1点体力，你回复1点体力。若该角色未交出牌，该角色当前所有手牌视为【无懈可击】直到其回合结束。",
	dczunhou: "尊后",
	dczunhou_info: "锁定技，你成为牌的目标时，若你武将牌上没有此点数的“尊”牌，你从牌堆将一张此点数的牌置于你的武将牌上称为“尊”。你的回合结束或受到伤害时，你将武将牌上的所有“尊”交给一名角色。",
	"#dcguqing1": "阿姊乃元配，功在帷幄，愿陛下垂怜。",
	"#dcguqing2": "媛容有识，不可久无名谥，沉于幽壤。",
	"#dczunhou1": "身登长乐，母临天下，当以仁静镇安宗社。",
	"#dczunhou2": "位居慈极，亦荣亦忧，不敢怠也。",
	"#dc_yanghuiyu:die": "媛容名分已定，吾可安心去矣。",
};

export const characterTitle = {
	dc_yanghuiyu: "俪皇协运",
};

export const rank = "ap";

export const rarity = "legend";
