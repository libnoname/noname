import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_zhangsong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["starxisong", "starfanglang"],
	},
};

export const skill = {
	//星张松
	starxisong: {
		audio: 2,
		trigger: {
			global: "phaseUseBegin",
		},
		round: 1,
		filter(event, player) {
			return event.player != player && event.player.countCards("h") > 0;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		getList: card => [get.type2(card), get.suit(card), get.number(card)],
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.viewHandcards(target);
			player.addTempSkill(`${event.name}_mark`, "phaseChange");
			player.markAuto(`${event.name}_mark`, target.getCards("h"));
			player
				.when({ global: "phaseUseEnd" })
				.filter(evt => evt == trigger)
				.then(async (event, trigger, player) => {
					if (!target.isIn() || !target.countCards("h")) {
						return;
					}
					//开透视吧，不喜欢ai折磨人的话（）
					const known = target.getCards("h", card => card.isKnownBy(player));
					const types = ["basic", "trick", "equip"];
					const suits = lib.suit.slice();
					const numbers = Array.from({ length: 13 }).map((val, i) => i + 1);
					const getList = get.info("starxisong").getList;
					const result = await player
						.chooseButton([`悉诵：请声明一个类别、花色和点数并展示${get.translation(target)}的手牌`, [types.map(i => [i, get.translation(i)]), "tdnodes"], [suits.map(i => [i, get.translation(i)]), "tdnodes"], [numbers.map(i => [i, get.strNumber(i)]), "tdnodes"]], 3, true)
						.set("filterButton", button => {
							const { buttons } = ui.selected;
							const { link } = button;
							if (!buttons.length) {
								return ["basic", "trick", "equip"].includes(link);
							} else if (buttons.length == 1) {
								return lib.suit.includes(link);
							} else {
								return typeof link == "number";
							}
							return false;
						})
						.set(
							"list",
							known.randomGets(1).flatMap(i => getList(i))
						)
						.set("ai", button => {
							const { list } = get.event();
							if (!list?.length) {
								return Math.random();
							}
							return list.includes(button.link);
						})
						.forResult();
					const { links } = result;
					if (links?.length) {
						game.log(player, "声明了", `#g${get.translation(links[0])}、${get.translation(links[1])}、${get.strNumber(links[2])}`);
						await target.showHandcards();
						const hs = target.getCards("h").filter(card => getList(card).every((val, idx) => val == links[idx]));
						if (hs.length) {
							player.popup("洗具");
							await target.modedDiscard(hs);
							player.refreshSkill("starxisong");
							while (hs.length) {
								const card = hs.shift();
								if (get.position(card) == "d" && (player.hasUseTarget(card, void 0, true) || (get.info(card).notarget && lib.filter.cardEnabled(card, player)))) {
									await player.chooseUseTarget(card, true, false);
								}
							}
						} else {
							player.popup("杯具");
						}
					}
				});
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				intro: {
					name: "悉诵（观看的牌）",
					markcount: () => 0,
					mark(dialog, storage, player) {
						if (player.isUnderControl(true)) {
							dialog.add(storage);
						} else {
							dialog.addText("雨女无瓜");
						}
					},
				},
			},
		},
	},
	starfanglang: {
		audio: 2,
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			const hs = player.getCards("he");
			return player
				.getHistory("gain", evt => evt.getParent("phaseDraw") == event)
				.reduce((list, evt) => [...list, ...evt.cards], [])
				.containsSome(...hs);
		},
		check: () => true,
		async cost(event, trigger, player) {
			const cards = player.getHistory("gain", evt => evt.getParent("phaseDraw") == trigger).reduce((list, evt) => [...list, ...evt.cards], []);
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					position: "he",
					filterCard(card, player) {
						return get.event().cards.includes(card);
					},
					cards,
					ai(card) {
						return Math.random();
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			player.addTempSkill(event.name + "_draw", { player: "phaseBeforeStart" });
			player.markAuto(event.name + "_draw", cards);
			await player.showCards(cards);
		},
		group: ["starfanglang_gain"],
		subSkill: {
			draw: {
				audio: "starfanglang",
				charlotte: true,
				onremove: true,
				intro: { content: "cards" },
				trigger: { player: ["useCard", "respond"] },
				forced: true,
				filter(event, player) {
					const storage = player.getStorage("starfanglang_draw");
					return storage.length > 0 && (player.getHistory("useCard").indexOf(event) == 0 || player.getHistory("respond").indexOf(event) == 0) && !event.cards.containsSome(...storage) && get.info("starfanglang_draw").getNum(player, event.card) > 0;
				},
				getNum(player, card) {
					const getList = get.info("starxisong").getList;
					const storage = player.getStorage("starfanglang_draw");
					const list = storage.map(i => getList(i));
					const keys = ["type2", "suit", "number"];
					return keys.filter((key, idx) => list.some(i => i[idx] == get[key](card))).length;
				},
				async content(event, trigger, player) {
					await player.draw(get.info(event.name).getNum(player, trigger.card));
				},
			},
			gain: {
				audio: "starfanglang",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.hasDiscardableCards(player, "he");
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseToDiscard(`###${get.prompt(event.skill)}###你可以弃置一张牌，然后你获得弃牌堆中与此牌类别、点数、花色相同的牌各一张牌。`, "he", "chooseonly")
						.set("ai", card => 7 - get.value(card))
						.forResult();
				},
				async content(event, trigger, player) {
					const { cards } = event;
					await player.discard(cards);
					const gain = [];
					const keys = ["type2", "suit", "number"];
					keys.forEach((key, idx) => {
						const card = get.discardPile(card => {
							return !gain.includes(card) && get[key](card) == get[key](cards[0]);
						});
						if (card) {
							gain.push(card);
						}
					});
					if (gain.length) {
						await player.gain(gain, "gain2");
					}
				},
			},
		},
	},
};

export const translate = {
	star_zhangsong: "星张松",
	star_zhangsong_prefix: "星",
	starxisong: "悉诵",
	starxisong_info: "每轮限一次，其他角色的出牌阶段开始时，你可观看其手牌，若如此做，此阶段结束时，你声明一个类别、花色和点数并展示其手牌。若其中有完全符合你声明的牌，此技能视为未发动过，然后其弃置此牌，若你能使用则使用之。",
	starfanglang: "放浪",
	starfanglang_info: "①摸牌阶段结束时，你可以展示一张此阶段摸到的牌，然后直到你的下回合开始，当你每回合使用或打出第一张除展示牌外的牌时，你摸X张牌（X为此牌与展示牌类别、花色、点数相同的项数）。②结束阶段，你可以弃置一张牌，然后获得弃牌堆中与此牌类别、点数、花色相同的牌各一张。",
	"#starxisong1": "一目十行，速而不漏，博而不杂。",
	"#starxisong2": "张目可阅三千牍，弹舌能辨二百误！",
	"#starfanglang1": "吾当牵黄擎苍，猎尽天下伪君子面皮！",
	"#starfanglang2": "掷靴投铜鹤，呼尔莫上船！",
	"#star_zhangsong:die": "刘季玉！你也配某一声主公！",
};

export const characterTitle = {
	star_zhangsong: "乌鹊折槁",
};

export const rank = "c";

export const rarity = "rare";
