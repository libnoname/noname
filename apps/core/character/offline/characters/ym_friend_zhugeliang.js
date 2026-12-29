import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_friend_zhugeliang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["ymfriendyance", "ymfriendfangqiu", "ymfriendzhugelianggongli"],
		names: "诸葛|亮",
		dieAudios: ["friend_zhugeliang"],
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//线下奶龙
	ymfriendzhugelianggongli: {
		audio: "friendzhugelianggongli",
		locked: true,
		ai: { combo: "ymfriendyance" },
	},
	ymfriendyance: {
		audio: ["friendyance1.mp3", "friendyance2.mp3", "friendyance3.mp3"],
		logAudio: () => ["friendyance1.mp3"],
		trigger: { global: "roundStart" },
		async content(event, trigger, player) {
			const bool = player.hasSkill("ymfriendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_pangtong");
			let num = 5 + bool;
			await player.draw({ num });
			if (!player.hasCards("h")) {
				return;
			}
			num = Math.min(num, player.countCards("h"));
			const result = await player
				.chooseCard({
					prompt: `演策：将${get.cnNumber(num)}张手牌置于武将牌上（先选择的在上）`,
					selectCard: num,
					position: "h",
					ai(card) {
						return -player.getUseValue(card);
					},
					forced: true,
					filterOk() {
						return ui.selected.cards?.length === get.event().num;
					},
				})
				.set("num", num)
				.forResult();
			if (result?.bool && result.cards?.length) {
				const cards = result.cards.reverse();
				player.addTempSkill(`${event.name}_yance`, "roundStart");
				await player.addToExpansion({ cards, source: player, animate: "give", gaintag: [`${event.name}_yance`] });
				await event.trigger("ymfriendyance_minigame");
			}
		},
		subSkill: {
			round: { charlotte: true },
			yance: {
				forced: true,
				charlotte: true,
				audio: "ymfriendyance",
				logAudio: () => ["friendyance2.mp3", "friendyance3.mp3"],
				onremove(player, skill) {
					delete player.storage[skill];
					const cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile({ cards });
					}
				},
				marktext: "策",
				intro: {
					name: "演策",
					markcount(storage, player) {
						return player.getExpansions("ymfriendyance_yance").length;
					},
					mark(dialog, content, player) {
						if (!player.storage.ymfriendyance_yance && !player.isUnderControl(true)) {
							return "天机可知却不可说...";
						}
						const cards = player.getExpansions("ymfriendyance_yance");
						if (cards.length) {
							dialog.addAuto(cards);
						} else {
							return "无演策牌";
						}
					},
				},
				trigger: { global: "useCard" },
				filter(event, player) {
					return player.hasExpansions("ymfriendyance_yance");
				},
				async content(event, trigger, player) {
					const cardx = player.getExpansions(event.name)[0];
					const card = trigger.card;
					await player.loseToDiscardpile({ cards: [cardx] });
					const bool = player.hasSkill("ymfriendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_xushu") && !player.hasSkill("ymfriendyance_round");
					player.addTempSkill("ymfriendyance_round", "roundStart");
					let num = 0;
					if (get.suit(card) === get.suit(cardx)) {
						num++;
					}
					if (get.type2(card) === get.type2(cardx)) {
						num++;
					}
					if (num < 2 && bool) {
						num++;
					}
					if (player.storage[event.name]) {
						num *= 2;
					}
					if (num > 0) {
						player.popup("洗具");
						await player.draw({ num });
					} else {
						player.popup("杯具");
					}
					if (!player.hasExpansions("ymfriendyance_yance")) {
						player.removeSkill(event.name);
					}
				},
				mod: {
					aiOrder(player, card, num) {
						const cards = player.getExpansions("ymfriendyance_yance");
						if (!cards.length || num <= 0) {
							return;
						}
						const bool = player.hasSkill("ymfriendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_xushu") && !player.hasSkill("ymfriendyance_round");
						if (bool) {
							return;
						}
						const cardx = cards[0];
						if (get.suit(card) === get.suit(cardx) || get.type2(card) === get.type2(cardx)) {
							return (num += 100);
						}
					},
				},
			},
		},
	},
	ymfriendfangqiu: {
		audio: ["friendfangqiu1.mp3", "friendfangqiu2.mp3"],
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		trigger: { player: "ymfriendyance_minigame" },
		filter(event, player) {
			return player.hasExpansions("ymfriendyance_yance");
		},
		check(event, player) {
			const target = game.findPlayer(target => target.getSeatNum() === 1);
			if (target?.isIn()) {
				return get.attitude(player, target) > 0;
			}
			return 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.ymfriendyance_yance = true;
			const cards = player.getExpansions("ymfriendyance_yance");
			if (cards.length) {
				await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			}
		},
		ai: { combo: "ymfriendyance" },
	},
};

export const translate = {
	ym_friend_zhugeliang: "春秋友诸葛亮",
	ym_friend_zhugeliang_prefix: "春秋|友",
	ymfriendyance: "演策",
	ymfriendyance_info: "每轮开始时，你可以摸五张牌并将等量张手牌以任意顺序置于武将牌上直到本轮结束。当一张牌被使用时，你移去武将牌上首张牌，每满足一项你便摸一张牌：1.两张牌花色相同；2.两张牌类型相同。",
	ymfriendfangqiu: "方遒",
	ymfriendfangqiu_info: `限定技，当你因${get.poptip("ymfriendyance")}放置牌后，你可以展示武将牌上的所有“演策”牌，直到本轮结束你因${get.poptip("ymfriendyance")}获得的牌翻倍。`,
	ymfriendzhugelianggongli: "共励",
	ymfriendzhugelianggongli_info: `锁定技，若友庞统/友徐庶在场且与你阵营相同，${get.poptip("ymfriendyance")}摸五张牌改为摸六张牌/${get.poptip("ymfriendyance")}每轮首张牌视为满足任意一项条件。`,
};

export const characterTitle = {
	ym_friend_zhugeliang: "龙骧九天",
};

export const rank = "a";

export const rarity = "legend";
