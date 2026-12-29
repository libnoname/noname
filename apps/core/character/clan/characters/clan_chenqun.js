import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_chenqun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clangezhi", "clanmingdian", "clanshize"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//族陈群
	clangezhi: {
		audio: 2,
		usable: 1,
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			return (event.player == player || player.inRange(event.player)) && event.source && event.source != player && (player.countDiscardableCards(player, "he") > 0 || event.source.countDiscardableCards(player, "he") > 0);
		},
		check: (event, player) => get.effect(event.source, { name: "guohe_copy2" }, player, player) > 0,
		logTarget: "source",
		async assignCards(event, trigger, player) {
			let { cards, goon, filterCard, filterButton, filterTarget, forced, position, complexCard, prompt, ai1, ai2, selectCard, selectButton, chooseonly, gaintag } = event;
			if (!cards.length) {
				return;
			}
			if (cards.some(card => get.owner(card) != player || !"he".includes(get.position(card)))) {
				event.type = "button";
			} else {
				event.type = "card";
			}
			goon ??= () => true;
			filterCard ??= () => true;
			filterButton ??= () => true;
			filterTarget ??= () => true;
			forced ??= false;
			position ??= "h";
			complexCard ??= false;
			prompt ??= "请选择要分配的卡牌和目标";
			ai1 ??=
				event.type == "card"
					? card => {
							if (!ui.selected.cards.length) {
								return 1;
							}
							return 0;
						}
					: button => {
							if (!ui.selected.buttons.length) {
								return 1;
							}
							return 0;
						};
			ai2 ??= target => {
				const player = get.player(),
					card = get.event().name == "chooseCardTarget" ? ui.selected.cards[0] : ui.selected.buttons[0].link;
				const val = target.getUseValue(card);
				if (val > 0) {
					return val * get.attitude(player, target) * 2;
				}
				return get.value(card, target) * get.attitude(player, target);
			};
			selectCard ??= [1, Infinity];
			selectButton ??= [1, Infinity];
			const give_map = new Map();
			event.give_map = give_map;
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			const assigned = [];
			event.assigned = assigned;
			if (event.type == "card") {
				while (assigned.length < cards.length && goon(event)) {
					const result = await player
						.chooseCardTarget({
							prompt: prompt,
							forced: typeof forced == "boolean" ? forced : forced(event),
							filterCardx: filterCard,
							filterCard(card, ...args) {
								if (card.hasGaintag("assigned_tag")) {
									return false;
								}
								return get.event().filterCardx.call(this, card, ...args);
							},
							selectCard: selectCard,
							filterTarget: filterTarget,
							position: position,
							complexCard: complexCard,
							ai1: ai1,
							ai2: ai2,
						})
						.forResult();
					if (result?.bool && result.cards?.length && result.targets?.length) {
						const {
							cards,
							targets: [target],
						} = result;
						player.addGaintag(cards, "assigned_tag");
						assigned.addArray(cards);
						give_map.set(target, (give_map.get(target) || []).concat(cards));
					} else {
						break;
					}
				}
			} else {
				while (assigned.length < cards.length && goon(event)) {
					const result = await player
						.chooseButtonTarget({
							createDialog: [prompt, cards.filter(i => !assigned.includes(i))],
							forced: typeof forced == "boolean" ? forced : forced(event),
							filterButton: filterButton,
							filterTarget: filterTarget,
							selectButton: selectButton,
							ai1: ai1,
							ai2: ai2,
						})
						.forResult();
					if (result?.bool && result.links?.length && result.targets?.length) {
						const {
							links,
							targets: [target],
						} = result;
						assigned.addArray(links);
						give_map.set(target, (give_map.get(target) || []).concat(links));
					} else {
						break;
					}
				}
			}
			event.result = give_map;
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (!chooseonly) {
				player.line(Array.from(give_map.keys()));
				if (event.type == "button") {
					for (const target of Array.from(give_map.keys()).sortBySeat()) {
						game.log(target, "获得了", give_map.get(target));
					}
				}
				event.done ??= game
					.loseAsync({
						gain_list: Array.from(give_map.entries()),
						giver: player,
						player: event.type == "card" ? player : null,
						cards: Array.from(give_map.values()).flat(),
						animate: event.type == "card" ? "giveAuto" : "gain2",
						gaintag: gaintag || [],
					})
					.setContent("gaincardMultiple");
				await event.done;
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let cards = [];
			if (player.countDiscardableCards(player, "he")) {
				const result = await player.chooseToDiscard("he", true).forResult();
				if (result?.cards?.length) {
					cards.addArray(result.cards);
				}
			}
			if (target.countDiscardableCards(player, "he")) {
				const result = await player.discardPlayerCard(target, "he", true).forResult();
				if (result?.cards?.length) {
					cards.addArray(result.cards);
				}
			}
			const cardsx = cards.filterInD("d");
			if (cardsx.length) {
				const next = game.createEvent("assignCards");
				next.set("player", player);
				next.set("cards", cardsx);
				next.setContent(get.info(event.name).assignCards);
				await next;
			}
			const types = cards.map(card => get.type2(card)).unique();
			if (types.length != 1) {
				[player, target].forEach(i => {
					i.addTempSkill(`${event.name}_debuff`);
					i.setStorage(`${event.name}_debuff`, types);
					i.markSkill(`${event.name}_debuff`);
				});
			}
		},
		subSkill: {
			debuff: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "只能使用：$",
				},
				mod: {
					cardEnabled(card, player) {
						if (!player.getStorage("clangezhi_debuff").includes(get.type2(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (!player.getStorage("clangezhi_debuff").includes(get.type2(card))) {
							return false;
						}
					},
				},
			},
		},
	},
	clanmingdian: {
		audio: 2,
		enable: "phaseUse",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.hasCard(card => get.type(card) == "basic" && player.canRecast(card) && !player.getStorage("clanmingdian_used").includes(get.name(card)), "he");
		},
		filterCard(card) {
			const player = get.player();
			return get.type(card) == "basic" && player.canRecast(card) && !player.getStorage("clanmingdian_used").includes(get.name(card));
		},
		selectCard: [1, Infinity],
		position: "he",
		check(card) {
			return 7 - get.value(card);
		},
		lose: false,
		discard: false,
		delay: false,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), [1, Infinity], "he", get.info(event.skill).filterCard)
				.set("ai", card => 7.5 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const names = cards.map(card => get.name(card)).unique();
			player.addTempSkill(`${event.name}_used`, "roundStart");
			player.markAuto(`${event.name}_used`, names);
			//通过重铸额外获得的基本牌牌名是根据你重铸时的手牌决定的
			const hs = player.getCards("h");
			//重铸前基本牌牌名
			const hsnames = hs
				.filter(card => get.type(card) == "basic")
				.map(card => card.name)
				.unique();
			//如果重铸时手牌中没有桃，那么额外摸的基本牌一定是桃。
			const bool = hs.some(card => card.name == "tao");
			await player.recast(cards);
			//重铸后的基本牌名
			const namex = player
				.getCards("h")
				.filter(card => get.type(card) == "basic")
				.map(card => card.name)
				.unique();
			//那么额外摸的基本牌就是你重铸的牌名
			const cardx = get.cardPile(card => get.type(card) == "basic" && names.includes(get.name(card)), void 0, "random");
			if (player.hasHistory("useCard", evt => names.includes(get.name(evt.card)))) {
				const list = hs.map(card => get.name(card)).unique();
				const tao = get.cardPile(card => card.name == "tao", void 0, "random");
				const card = !bool && tao ? tao : get.cardPile(card => get.type(card) == "basic" && !list.includes(get.name(card)), void 0, "random");
				if (card) {
					await player.gain({ cards: [card], animate: "gain2" });
				} else if (hsnames.length > 3 && namex.length < 4 && cardx) {
					//重铸时手牌中有所有基本牌牌名且重铸后手牌中有缺少的基本牌牌名
					await player.gain({ cards: [cardx], animate: "gain2" });
				} else {
					player.chat("碰！");
				}
			}
		},
		ai: {
			order: 4,
			result: {
				player: 1,
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已重铸：$",
				},
			},
		},
	},
};

