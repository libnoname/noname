import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	strong_caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["strongduanti", "stronglianwu", "olchengxiang"],
	},
};

export const skill = {
	//健美圈冲儿
	strongduanti: {
		audio: 2,
		trigger: {
			player: ["chengxiangShowBegin", "drawAfter"],
		},
		filter(event, player) {
			if (event.name == "draw") {
				return true;
			}
			return player.isMaxHp() || player.isMinHp();
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "draw") {
				await player.damage("nosource");
			} else {
				if (!trigger.showCards) {
					trigger.showCards = [];
				}
				if (player.isMaxHp()) {
					let card = get.cardPile2(card => {
						return get.subtype(card) == "equip1" || get.is.damageCard(card);
					});
					if (card) {
						trigger.showCards.add(card);
						await game.cardsGotoOrdering(card).set("relatedEvent", trigger);
					}
				}
				if (player.isMinHp()) {
					let card = get.cardPile2(card => {
						return card.name == "tao" || card.name == "jiu";
					});
					if (card) {
						trigger.showCards.add(card);
						await game.cardsGotoOrdering(card).set("relatedEvent", trigger);
					}
				}
			}
		},
		derivation: "olchengxiang",
		ai: {
			halfneg: true,
		},
	},
	stronglianwu: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.card?.name != "sha" || event.targets.length != 1) {
				return false;
			}
			if (!event.target.countCards("he")) {
				return false;
			}
			return event.player.getEquips(1).length || event.getParent().jiu;
		},
		async cost(event, trigger, player) {
			let num = 0;
			if (trigger.player.getEquips(1).length) {
				num++;
			}
			if (trigger.getParent().jiu) {
				num++;
			}
			event.result = await trigger.player
				.choosePlayerCard(get.prompt2(event.skill, trigger.target, trigger.player), [1, num], "he", trigger.target)
				.set("ai", button => {
					let val = get.buttonValue(button);
					if (get.attitude(_status.event.player, get.owner(button.link)) > 0) {
						return -val;
					}
					return val;
				})
				.forResult();
			event.result.targets = [trigger[player == trigger.player ? "target" : "player"]];
		},
		async content(event, trigger, player) {
			await trigger.target.modedDiscard(event.cards, trigger.player);
		},
	},
};

export const translate = {
	strong_caochong: "曹冲",
	strong_caochong_ab: "冲儿",
	strongduanti: "锻体",
	strongduanti_info: `锁定技。①你从牌堆摸牌后，受到1点无来源伤害。②当你发动${get.poptip("olchengxiang")}时，若你的体力值为全场最低，必定亮出一张【桃】或【酒】；若你的体力值为全场最高，必定亮出一张伤害牌或武器牌。`,
	strongduanti_append: "<span class='text' style='font-family: yuanli'>我要验牌！</span>",
	stronglianwu: "练武",
	stronglianwu_info: "你使用【杀】指定唯一目标或成为【杀】的唯一目标后，使用者每满足一项便可弃置目标角色的一张牌：1.装备了武器牌；2.此【杀】受到了【酒】的影响。",
	"#strongduanti1": "饭前蹲一蹲，膂力破万均。",
	"#strongduanti2": "饭后练一练，称象不打颤。",
	"#stronglianwu1": "爱笑的人，运气都不会差！",
	"#stronglianwu2": "这是，爱笑的大哥哥！",
	"#strong_caochong:die": "哎呀！闪到腰了……",
	"#olchengxiang_strong_caochong1": "大象，大象，你过来呀。",
	"#olchengxiang_strong_caochong2": "那我问你，象重几何？",
};

export const characterTitle = {
	strong_caochong: "端阳撼象",
};

export const rank = "ap";

export const rarity = "legend";
