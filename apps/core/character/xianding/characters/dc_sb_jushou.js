import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_jushou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsbzuojun", "dcsbmuwang"],
	},
};

export const skill = {
	//谋沮授
	dcsbzuojun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = (await target.draw(3).forResult()).cards;
			const { index } = await target
				.chooseControl()
				.set("choiceList", [`${get.translation(result)}不能被你使用且不计入你的手牌上限`, `失去1点体力，再摸一张牌并使用其中任意张牌，然后弃置其余牌`])
				.set("ai", () => {
					const player = get.player();
					const cards = get.event().cards;
					let eff = get.effect(player, { name: "losehp" }, player, player) + get.effect(player, { name: "draw" }, player, player);
					for (const card of cards) {
						eff += player.getUseValue(card);
					}
					return eff > 6 ? 1 : 0;
				})
				.set("cards", result)
				.forResult();
			if (index === 0) {
				target.addGaintag(result, "dcsbzuojun_tag");
				target.addSkill("dcsbzuojun_effect");
				target
					.when({ player: "phaseEnd" }, false)
					.filter(evt => evt !== event.getParent("phase"))
					.assign({
						firstDo: true,
					})
					.step(async (event, trigger, player) => {
						player.removeGaintag("dcsbzuojun_tag", result);
						if (!player.hasCard(card => card.hasGaintag("dcsbzuojun_tag"))) {
							player.removeSkill("dcsbzuojun_effect");
						}
					})
					.finish();
			} else {
				await target.loseHp();
				const result2 = (await target.draw().forResult()).cards;
				let cards = result.slice().concat(result2);
				while (cards.some(i => get.owner(i) === target && target.hasUseTarget(i))) {
					const result = await target
						.chooseToUse(function (card, player, event) {
							if (get.itemtype(card) !== "card" || !get.event().cards.includes(card)) {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						}, "佐军：是否使用其中的一张牌？")
						.set("cards", cards)
						.set("addCount", false)
						.forResult();
					if (result.bool) {
						cards.removeArray(result.cards);
						await game.delayx();
					} else {
						break;
					}
				}
				cards = cards.filter(i => get.owner(i) === target);
				if (cards.length) {
					await target.modedDiscard(cards);
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target: 1,
			},
		},
		subSkill: {
			tag: {},
			effect: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcsbzuojun_tag");
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcsbzuojun_tag")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dcsbzuojun_tag")) {
							return false;
						}
					},
					cardEnabled(card, player) {
						if (card.cards?.some(i => i.hasGaintag("dcsbzuojun_tag"))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (card.cards?.some(i => i.hasGaintag("dcsbzuojun_tag"))) {
							return false;
						}
					},
				},
			},
		},
	},
	dcsbmuwang: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		forced: true,
		filter(event, player) {
			if (player.getHistory("useSkill", evt => evt.skill === "dcsbmuwang").length) {
				return false;
			}
			const filter = card => ["basic", "trick"].includes(get.type(card));
			if (event.name !== "cardsDiscard") {
				return event.getd(player, "cards2").filter(filter).length > 0;
			} else {
				if (event.cards.filterInD("d").filter(filter).length <= 0) {
					return false;
				}
				const evt = event.getParent();
				if (evt.name !== "orderingDiscard") {
					return false;
				}
				const evtx = evt.relatedEvent || evt.getParent();
				if (evtx.player !== player) {
					return false;
				}
				return player.hasHistory("lose", evtxx => {
					return evtx === (evtxx.relatedEvent || evtxx.getParent());
				});
			}
		},
		async content(event, trigger, player) {
			let cards;
			if (trigger.name !== "cardsDiscard") {
				cards = trigger.getd(player, "cards2");
			} else {
				cards = trigger.cards.filterInD("d");
			}
			cards = cards.filter(card => ["basic", "trick"].includes(get.type(card)));
			if (cards.length) {
				const next = player.gain(cards.randomGet(), "gain2");
				next.gaintag.add("dcsbmuwang_tag");
				await next;
				player.addTempSkill("dcsbmuwang_lose");
			}
		},
		subSkill: {
			tag: {},
			lose: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dcsbmuwang_tag");
				},
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (!player.countCards("he")) {
						return false;
					}
					const evt = event.getl(player);
					if (!evt || !evt.cards2 || !evt.cards2.length) {
						return false;
					}
					if (event.name === "lose") {
						return evt.cards2.some(card => (evt.gaintag_map[card.cardid] || []).includes("dcsbmuwang_tag"));
					}
					return player.hasHistory("lose", evt => {
						if (event !== evt.getParent()) {
							return false;
						}
						return evt.cards2.some(card => (evt.gaintag_map[card.cardid] || []).includes("dcsbmuwang_tag"));
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (player.countCards("he")) {
						await player.chooseToDiscard("he", true);
					}
				},
			},
		},
	},
};

export const translate = {
	dc_sb_jushou: "新杀谋沮授",
	dc_sb_jushou_prefix: "新杀谋",
	dcsbzuojun: "佐军",
	dcsbzuojun_info: "出牌阶段限一次，你可以令一名角色摸三张牌并令其选择一项：1.直到其下个回合结束，其不能使用这些牌且这些牌不计入手牌上限；2.失去1点体力，摸一张牌并使用因此获得的任意张牌，然后弃置其余牌。",
	dcsbmuwang: "暮往",
	dcsbmuwang_info: "锁定技，当你每回合首次失去的基本牌或普通锦囊牌进入弃牌堆时，你获得其中一张。当你本回合再次失去这张牌后，你弃置一张牌。",
	"#dcsbzuojun1": "彼不得安，我取其逸，则大局可定。",
	"#dcsbzuojun2": "义者无敌，骄者先败，今非用兵之时。",
	"#dcsbmuwang1": "授熟读十万书，腹中唯无降字。",
	"#dcsbmuwang2": "长河没日，天岂无再明之时！",
	"#dc_sb_jushou:die": "身虽死，忠魂不灭。",
};

export const characterTitle = {
	dc_sb_jushou: "忠不逢时",
};

export const rank = "b";

export const rarity = "rare";