export const translate = {
	clan_chenqun: "族陈群",
	clan_chenqun_prefix: "族",
	clangezhi: "革制",
	clangezhi_info: "每回合限一次，当你或你攻击范围内的角色受到伤害后，若伤害来源不为你，你可弃置你与伤害来源各一张牌，且可分配这些牌。若因此弃置牌的类别不同，你与伤害来源本回合只能使用这些类别的牌。",
	clanmingdian: "明典",
	clanmingdian_info: "出牌阶段或当你受到伤害后，你可重铸任意张基本牌（每轮每个牌名限一次）。若你重铸了你本回合使用过的牌名，你获得一张手牌中未拥有牌名的基本牌。",
	"#clangezhi1": "天下十分君有其九，群生皆盼，此天人之应。",
	"#clangezhi2": "夏不以谦辞，周不吝诛放，畏知天命，无所与让。",
	"#clanmingdian1": "谄员蔽信，心利锥刀，岂居台府之任！",
	"#clanmingdian2": "陛列庸夫，智昏麦菽，何当机衡之重？",
	"#clan_chenqun:die": "匆碌二十载，惟愿后人曰“陈尚书在，不成此殿”。",
	"#clanshize_clan_chenqun1": "敬五行，承三德，惩恶息杀，甘率时臣矣。",
	"#clanshize_clan_chenqun2": "建九品，定八议，彰德行法，足万世表也。",
};

export const characterTitle = {
	clan_chenqun: "片言折狱",
};

export const rank = "a";

export const rarity = "epic";
