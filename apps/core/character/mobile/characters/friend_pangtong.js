import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	friend_pangtong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["friendmanjuan", "friendyangming", "friendpangtonggongli"],
	},
};

export const skill = {
	//牢又寄 —— 庞统
	friendmanjuan: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player.countMark("friendmanjuan_used") >= 5) {
				return false;
			}
			const cards = event.getg?.(player) || [];
			if (cards.length < 2 || !cards.some(i => get.owner(i) === player && ["h", "e"].includes(get.position(i)))) {
				return false;
			}
			return event.getParent().name != "friendmanjuan";
		},
		async cost(event, trigger, player) {
			const cards = trigger.getg(player).filter(i => get.owner(i) === player && ["h", "e"].includes(get.position(i)));
			const { moved } = await player
				.chooseToMove(get.prompt2(event.skill), "allowChooseAll")
				.set("list", [
					["牌堆顶", []],
					[["获得的牌"], cards],
				])
				.set("processAI", list => {
					let listx = list.map(i => i[1]);
					let cards = listx[1].filter(card => {
						if (!get.discardPile(c => get.type2(c) !== get.type2(card))) {
							return false;
						}
						return get.info("zhiheng").check(card) > 0;
					});
					cards = cards.sort((a, b) => get.info("zhiheng").check(b) - get.info("zhiheng").check(a)).slice(0, 5);
					return [cards, listx[0].removeArray(cards)];
				})
				.forResult();
			event.result = {
				bool: Boolean(moved?.[0]?.length),
				cost_data: moved,
			};
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_used", "roundStart");
			player.addMark(event.name + "_used", 1, false);
			const cards = event.cost_data[0];
			await player.lose(cards, ui.cardPile, "insert");
			const list = [];
			for (const i of cards) {
				const card = get.cardPile(c => {
					if (list.includes(c)) {
						return false;
					}
					return get.type2(c) != get.type2(i);
				}, "discardPile");
				if (card) {
					list.add(card);
				}
				if (list.length >= 5) {
					break;
				}
			}
			if (list.length) {
				await player.gain(list, "gain2");
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "本轮已发动【漫卷】#次" },
			},
		},
	},
	friendyangming: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			/*if (!get.discarded().length) {
				return false;
			}*/
			return (
				player
					.getHistory("lose", evt => {
						return evt.getParent("phaseUse") === event;
					})
					.reduce((sum, evt) => sum + (evt.getl?.(player)?.hs?.length ?? 0), 0) >= 2
			);
		},
		frequent: true,
		async content(event, trigger, player) {
			let num = player.hasSkill("friendpangtonggongli") && get.info("friendgongli").isFriendOf(player, "friend_zhugeliang") ? 1 : 0;
			/*num += get
				.discarded()
				.map(c => get.suit(c))
				.unique().length;*/
			num += 4;
			const cards = get.cards(num, true);
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add(event.name);
			await next;
			/*const next = game.cardsGotoOrdering(get.cards(num));
			await next;
			let cards = next.cards;
			await player.showCards(cards, get.translation(player) + "发动了【" + get.translation(event.name) + "】");*/
			while (cards.some(card => player.hasUseTarget(card, true, false))) {
				const result2 = await player
					.chooseCardButton(cards, "养名：请选择要使用的牌")
					.set("filterButton", button => {
						const card = button.link;
						return get.player().hasUseTarget(card, true, false);
					})
					.set("ai", button => {
						return get.player().getUseValue(button.link, true, false);
					})
					.forResult();
				if (result2.bool) {
					const card = result2.links[0];
					player.$gain2(card, false);
					await game.delayx();
					const result3 = await player.chooseUseTarget(card, true, false).forResult();
					if (result3.bool) {
						cards.removeArray(cards.filter(cardx => get.suit(cardx) === get.suit(card)));
						continue;
					} else {
						break;
					}
				} else {
					break;
				}
			}
			if (player.hasSkill("friendpangtonggongli") && get.info("friendgongli").isFriendOf(player, "friend_xushu") && cards.length) {
				const result = await player
					.chooseCardButton(cards, "养名：是否获得其中一张牌？")
					.set("ai", button => get.value(button.link))
					.forResult();
				if (result.bool) {
					await player.gain(result.links, "gain2");
				}
			}
			await player.loseToDiscardpile(player.getExpansions(event.name));
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		//group: "friendyangming_check",
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
			},
			check: {
				charlotte: true,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (!player.isPhaseUsing() || player.countCards("h")) {
						return false;
					}
					const storage = player.getStorage("friendyangming_mark");
					return !storage.includes(event.getParent("phaseUse")) && event.getl(player)?.cards2?.length > 0;
				},
				silent: true,
				async content(event, trigger, player) {
					player.addTempSkill("friendyangming_mark");
					player.markAuto("friendyangming_mark", [trigger.getParent("phaseUse")]);
				},
			},
		},
	},
	friendpangtonggongli: {
		audio: 2,
		locked: true,
		ai: { combo: "friendyangming" },
	},
};

export const translate = {
	friend_pangtong: "友庞统",
	friend_pangtong_prefix: "友",
	friendmanjuan: "漫卷",
	friendmanjuan_info: "每轮限五次。当你不因本技能一次性获得至少两张牌后，你可以将这些牌中的任意张牌以任意顺序置于牌堆顶。若如此做，你每放置一张牌，便从弃牌堆中随机获得一张与此牌类别不同的牌（至多获得五张）。",
	friendyangming: "养名",
	friendyangming_info: "出牌阶段结束时，若你本阶段失去过至少两张手牌，则你可以将牌堆顶的四张牌置于你的武将牌上，然后使用其中任意张花色各不相同的牌（无次数限制），将剩余牌置入弃牌堆。",
	friendpangtonggongli: "共砺",
	friendpangtonggongli_info: `锁定技，若友诸葛亮在场且确认与你阵营一致，你发动${get.poptip("friendyangming")}亮出牌的张数+1；若友徐庶在场且确认与你阵营一致，你发动${get.poptip("friendyangming")}后，获得一张本次亮出牌中未使用过的花色的牌。`,
	"#friendmanjuan1": "十行俱下犹觉浅，一朝闭门书五车。",
	"#friendmanjuan2": "有此神目，何愁观之未遍。",
	"#friendyangming1": "但为国养士，为主选才耳。",
	"#friendyangming2": "贤人何其之多，但无识才之人也。",
	"#friendpangtonggongli1": "你我同有此志，更应砥砺共进。",
	"#friendpangtonggongli2": "三人同心，诸事可期。",
	"#friend_pangtong:die": "大事未竟，惜哉，惜哉。",
};

export const characterTitle = {
	friend_pangtong: "凤翥南地",
};

export const rank = "b";

export const rarity = "rare";
