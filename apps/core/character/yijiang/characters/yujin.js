import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["rezhenjun"],
		dieAudios: ["ol_yujin.mp3"],
	},
};

export const skill = {
	rezhenjun: {
		audio: ["jieyue", 2],
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("h") > 0;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2("rezhenjun"), (card, player, target) => {
					return target.countCards("he");
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) * (target.countCards("e") + 1);
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = Math.max(target.countCards("h") - target.hp, 1);

			let result = await player
				.discardPlayerCard({
					target,
					selectButton: num,
					forced: true,
					allowChooseAll: true,
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}

			let num2 = 0;
			for (const card of result.cards) {
				if (get.type(card) !== "equip") {
					num2++;
				}
			}

			if (num2 <= 0) {
				return;
			}

			const prompt = `弃置${get.cnNumber(num2)}张牌，或令${get.translation(target)}摸${get.cnNumber(num2)}张牌`;
			result = await player
				.chooseToDiscard({
					prompt,
					selectCard: num2,
					position: "he",
					allowChooseAll: true,
					ai(card) {
						return 5 - get.value(card);
					},
				})
				.forResult();
			if (!result.bool) {
				await target.draw(num2);
			}
		},
	},
	jieyue: {
		audio: 4,
		trigger: { player: "phaseJieshuBegin" },
		logAudio: () => 2,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterTarget(card, player, target) {
						return target != player && target.countCards("he") > 0;
					},
					filterCard: lib.filter.cardDiscardable,
					ai1(card) {
						return 7 - get.useful(card);
					},
					ai2(target) {
						return 1 - get.attitude(_status.event.player, target);
					},
					prompt: get.prompt2(event.skill),
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			const target = event.targets[0];

			const result = await target
				.chooseCard({
					prompt: `将一张牌置于${get.translation(player)}的武将牌上，或令其弃置你的一张牌`,
					position: "he",
					ai(card) {
						if (card.name == "du") {
							return 20;
						}
						const player = _status.event.player;
						if (get.attitude(player, _status.event.getParent().player) > 0) {
							return 8 - get.value(card);
						}
						const nh = player.countCards("h");
						if (nh <= 2) {
							return 6 - get.value(card);
						}
						if (nh <= 3) {
							return 2 - get.value(card);
						}
						return 0;
					},
				})
				.forResult();

			if (result.bool && result.cards?.length) {
				await player.addToExpansion({
					cards: result.cards,
					source: target,
					animate: "give",
					gaintag: ["jieyue"],
				});
			} else if (target.countCards("he")) {
				await player.discardPlayerCard({
					target,
					forced: true,
				});
			}
		},
		ai: { expose: 0.1 },
		marktext: "节",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: ["jieyue_wuxie", "jieyue_shan", "jieyue_gain"],
		subSkill: {
			wuxie: {
				audio: "jieyue3.mp3",
				enable: "chooseToUse",
				filterCard(card) {
					return get.color(card) == "black";
				},
				viewAsFilter(player) {
					return player.countExpansions("jieyue") > 0 && player.countCards("hs", { color: "black" }) > 0;
				},
				position: "hs",
				viewAs: { name: "wuxie" },
				prompt: "将一张黑色手牌当无懈可击使用",
				check(card) {
					return 8 - get.value(card);
				},
			},
			shan: {
				audio: "jieyue4.mp3",
				enable: ["chooseToRespond", "chooseToUse"],
				filterCard(card) {
					return get.color(card) == "red";
				},
				position: "hs",
				viewAs: { name: "shan" },
				viewAsFilter(player) {
					return player.countExpansions("jieyue") > 0 && player.countCards("hs", { color: "red" }) > 0;
				},
				prompt: "将一张红色手牌当闪使用或打出",
				check: () => 1,
				ai: {
					respondShan: true,
					skillTagFilter(player) {
						if (!player.getExpansions("jieyue").length || !player.countCards("hs", { color: "red" })) {
							return false;
						}
					},
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "respondShan") && current < 0) {
								return 0.8;
							}
						},
					},
				},
			},
			gain: {
				audio: ["jieyue1.mp3", "jieyue2.mp3"],
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					return player.getExpansions("jieyue").length;
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions("jieyue");
					if (cards.length) {
						player.gain(cards, "gain2");
					}
				},
			},
		},
	},
};

export const translate = {
	yujin: "于禁",
	rezhenjun: "镇军",
	rezhenjun_info: "准备阶段，你可以弃置一名角色的X张牌（X为其手牌数和体力值之差且至少为1），然后选择一项：1.你弃置X张牌；2.其摸X张牌。（X为其弃置的牌中非装备牌的数量）",
	jieyue: "节钺",
	jieyue_info: "①结束阶段，你可以弃置一张手牌，然后令一名其他角色选择一项：1.将一张牌置于你的武将牌上,称之为“节”；2.令你弃置其一张牌。②若你有“节”，你可以将红色/黑色手牌当作【闪】/【无懈可击】使用或打出。③准备阶段，若你有“节”，则你获得之。",
	"#jieyue1": "安营驻寨，严守城防。",
	"#jieyue2": "诸军严整，敌军自乱。",
	"#jieyue3": "纪法严明，无懈可击！",
	"#jieyue4": "不动如泰山！",
	"#yujin:die": "我，无颜面对丞相了……",
};

export const characterTitle = {
	yujin: "魏武之刚",
};

export const characterIntro = {
	yujin: "字文则，泰山钜平人。三国时期曹魏武将。本为鲍信部将，后属曹操，曹操称赞他可与古代名将相比。然而在建安二十四年的襄樊之战中，于禁在败给关羽后投降，致使一代名将晚节不保。",
};

export const rank = "c";

export const rarity = "junk";
