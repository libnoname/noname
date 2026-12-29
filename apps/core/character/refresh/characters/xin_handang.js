import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xingongji", "xinjiefan"],
	},
};

export const skill = {
	xingongji: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		position: "he",
		filterCard: true,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		check(card) {
			var base = 0,
				player = _status.event.player,
				suit = get.suit(card, player),
				added = false,
				added2 = false,
				added3;
			if (
				get.type(card) == "equip" &&
				game.hasPlayer(function (target) {
					var att = get.attitude(player, target);
					if (att >= 0) {
						return 0;
					}
					if (
						target.countCards("he", function (card) {
							return get.value(card) > 5;
						})
					) {
						return -att;
					}
				})
			) {
				base += 6;
			}
			var hs = player.getCards("h");
			var muniu = player.getEquip("muniu");
			if (muniu && card != muniu && muniu.cards) {
				hs = hs.concat(muniu.cards);
			}
			for (var i of hs) {
				if (i != card && get.name(i) == "sha") {
					if (get.suit(i, player) == suit) {
						if (player.hasValueTarget(i, false)) {
							added3 = true;
							base += 5.5;
						}
					} else {
						if (player.hasValueTarget(i, false)) {
							added2 = true;
						}
						if (!added && !player.hasValueTarget(i, null, true) && player.hasValueTarget(i, false, true)) {
							base += 4;
							added = true;
						}
					}
				}
			}
			if (added3 && !added2) {
				base -= 4.5;
			}
			return base - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			if (!player.storage.xingongji2) {
				player.storage.xingongji2 = [];
			}
			player.storage.xingongji2.add(get.suit(cards[0], player));
			player.addTempSkill("xingongji2");
			if (get.type(cards[0], null, cards[0].original == "h" ? player : false) == "equip") {
				const targetResult = await player
					.chooseTarget("是否弃置一名角色的一张牌？", function (card, player, target) {
						return player != target && target.countCards("he") > 0;
					})
					.set("ai", function (target) {
						var att = get.attitude(player, target);
						if (att >= 0) {
							return 0;
						}
						if (
							target.countCards("he", function (card) {
								return get.value(card) > 5;
							})
						) {
							return -att;
						}
						return -att * 0.8;
					})
					.forResult();
				if (targetResult.bool) {
					player.line(targetResult.targets, "green");
					player.discardPlayerCard(targetResult.targets[0], "he", true);
				}
			}
		},
		ai: {
			order: 4.5,
			result: {
				player: 1,
			},
		},
	},
	xingongji2: {
		charlotte: true,
		onremove: true,
		mod: {
			attackRangeBase() {
				return Infinity;
			},
			cardUsable(card, player) {
				if (card.name == "sha") {
					const suit = get.suit(card);
					if (suit === "unsure" || player.storage.xingongji2.includes(suit)) {
						return Infinity;
					}
				}
			},
			aiOrder(player, card, num) {
				if (get.name(card) == "sha" && !player.storage.xingongji2.includes(get.suit(card))) {
					return num + 1;
				}
			},
		},
		mark: true,
		intro: {
			content: "使用$花色的杀无次数限制",
		},
	},
	xinjiefan: {
		skillAnimation: true,
		animationColor: "wood",
		audio: 2,
		limited: true,
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			let result;

			// step 0
			player.awakenSkill(event.name);
			event.players = game.filterPlayer(function (current) {
				return current != target && current.inRange(target);
			});
			event.players.sortBySeat();

			// step 1
			while (event.players.length) {
				event.current = event.players.shift();
				event.current.addTempClass("target");
				player.line(event.current, "green");
				if (event.current.countCards("he") && target.isIn()) {
					result = await event.current
						.chooseToDiscard({ subtype: "equip1" }, "he", "弃置一张武器牌或让" + get.translation(target) + "摸一张牌")
						.set("ai", function (card) {
							if (get.attitude(_status.event.player, _status.event.target) < 0) {
								return 7 - get.value(card);
							}
							return -1;
						})
						.set("target", target)
						.forResult();
					event.tempbool = false;
				} else {
					event.tempbool = true;
				}

				// step 2
				if (event.tempbool || result.bool == false) {
					await target.draw();
				}
			}

			if (game.roundNumber <= 1) {
				player.addTempSkill("xinjiefan2");
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					if (player.hp > 2 && game.roundNumber > 1) {
						if (game.phaseNumber < game.players.length * 2) {
							return 0;
						}
					}
					var num = 0,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != target && players[i].inRange(target)) {
							num++;
						}
					}
					return num;
				},
			},
		},
	},
	xinjiefan2: {
		trigger: { player: "phaseEnd" },
		forced: true,
		popup: false,
		sourceSkill: "xinjiefan",
		async content(event, trigger, player) {
			player.restoreSkill("xinjiefan");
		},
	},
};

export const translate = {
	xin_handang: "界韩当",
	xin_handang_prefix: "界",
	xingongji: "弓骑",
	xingongji2: "弓骑",
	xingongji_info: "出牌阶段限一次，你可以弃置一张牌，然后你的攻击范围视为无限且使用与此牌花色相同的【杀】无次数限制直到回合结束。若你以此法弃置的牌为装备牌，则你可以弃置一名其他角色的一张牌。",
	xinjiefan: "解烦",
	xinjiefan_info: "限定技，出牌阶段，你可以选择一名角色，令攻击范围内含有该角色的所有角色依次选择一项：1.弃置一张武器牌；2.令其摸一张牌。然后若游戏轮数为1，则你于此回合结束时恢复此技能。",
	"#xingongji1": "马踏飞箭，弓骑无双！",
	"#xingongji2": "提弓上马，箭砺八方！",
	"#xinjiefan1": "烦忧千万，且看我一刀解之。",
	"#xinjiefan2": "莫道雄兵属北地，解烦威名天下扬。",
	"#xin_handang:die": "三石雕弓今尤在，不见当年挽弓人……",
};

export const characterTitle = {
	xin_handang: "石城侯",
};

export const rank = "b";

export const rarity = "rare";
