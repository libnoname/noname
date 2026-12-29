import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbyingzi", "sbfanjian"],
	},
};

export const skill = {
	//周瑜
	sbyingzi: {
		audio: 2,
		audioname: ["sb_sunce"],
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		getNum(player) {
			return !player.isMinHandcard(true) + !player.isMinEquip(true) + !player.isMinHp(true);
		},
		filter(event, player) {
			return !event.numFixed && lib.skill.sbyingzi.getNum(player) > 0;
		},
		async content(event, trigger, player) {
			const num = lib.skill.sbyingzi.getNum(player);
			trigger.num += num;
			player.addTempSkill("sbyingzi_limit");
			player.addMark("sbyingzi_limit", num, false);
		},
		ai: {
			threaten: 2,
		},
		subSkill: {
			limit: {
				charlotte: true,
				forced: true,
				onremove: true,
				marktext: "英",
				intro: {
					content: "本回合手牌上限+#",
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("sbyingzi_limit");
					},
				},
			},
		},
	},
	sbfanjian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return !player.storage.sbfanjian_used?.locked && player.countCards("h") > 0 && game.hasPlayer(target => get.info("sbfanjian").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target !== player && !player.storage.sbfanjian_used?.targets.includes(target);
		},
		position: "h",
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			const player = get.player();
			if (ui.selected.cards.length >= 2 || ui.selected.cards.some(current => get.suit(current, player) === get.suit(card, player))) {
				return 0;
			}
			return 6 - get.value(card, player);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			// 先开始计数，目标濒死时使用刚收回的【桃】也计入本次进度。
			player.addTempSkill("sbfanjian_used", "phaseUseAfter");
			player.storage.sbfanjian_used ??= { targets: [] };
			const state = player.storage.sbfanjian_used;
			state.targets.add(target);
			state.locked = true;
			state.used = 0;
			state.need = cards.length;
			player.addTip("sbfanjian_used", `反间 0/${state.need}`);

			const suits = cards.map(card => get.suit(card, player)).toUniqued();
			await player.addToExpansion({
				cards,
				source: player,
				gaintag: ["sbfanjian"],
				animate: "giveAuto",
			});
			let index = 1;
			if (target.hasCards("h")) {
				const result = await target
					.chooseControl({
						prompt: `反间：${get.translation(player)}扣置了${get.cnNumber(cards.length)}张手牌，请选择一项`,
						choiceList: ["展示手牌并弃置所有与扣置牌花色相同的牌", "失去1点体力"],
						ai(event, target) {
							const loseHp = get.effect(target, { name: "losehp" }, event.player, target);
							if (target.hp <= 1 && loseHp < 0) {
								return 0;
							}
							const cards = target.getCards("he", card => lib.filter.cardDiscardable(card, target, "sbfanjian"));
							// 盲选时仅按扣置张数估计花色命中率。
							const probability = 1 - 0.75 ** event.cards.length;
							const loss = cards.reduce((sum, card) => sum + get.value(card, target), 0) * probability;
							return loseHp > -loss ? 1 : 0;
						},
					})
					.forResult();
				index = result.index;
			}

			const expansions = player.getExpansions("sbfanjian").filter(card => cards.includes(card));
			if (expansions.length) {
				await player.showCards(expansions, `${get.translation(player)}亮出了〖反间〗扣置的牌`);
				const gainCards = player.getExpansions("sbfanjian").filter(card => expansions.includes(card));
				if (gainCards.length) {
					await player.gain({ cards: gainCards, animate: "gain2" });
				}
			}
			if (index === 0) {
				if (target.hasCards("h")) {
					await target.showHandcards(`${get.translation(target)}响应〖反间〗展示了手牌`);
				}
				const toDiscard = target.getCards("he", card => suits.includes(get.suit(card, target)) && lib.filter.cardDiscardable(card, target, "sbfanjian"));
				if (toDiscard.length) {
					await target.discard({ cards: toDiscard });
				}
			} else {
				await target.loseHp();
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				filter(event, player) {
					return player.storage.sbfanjian_used?.locked && event.isPhaseUsing(player);
				},
				async content(event, trigger, player) {
					const state = player.storage.sbfanjian_used;
					state.used++;
					if (state.used >= state.need) {
						state.locked = false;
						player.removeTip("sbfanjian_used");
					} else {
						player.addTip("sbfanjian_used", `反间 ${state.used}/${state.need}`);
					}
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
			},
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					const loseHp = get.effect(target, { name: "losehp" }, player, target);
					return target.countCards("h") ? Math.max(loseHp, -target.countCards("he")) : loseHp;
				},
			},
		},
	},
};

export const translate = {
	sb_zhouyu_prefix: "谋",
	sb_zhouyu: "谋周瑜",
	sbyingzi: "英姿",
	sbyingzi_info: "锁定技，摸牌阶段，你以下每有一项不是全场唯一最低，你多摸一张牌，且本回合手牌上限+1：1.手牌数；2.装备区牌数；3.体力值。",
	sbfanjian: "反间",
	sbfanjian_info: "出牌阶段限一次，你可以扣置任意张手牌并选择一名其他角色，其选择一项，然后你亮出并获得这些牌：1.其展示手牌并弃置所有与这些牌花色相同的牌；2.其失去1点体力。当本阶段你使用等量张牌后，此技能可再次发动，但不能选择本阶段已经选择过的角色。",
	"#sbyingzi1": "交之总角，付之九州！",
	"#sbyingzi2": "定策分两治，纵马饮三江！",
	"#sbfanjian1": "若不念汝三世之功，今日定斩不赦！",
	"#sbfanjian2": "比之自内，不自失也！",
	"#sb_zhouyu:die": "瑜虽不惧曹军，但惧白驹过隙……",
};

export const characterTitle = {
	sb_zhouyu: "江淮之杰",
};

export const rank = "bm";

export const rarity = "junk";
