import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yufan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olzongxuan", "olzhiyan"],
	},
};

export const skill = {
	//虞翻
	olzongxuan: {
		audio: 2,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			return get.info("olzongxuan").getCards(event, player).length;
		},
		check(event, player) {
			if (event.getParent(3).name != "phaseDiscard") {
				return false;
			}
			const cards = get.info("olzongxuan").getCards(event, player);
			return game.hasPlayer(target => {
				if (cards.some(i => get.type(i, null, target) == "equip") && (get.attitude(player, target) > 0 || get.recoverEffect(target, player, player) > 0)) {
					return true;
				}
				if (cards.some(i => get.type(i, null, target) != "equip") && target.getHp() >= player.getHp() && get.effect(target, { name: "losehp" }, player, player) > 0) {
					return true;
				}
				return false;
			});
		},
		async content(event, trigger, player) {
			const { bool, moved } = await player
				.chooseToMove("纵玄：将任意张牌置于牌堆顶", true)
				.set("list", [["本次弃置的牌", get.info("olzongxuan").getCards(trigger, player)], ["牌堆顶"]])
				.set("filterOk", moved => moved[1].length)
				.set("processAI", list => {
					const player = get.event().player;
					const cards = list[0][1].slice(),
						cards2 = cards.filter(card => {
							return game.hasPlayer(target => {
								if (get.type(card, null, target) == "equip" && (get.attitude(player, target) > 0 || get.recoverEffect(target, player, player) > 0)) {
									return true;
								}
								if (get.type(card, null, target) != "equip" && target.getHp() >= player.getHp() && get.effect(target, { name: "losehp" }, player, player) > 0) {
									return true;
								}
								return false;
							});
						}),
						cards3 = cards2.length ? cards2.randomGet() : cards.randomGet();
					return [[], [cards3]];
				})
				.forResult();
			if (bool) {
				let cards = moved[1].slice();
				game.log(player, "将", cards, "置于了牌堆顶");
				await game.cardsGotoPile(cards.reverse(), "insert");
			}
		},
		getCards(event, player) {
			let cards = [];
			for (const target of [player, player.getPrevious()]) {
				const evt = event.getl(target);
				if (evt && evt.cards2 && evt.cards2.some(i => get.position(i) == "d")) {
					if (
						target == player ||
						target
							.getHistory("lose", evt => {
								return evt.type == "discard" && evt.getlx !== false;
							})
							.indexOf(event) == 0
					) {
						cards.addArray(evt.cards2.filter(i => get.position(i) == "d"));
					}
				}
			}
			return cards;
		},
	},
	olzhiyan: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player == player || event.player == player.getPrevious();
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool, targets } = await player
				.chooseTarget(get.prompt2("olzhiyan"))
				.set("ai", target => {
					const player = get.event().player,
						cards = get.event().cards;
					if (!cards.length) {
						return 0;
					}
					const card = cards[0],
						att = get.attitude(player, target);
					if (get.type(card, null, target) == "equip" && (get.attitude(player, target) > 0 || get.recoverEffect(target, player, player) > 0)) {
						return get.recoverEffect(target, player, player) * 20 + att / 114514;
					}
					if (get.type(card, null, target) != "equip") {
						if (target.getHp() !== player.getHp()) {
							return get.effect(target, { name: "losehp" }, player, player) * 20 - att / 114514;
						}
						return get.effect(target, { name: "draw" }, player, player);
					}
					return 0;
				})
				.set("cards", Array.from(ui.cardPile.childNodes || []) || [])
				.forResult();
			if (bool) {
				const target = targets[0];
				player.logSkill("olzhiyan", target);
				const result = (await target.draw("visible").forResult()).cards;
				if (result) {
					const card = result[0];
					if (get.type(card, null, target) == "equip") {
						if (target.getCards("h").includes(card) && target.hasUseTarget(card)) {
							const { bool } = await target.chooseUseTarget(card, true, "nopopup").forResult();
							if (bool) {
								await target.recover();
							}
						}
					} else if (target.getHp() !== player.getHp()) {
						await target.loseHp();
					}
				}
			}
		},
		ai: { expose: 0.2 },
	},
};

export const translate = {
	ol_yufan: "OL界虞翻",
	ol_yufan_prefix: "OL界",
	olzongxuan: "纵玄",
	olzongxuan_info: "当你弃置而失去牌后，或你的上家每回合因弃置首次失去牌后，你可以将位于弃牌堆的这些牌中的任意牌以任意顺序置于牌堆顶。",
	olzhiyan: "直言",
	olzhiyan_info: "你或你的上家的结束阶段，你可以令一名角色正面朝上摸一张牌，然后若此牌：为装备牌，则其使用此牌并回复1点体力；不为装备牌且其体力值不等于你，则其失去1点体力。",
	"#olzongxuan1": "易字从日下月，此乃自然之理。",
	"#olzongxuan2": "笔著太玄十四卷，继往圣之学。",
	"#olzhiyan1": "尔降虏，何敢与吾君齐马首乎！",
	"#olzhiyan2": "当闭反开，当开反闭，匹夫何故反复？",
	"#ol_yufan:die": "彼皆死人，何语神仙？",
};

export const characterTitle = {
	ol_yufan: "狂直之士",
};

export const rank = "bp";

export const rarity = "rare";
