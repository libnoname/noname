import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_malong: {
		sex: "male",
		group: "jin",
		hp: 4,
		skills: ["jsrgfennan", "jsrgxunji"],
	},
};

export const skill = {
	//马隆
	jsrgfennan: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 2;
		},
		filter(event, player) {
			return game.hasPlayer(target => {
				return event.jsrgfennan?.includes(target) || target.countCards("h");
			});
		},
		onChooseToUse(event) {
			if (!game.online && !event.jsrgfennan) {
				let list = game.filterPlayer(target => {
					return event.player.canMoveCard(null, null, target, card => {
						return !game.getGlobalHistory("everything", evt => {
							if (evt.name !== "equip" && evt.name !== "addJudge") {
								return false;
							}
							if (evt.card !== card) {
								return false;
							}
							const name = evt.getParent().name;
							return name === "moveCard" || get.skillInfoTranslation(name, event.player).includes("移动");
						}).length;
					});
				});
				event.set("jsrgfennan", list);
			}
		},
		filterTarget(card, player, target) {
			const event = _status.event;
			return event.jsrgfennan?.includes(target) || target.countCards("h");
		},
		async content(event, trigger, player) {
			const target = event.target,
				evt = event.getParent(2);
			const num = 3;
			let result,
				str = get.translation(player);
			if (!evt.jsrgfennan?.includes(target)) {
				result = { index: 1 };
			} else if (!target.countCards("h")) {
				result = { index: 0 };
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", ["令" + str + "翻面，然后其移动你场上的一张本回合未被移动过的牌", "令" + str + "观看你的手牌并重铸其中至多" + get.cnNumber(num) + "张牌"])
					.set("ai", () => {
						const player = get.player(),
							source = get.event().getParent().player;
						if (get.attitude(player, source) > 0) {
							return source.isTurnedOver() ? 0 : 1;
						}
						return Math.random() > player.countVCards("e") / player.countEnabledSlot() ? 0 : 1;
					})
					.forResult();
			}
			if (result.index == 0) {
				await player.turnOver();
				await player.moveCard(
					target,
					card => {
						return !game.getGlobalHistory("everything", evt => {
							if (evt.name !== "equip" && evt.name !== "addJudge") {
								return false;
							}
							if (evt.card !== card) {
								return false;
							}
							const name = evt.getParent().name;
							return name === "moveCard" || get.skillInfoTranslation(name, player).includes("移动");
						}).length;
					},
					true
				);
			} else {
				const result = await player
					.choosePlayerCard(target, "h", "visible", [1, num], "是否重铸其至多" + get.cnNumber(num) + "张牌？")
					.set("filterButton", button => {
						const player = get.event().getParent().target;
						return lib.filter.cardRecastable(button.link, player);
					})
					.set("ai", button => {
						const player = get.player(),
							target = get.event().getParent().target;
						return get.sgn(get.sgn(get.attitude(player, target)) - 0.5) * lib.skill.zhiheng.check(button.link);
					})
					.forResult();
				if (result?.bool && result.cards?.length) {
					await target.recast(result.cards);
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					return Math.random() * 2 - 1; //插眼，PZ157
				},
			},
		},
	},
	jsrgxunji: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const targets = player
				.getHistory("useCard", evt => evt.targets?.some(i => i !== player))
				.slice()
				.map(evt => evt.targets.filter(i => i !== player))
				.flat()
				.unique();
			if (
				!player.hasHistory("sourceDamage", evtx => {
					const evt = evtx.getParent("useCard");
					if (!evt || evt.name !== "useCard" || !get.tag(evt.card, "damage")) {
						return false;
					}
					return evt.cards?.someInD("d");
				})
			) {
				return false;
			}
			return targets.length && targets.every(target => player.hasHistory("sourceDamage", evt => evt.player === target));
		},
		prompt2(event, player) {
			const cards = player
				.getHistory("sourceDamage", evtx => {
					const evt = evtx.getParent("useCard");
					if (!evt || evt.name !== "useCard" || !get.tag(evt.card, "damage")) {
						return false;
					}
					return evt.cards?.someInD("d");
				})
				.reduce((sum, evtx) => {
					return sum.addArray(evtx.getParent("useCard").cards.filterInD("d"));
				}, []);
			return "将" + get.translation(cards) + "分配给任意名角色各一张";
		},
		async content(event, trigger, player) {
			let cards = player
					.getHistory("sourceDamage", evtx => {
						const evt = evtx.getParent("useCard");
						if (!evt || evt.name !== "useCard" || !get.tag(evt.card, "damage")) {
							return false;
						}
						return evt.cards?.someInD("d");
					})
					.reduce((sum, evtx) => {
						return sum.addArray(evtx.getParent("useCard").cards.filterInD("d"));
					}, []),
				map = {};
			player.$gain2(cards, false);
			await game.delayx();
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			while (cards.length && game.hasPlayer(target => !map[target.playerid])) {
				let resultx;
				if (cards.length === 1) {
					resultx = { bool: true, links: cards };
				} else {
					resultx = await player
						.chooseCardButton("勋济：请选择要分配的牌", cards, Object.keys(map).length === 0)
						.set("ai", button => {
							const player = get.player(),
								map = get.event().map;
							let targets = game.filterPlayer(target => !map[target.playerid]);
							return targets.some(target => get.value(button.link, "raw") * get.value(button.link, target) * get.attitude(player, target) > 0) ? 1 : 0;
						})
						.set("map", map)
						.forResult();
				}
				const card = resultx?.links?.[0] || cards[0];
				cards.remove(card);
				const result = await player
					.chooseTarget(
						"选择获得" + get.translation(card) + "的角色",
						(card, player, target) => {
							return !get.event().map[target.playerid];
						},
						true
					)
					.set("map", map)
					.set("ai", target => {
						const player = get.player();
						return get.attitude(player, target) * get.event().value;
					})
					.set("value", get.value(card, player, "raw"))
					.set("ainmate", false)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					map[target.playerid] = [target, card];
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (Object.keys(map).length) {
				await game
					.loseAsync({
						gain_list: Object.values(map),
						giver: player,
						animate: "gain2",
					})
					.setContent("gaincardMultiple");
			}
		},
	},
};

export const translate = {
	jsrg_malong: "兴马隆",
	jsrg_malong_prefix: "兴",
	jsrgfennan: "奋难",
	jsrgfennan_info: "出牌阶段限两次，你可以令一名角色选择一项：①令你将武将牌翻面，然后你移动其场上一张本回合未被移动过的牌；②令你观看其手牌并可以重铸其中至多三张牌。",
	jsrgxunji: "勋济",
	jsrgxunji_info: "结束阶段，若你本回合对本回合使用牌指定过的其他角色均造成过伤害，则你可以将本回合造成过伤害的牌对应的位于弃牌堆的实体牌分配给任意角色各一张。",
	"#jsrgfennan1": "幸得陛下厚任，吾当亡命战场，以报所受。",
	"#jsrgfennan2": "敌虽万众之数，以吾之谋，易为平之。",
	"#jsrgxunji1": "天统之境，岂容丑虏犯边。",
	"#jsrgxunji2": "凉州有危，臣者当济。",
	"#jsrg_malong:die": "惟愿长守边境，不使百姓为虏所扰。",
};

export const characterTitle = {
	jsrg_malong: "困局诡阵",
};

export const rank = "bp";

export const rarity = "epic";
