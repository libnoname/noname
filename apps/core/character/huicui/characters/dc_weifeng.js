import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_weifeng: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dchuozhong", "dczhuguo"],
	},
};

export const skill = {
	//魏讽
	dchuozhong: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filterCard: true,
		position: "h",
		check(card) {
			return 9 - get.value(card);
		},
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(p => p !== player && p.hasCards("he"));
		},
		filterTarget(card, player, target) {
			return player.inRange(target) && target !== player;
		},
		selectTarget: [1, Infinity],
		multiline: true,
		multitarget: true,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const {
				cards: [card],
				targets,
			} = event;
			const type = get.type2(card);
			await player.showCards(card, `${get.translation(player)}发动了〖惑众〗`);
			await game.doAsyncInOrder(targets, async target => {
				if (!game.hasPlayer(target2 => target2.hasCards("he"))) {
					return;
				}
				const result = await target
					.chooseCardTarget({
						prompt: `惑众：选择一项：1.获得另一名其他角色的一张牌；2.交给${get.translation(player)}一张牌（不选择卡牌即视为进行获得牌操作）`,
						filterCard: true,
						position: "he",
						selectCard: [0, 1],
						complexSelect: true,
						filterTarget(card2, player2, target2) {
							if (target2 === player2) return false;
							if (!ui.selected.cards?.length) {
								if (target2 === get.event().sourcex) {
									return false;
								}
								return target2.hasCards("he");
							}
							return target2 === get.event().sourcex;
						},
						forced: true,
						type,
						sourcex: player,
						ai1(card2) {
							const player2 = get.player();
							if (player2.countCards("he") < 3) {
								return 0;
							}
							if (get.type2(card2) === get.event().type) {
								return 6.5 - get.value(card2);
							}
							return 5 - get.value(card2);
						},
						ai2(target2) {
							const player2 = get.player();
							let att = get.attitude(player2, target2);
							if (ui.selected.cards?.length) {
								if (att < 0 && target2 === get.event().sourcex) {
									return 0;
								}
								if (target2.hasSkillTag("nogain")) {
									att /= 9;
								}
								return 4 - att;
							}
							return -att;
						},
					})
					.forResult();
				if (result?.targets?.length) {
					const { cards: cards2, targets: targets2 } = result;
					target.line(targets2);
					if (!cards2?.length) {
						await target.gainPlayerCard({
							target: targets2[0],
							position: "he",
							forced: true,
						});
					} else {
						await target.give(cards2, targets2[0]);
					}
				}
			});
			const otherPlayers = game.filterPlayer(p => p !== player);

			// 计算这些角色的最大手牌数（只计算手牌数，用于判断哪些角色需要弃牌）
			let maxHandCount = -1;
			const playersToDiscard = [];
			for (const p of otherPlayers) {
				let handNum = p.countCards("h"); // 只计算手牌数量（决定谁弃牌）
				if (handNum > maxHandCount) {
					maxHandCount = handNum;
					playersToDiscard.length = 1;
					playersToDiscard[0] = p;
				} else if (handNum === maxHandCount) {
					playersToDiscard.push(p);
				}
			}

			// 让这些角色依次弃置与展示牌类型相同的所有牌（包括手牌和装备区）
			await game.doAsyncInOrder(playersToDiscard, async target => {
				await target.showHandcards();
				const hs = target.getCards("he", card2 => get.type2(card2) === type);

				if (hs.length) {
					target.$throw(hs.length, 1e3);
					game.log(target, "将", `#y${get.cnNumber(hs.length)}张牌`, "置于牌堆顶");
					await target.lose({
						cards: hs,
						position: ui.cardPile,
						insert_card: true,
					});
				}
			});
		},
		ai: {
			order: 9,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
	dczhuguo: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsGotoPileAfter"],
		},
		usable: 3,
		filter(event, player, name, target) {
			if (event.name === "cardsGotoPile") {
				return true;
			}
			if (event.name === "lose") {
				if (event.position === ui.cardPile && event.getlx !== false && event.cards2.length) {
					return true;
				}
			}
			return game.hasPlayer(target2 => {
				return target2.hasHistory("lose", evt => evt.getParent() === event && evt.position === ui.cardPile && evt.cards2?.length);
			});
		},
		async content(event, trigger, player) {
			await player.draw(2, "bottom");
		},
	},
};

export const translate = {
	dc_weifeng: "新杀魏讽",
	dc_weifeng_prefix: "新杀",
	dchuozhong: "惑众",
	dchuozhong_info: "出牌阶段限两次，你可以展示一张手牌并选择攻击范围内任意名其他角色，这些角色依次选择一项：1.获得另一名其他角色的一张牌；2.交给你一张牌。全部结算后，手牌数最多的其他角色展示手牌并将所有与你展示牌类型相同的牌置于牌堆顶。",
	dczhuguo: "蛀国",
	dczhuguo_info: "锁定技，每回合限三次，牌堆牌数量增加后，你从牌堆底摸两张牌。",
	"#dchuozhong1": "杀贼之荣光，我魏讽，岂能独享！",
	"#dchuozhong2": "事败才叫造反，功成即是勤王！",
	"#dczhuguo1": "让邺城燃烧！让奸贼陨落！",
	"#dczhuguo2": "一声魏王，没了五十万枯骨！",
	"#dc_weifeng:die": "气死我了，气死我了！",
};

export const characterTitle = {
	dc_weifeng: "趁浪逐波",
};

export const rank = "bp";

export const rarity = "rare";
