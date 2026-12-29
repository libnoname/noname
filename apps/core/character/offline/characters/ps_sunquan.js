import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["pszhanlun", "psjueyi"],
	},
};

export const skill = {
	//风云际会孙权
	pszhanlun: {
		trigger: { player: "yingbian" },
		filter(event, player) {
			return event.card.name == "sha" && lib.yingbian.condition.complex.has("zhuzhan");
		},
		forced: true,
		async content(event, trigger, player) {
			const next = lib.yingbian.condition.complex.get("zhuzhan")(trigger);
			await next;
			const { zhuzhanresult2, result } = next;
			if (result?.bool) {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
					game.log(trigger.card, "不计入次数限制");
				}
				player.addTempSkill(event.name + "_effect");
				player.markAuto(event.name + "_effect", [[trigger.card, zhuzhanresult2.cards[0]]]);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return player.getStorage("pszhanlun_effect").some(([card, cards]) => card == event.card && ["red", "black"].includes(get.color(cards)));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const card = player.getStorage(event.name).filter(list => list[0] == trigger.card)[0][1];
					if (get.color(card) == "black") {
						player.addTempSkill("pszhanlun_damage");
						player.addMark("pszhanlun_damage", 1, false);
						game.log(player, "本回合下一张【杀】造成的伤害", "#g+1");
					} else {
						const targets = game.filterPlayer(current => current.hasHistory("lose", evt => evt.getParent(2).name == "yingbianZhuzhan"));
						player.tempBanSkill("pszhanlun");
						await game.asyncDraw([player].addArray(targets).sortBySeat(), 2);
					}
				},
			},
			damage: {
				charlotte: true,
				onremove: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.card?.name === "sha";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
				intro: { content: "本回合下一张【杀】造成的伤害+#" },
			},
		},
	},
	psjueyi: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCard(lib.filter.cardRecastable, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard("he", get.prompt2(event.skill), [1, 2], lib.filter.cardRecastable)
				.set("ai", card => {
					const { player, list } = get.event();
					if (!list.length) {
						return 6 - get.value(card);
					}
					const max = list.filter(i => i[1] == list[0][1]).map(i => i[0]);
					let val = 6;
					if (!ui.selected.cards.length) {
						if (get.suit(card) == max && player.needsToDiscard()) {
							val += 4;
						}
						if (
							player.hasSkill("pszhanlun") &&
							player.hasValueTarget({ name: "sha" }) &&
							get.name(card) != "sha" &&
							game.hasPlayer(current => {
								return current != player && get.attitude(player, current) > 0 && current.hasCard(cardx => get.suit(cardx) !== get.suit(card) && get.type(cardx) == "basic", "h");
							})
						) {
							val += 6;
						}
						return val - get.value(card);
					}
					if (get.suit(card) !== get.suit(ui.selected.cards[0])) {
						val += 2;
					}
					return val - get.value(card);
				})
				.set(
					"list",
					(() => {
						const cards = player.getCards("h"),
							map = {};
						if (!cards.length) {
							return [];
						}
						for (const card of cards) {
							const type = get.suit(card);
							if (typeof map[type] != "number") {
								map[type] = 0;
							}
							map[type]++;
						}
						const list = [];
						for (let i in map) {
							if (map[i] > 0) {
								list.push([i, map[i]]);
							}
						}
						list.sort((a, b) => b[1] - a[1]);
						return list;
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			const suits = cards.map(card => get.suit(card)).toUniqued();
			for (const target of game.filterPlayer()) {
				target.addTempSkill(event.name + "_effect");
				target.markAuto(event.name + "_effect", suits);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					cardDiscardable(card, player) {
						if (player.getStorage("psjueyi_effect").includes(get.suit(card))) {
							return false;
						}
					},
				},
				intro: { content: "本回合内不能弃置$的牌直到有角色进入濒死状态" },
				trigger: { global: "dying" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
			},
		},
	},
};

export const translate = {
	ps_sunquan: "风云孙权",
	ps_sunquan_prefix: "风云",
	pszhanlun: "战论",
	pszhanlun_info: "你使用的【杀】可以通过助战获得以下效果：1.此【杀】不计入次数限制；2.此【杀】结算结束后，你根据此次助战牌的颜色获得对应效果：黑色：你本回合使用的下一张【杀】伤害+1；红色，你与本回合进行过助战的角色各摸两张牌，此技能本回合失效。",
	psjueyi: "决意",
	psjueyi_info: "出牌阶段开始时，你可以重铸至多两张牌，然后所有角色本回合不能弃置与重铸牌花色相同的牌，直到有角色进入濒死状态。",
};

export const characterTitle = {
	ps_sunquan: "年少万兜鍪",
};

export const rank = "b";

export const rarity = "epic";
