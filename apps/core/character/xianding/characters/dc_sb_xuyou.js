import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_xuyou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsbmoyou", "dcsbshiao"],
	},
};

export const skill = {
	//新杀谋许攸
	dcsbmoyou: {
		audio: 2,
		init(player, skill) {
			player.addSkill(`${skill}_count`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_count`);
		},
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return player.countMark("dcsbmoyou_count") >= 2;
		},
		check: () => true,
		async content(event, trigger, player) {
			player.clearMark(`${event.name}_count`, false);
			await player.draw(3);
			player.addTempSkill(`${event.name}_distance`);
			const getCards = suit => player.getDiscardableCards(player, "h", { suit: suit });
			const hasCards = suit => player.hasDiscardableCards(player, "h", { suit: suit });
			const suits = lib.suit.filter(suit => hasCards(suit));
			if (suits.length) {
				const choice = suits.slice().sort((a, b) => get.value(getCards(a)) - get.value(getCards(b)))[0];
				const result = await player
					.chooseControl({
						prompt: "谟猷：请弃置一种花色的所有手牌",
						controls: suits,
						ai() {
							return get.event().suit;
						},
					})
					.set("suit", choice)
					.forResult();
				if (result?.control) {
					const suit = result.control;
					const cards = getCards(suit);
					await player.discard(cards);
					if (
						!player
							.getCards("h")
							.map(card => get.type2(card))
							.containsAll("basic", "trick", "equip")
					) {
						player.addTempSkill(`${event.name}_basic`, { player: "dieAfter" });
						player.addTempSkill(`${event.name}_trick`, { player: "dieAfter" });
					}
				}
			}
		},
		subSkill: {
			count: {
				trigger: {
					player: "useCardAfter",
				},
				firstDo: true,
				charlotte: true,
				silent: true,
				filter(event, player) {
					return !event.skill || !event.skill.startsWith("dcsbmoyou");
				},
				async content(event, trigger, player) {
					player.addMark(event.name, 1, false);
				},
				intro: {
					content: "已使用$张牌",
				},
			},
			distance: {
				charlotte: true,
				mod: {
					targetInRange(card, player) {
						return true;
					},
				},
				mark: true,
				marktext: "距",
				intro: {
					content: "本回合使用牌无距离限制",
				},
			},
			basic: {
				mod: {
					cardUsable(card, player) {
						if (get.type(card) === "basic") {
							return Infinity;
						}
					},
				},
				trigger: {
					player: "useCard1",
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return get.type2(event.card) === "basic";
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
				mark: true,
				marktext: "基",
				intro: {
					content: "使用下一张基本牌无次数限制",
				},
			},
			trick: {
				charlotte: true,
				forced: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.type2(event.card) === "trick";
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					game.log(trigger.card, "不可被响应");
					trigger.directHit.addArray(game.players);
				},
				mark: true,
				marktext: "锦",
				intro: {
					content: "使用下一张锦囊牌不可响应",
				},
			},
		},
	},
	dcsbshiao: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["cardsDiscardAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			const discard = event.getd(player, "cards2").filter(card => get.type(card) !== "equip");
			if (!discard.length) {
				return false;
			}
			if (event.type === "discard") {
				return true;
			}
			return get.info("dcsbshiao").isDamaged(discard);
		},
		isDamaged(cards) {
			const damageCards = game.getAllGlobalHistory("changeHp", evt => evt.getParent()?.name === "damage" && evt.getParent().cards?.length).flatMap(evt => evt.getParent().cards);
			return damageCards.containsSome(...cards);
		},
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_draw`);
			const discard = trigger.getd(player, "cards2").filter(card => get.type(card) !== "equip");
			let num = player.getStorage(`${event.name}_draw`, 0);
			if (get.info(event.name).isDamaged(discard)) {
				game.log(player, "的摸牌数+1");
				num++;
			}
			if (trigger.type === "discard") {
				game.log(player, "的摸牌数-1");
				num--;
			}
			player.storage[`${event.name}_draw`] = num;
			player[num === 0 ? "unmarkSkill" : "markSkill"](`${event.name}_draw`);
		},
		subSkill: {
			draw: {
				audio: "dcsbshiao",
				init(player, skill) {
					player.storage[skill] = 0;
				},
				charlotte: true,
				onremove: true,
				forced: true,
				trigger: {
					player: "drawBegin",
				},
				filter(event, player) {
					return player.storage.dcsbshiao_draw !== 0;
				},
				async content(event, trigger, player) {
					trigger.num = Math.max(0, trigger.num + player.storage[event.name]);
				},
				intro: {
					content(storage, player) {
						return `本回合你摸牌时摸牌数${storage >= 0 ? `+${storage}` : storage}`;
					},
				},
			},
		},
	},
};

export const translate = {
	dc_sb_xuyou: "新杀谋许攸",
	dc_sb_xuyou_prefix: "新杀谋",
	dcsbmoyou: "谟猷",
	dcsbmoyou_info: "你每使用两张牌后，可以摸三张牌令本回合使用牌无距离限制，并选择一种花色弃置手牌中所有此花色的牌，若你的手牌未含有所有类型，则你下次使用基本牌无次数限制，下次使用锦囊牌不可响应。",
	dcsbshiao: "恃傲",
	dcsbshiao_info: "锁定技，你的非装备牌进入弃牌堆后，若此牌造成过伤害，本回合你摸牌时摸牌数+1：若此牌因弃置进入弃牌堆，本回合你摸牌时摸牌数-1。",
	"#dcsbmoyou1": "阿瞒依计而行，本初指日可缚。",
	"#dcsbmoyou2": "谋定而动，何人能阻？",
	"#dcsbshiao1": "高士不取圯下履，淮阴见我亦低眉！",
	"#dcsbshiao2": "留侯何在？履来！履来！",
	"#dc_sb_xuyou:die": "仲康！适才相戏耳！",
};

export const characterTitle = {
	dc_sb_xuyou: "智士濡足",
};
