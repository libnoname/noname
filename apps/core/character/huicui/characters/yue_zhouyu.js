import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcguyin", "dcpinglu"],
	},
};

export const skill = {
	//乐周瑜
	dcguyin: {
		audio: 2,
		trigger: { global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "gameDrawBegin"] },
		filter(event, player) {
			if (event.name == "gameDraw") {
				return true;
			} else if (event.name.indexOf("lose") === 0) {
				if (event.type != "discard" || event.getlx === false || event.position !== ui.discardPile) {
					return false;
				}
			} else {
				const evtx = event.getParent();
				if (evtx.name !== "orderingDiscard") {
					return false;
				}
				const evt2 = evtx.relatedEvent || evtx.getParent();
				if (evt2.name != "useCard") {
					return false;
				}
			}
			const list = game
				.filterPlayer2(current => player != current)
				.reduce((listx, i) => {
					if (i._start_cards) {
						listx.addArray(i._start_cards);
					}
					return listx;
				}, []);
			return game.hasPlayer(current => {
				const cards = event.name == "cardsDiscard" ? event.cards.filterInD("d") : event.getl(current)?.cards2 || [];
				return cards.some(card => list.includes(card));
			});
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "gameDraw") {
				const me = player;
				const numx = trigger.num;
				trigger.num = function (player) {
					return player == me ? 0 : 1 + (typeof numx == "function" ? numx(player) : numx);
				};
			} else {
				await player.draw();
			}
		},
	},
	dcpinglu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasCard(card => card.hasGaintag("dcpinglu_mark"), "h")) {
				return false;
			}
			return game.hasPlayer(current => get.info("dcpinglu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player.inRange(target) && target.countGainableCards(player, "h");
		},
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const gains = [];
			for (const target of event.targets.sortBySeat()) {
				const cards = target.getCards("h", card => lib.filter.canBeGained(card, target, player));
				if (cards.length) {
					gains.push(cards.randomGet());
				}
			}
			if (!gains.length) {
				return;
			}
			player.addTempSkill(event.name + "_mark", "phaseUseAfter");
			const next = player.gain(gains, "giveAuto");
			next.gaintag.add(event.name + "_mark");
			await next;
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			mark: {
				mod: {
					aiOrder(player, card, num) {
						if (
							get.itemtype(card) == "card" &&
							card.hasGaintag("dcpinglu_mark") &&
							game.hasPlayer(current => {
								return player.inRange(current) && current.countGainableCards(player, "h") && get.attitude(player, current) < 0;
							})
						) {
							return num + 0.1;
						}
					},
				},
				charlotte: true,
				onremove: (player, skill) => player.removeGaintag(skill),
			},
		},
	},
};

export const translate = {
	yue_zhouyu: "乐周瑜",
	yue_zhouyu_prefix: "乐",
	dcguyin: "顾音",
	dcguyin_info: "锁定技。①你的初始手牌数为0，其他角色的初始手牌数+1。②其他角色的初始手牌因使用或弃置进入弃牌堆后，你摸一张牌。",
	dcpinglu: "平虏",
	dcpinglu_info: "出牌阶段，你可以获得攻击范围内所有其他角色各随机一张手牌。若如此做，直到这些牌离开你的手牌区，本技能此阶段失效。",
	"#dcguyin1": "曲有误，不可不顾。",
	"#dcguyin2": "兀音曳绕梁，愿君去芜存菁。",
	"#dcpinglu1": "惊涛卷千雪，如林敌舰今何存？",
	"#dcpinglu2": "羽扇摧樯橹，纶巾曳风流。",
	"#yue_zhouyu:die": "高山难觅流水意，曲终人散皆难违。",
};

export const characterTitle = {
	yue_zhouyu: "顾曲周郎",
};

export const rank = "a";

export const rarity = "legend";
