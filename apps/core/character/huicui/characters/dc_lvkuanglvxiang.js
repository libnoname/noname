import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_lvkuanglvxiang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcshuhe", "dcliehou"],
		names: "吕|旷-吕|翔",
	},
};

export const skill = {
	//吕旷吕翔
	dcshuhe: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		check(cardx) {
			var player = _status.event.player;
			var num1 = get.number(cardx),
				players = game.filterPlayer();
			var goon = false,
				effect = 0;
			for (var current of players) {
				var cards = current.getCards("ej", function (card) {
					var num = get.number(card);
					return num == num1;
				});
				if (cards.length) {
					goon = true;
					var att = get.attitude(player, current);
					for (var card of cards) {
						if (get.position(card) == "e") {
							var val = get.value(card, current);
							if (att <= 0) {
								effect += val;
							} else {
								effect -= val / 2;
							}
						} else {
							var eff = get.effect(current, { name: card.viewAs || card.name }, player, player);
							effect -= get.sgn(att) * eff;
						}
					}
				}
			}
			if (goon) {
				if (effect > 0) {
					return 6 + effect - get.value(cardx);
				}
				return 0;
			}
			return game.hasPlayer(function (current) {
				return current != player && get.attitude(player, current) > 0;
			})
				? 6 - get.value(cardx)
				: 0;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			let result;

			await player.showCards(cards, get.translation(player) + "发动了【数合】");
			player.addMark("dcliehou", 1);

			const cards2 = [];
			const num1 = get.number(cards[0], player);
			const lose_list = [];
			const players = game.filterPlayer();

			for (const current of players) {
				const matched = current.getCards("ej", card => {
					const num = get.number(card);
					return num == num1;
				});
				if (matched.length > 0) {
					player.line(current, "thunder");
					current.$throw(matched);
					lose_list.push([current, matched]);
					cards2.addArray(matched);
				}
			}

			if (lose_list.length > 0) {
				await game
					.loseAsync({
						lose_list,
					})
					.setContent("chooseToCompareLose");

				if (cards2.length > 0) {
					await game.delayx();
					await player.gain(cards2, "gain2");
				}
				return;
			}

			result = await player
				.chooseTarget(true, lib.filter.notMe, "将" + get.translation(cards[0]) + "交给一名其他角色")
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();

			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "green");
				await player.give(cards, target);
			}
		},
		ai: {
			order: 2,
			result: {
				player: 1,
			},
		},
	},
	dcliehou: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			var num = Math.min(6, 1 + player.countMark("dcliehou"));
			trigger.num += num;
			trigger._dcliehou = num;
		},
		group: "dcliehou_discard",
		subSkill: {
			discard: {
				audio: "dcliehou",
				trigger: { player: "phaseDrawEnd" },
				forced: true,
				filter(event, player) {
					return typeof event._dcliehou == "number";
				},
				async content(event, trigger, player) {
					const num = trigger._dcliehou;
					const result = await player
						.chooseToDiscard(num, "he", "弃置" + get.cnNumber(num) + "张牌，或失去1点体力")
						.set("ai", card => {
							if (_status.event.goon) {
								return 6 - get.value(card);
							}
							return 26 - get.value(card);
						})
						.set("goon", player.hp > Math.max(1, 4 - num) || get.effect(player, { name: "losehp" }, player, player) > 0)
						.forResult();
					if (!result.bool) {
						player.loseHp();
					}
				},
			},
		},
		marktext: "爵",
		intro: {
			name: "列侯(爵)",
			name2: "爵",
			content: "〖列侯〗的摸牌数+#",
		},
	},
};

export const translate = {
	dc_lvkuanglvxiang: "吕旷吕翔",
	dcshuhe: "数合",
	dcshuhe_info: "出牌阶段限一次，你可以展示一张手牌并获得一枚“爵”。若场上有与此牌点数相同的牌，则你获得这些牌；否则你将此牌交给一名其他角色。",
	dcliehou: "列侯",
	dcliehou_info: "锁定技，摸牌阶段开始时，你令额定摸牌数+X；然后此摸牌阶段结束时，你选择一项：⒈弃置X张牌。⒉失去1点体力（X为你的“爵”数+1且至多为6）。",
	"#dcshuhe1": "齐心共举，万事俱成。",
	"#dcshuhe2": "手足协力，天下可往。",
	"#dcliehou1": "论功行赏，加官进侯。",
	"#dcliehou2": "增班列侯，赏赐无量！",
	"#dc_lvkuanglvxiang:die": "不避其死，以成其忠……",
};

export const characterTitle = {
	dc_lvkuanglvxiang: "数合斩将",
};

export const rank = "bm";

export const rarity = "rare";
