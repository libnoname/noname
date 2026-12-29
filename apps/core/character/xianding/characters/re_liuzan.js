import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_liuzan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["refenyin", "liji"],
	},
};

export const skill = {
	//新岩泽(划掉)留赞
	refenyin: {
		audio: 2,
		audioname: ["wufan"],
		trigger: { global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"] },
		forced: true,
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			const cards = event.getd();
			if (!cards.length) {
				return false;
			}
			const list = [];
			let num = cards.length;
			for (let i = 0; i < cards.length; i++) {
				const card = cards[i];
				list.add(get.suit(card, false));
			}
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name !== "lose" && evt.name !== "cardsDiscard") {
					return false;
				}
				if (evt.name === "lose" && evt.position !== ui.discardPile) {
					return false;
				}
				if (evt === event || evt.getParent() === event) {
					return false;
				}
				num += evt.cards.length;
				for (let i = 0; i < evt.cards.length; i++) {
					const card = evt.cards[i];
					list.remove(get.suit(card, evt.cards2 && evt.cards2.includes(card) ? evt.player : false));
				}
			});
			player.storage.refenyin_mark2 = num;
			return list.length > 0;
		},
		async content(event, trigger, player) {
			const list = [];
			const list2 = [];
			const cards = trigger.getd();
			for (let i = 0; i < cards.length; i++) {
				const card = cards[i];
				const suit = get.suit(card, false);
				list.add(suit);
				list2.add(suit);
			}
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name !== "lose" && evt.name !== "cardsDiscard") {
					return false;
				}
				if (evt.name === "lose" && evt.position !== ui.discardPile) {
					return false;
				}
				if (evt === trigger || evt.getParent() === trigger) {
					return false;
				}
				for (let i = 0; i < evt.cards.length; i++) {
					const card = evt.cards[i];
					const suit = get.suit(card, false);
					list.remove(suit);
					list2.add(suit);
				}
			});
			list2.sort();
			player.draw(list.length);
			player.storage.refenyin_mark = list2;
			player.addTempSkill("refenyin_mark");
			player.markSkill("refenyin_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove(player) {
					delete player.storage.refenyin_mark;
					delete player.storage.refenyin_mark2;
				},
				intro: {
					content(s, p) {
						let str = "本回合已经进入过弃牌堆的卡牌的花色：";
						for (let i = 0; i < s.length; i++) {
							str += get.translation(s[i]);
						}
						str += "<br>本回合进入过弃牌堆的牌数：";
						str += p.storage.refenyin_mark2;
						return str;
					},
				},
			},
		},
	},
	liji: {
		enable: "phaseUse",
		usable(skill, player) {
			return get.event().liji_num;
		},
		audio: 2,
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			let num = 0;
			const evt2 = event.getParent();
			if (!evt2.liji_all) {
				evt2.liji_all = game.players.length > 4 ? 8 : 4;
			}
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name === "cardsDiscard" || (evt.name === "lose" && evt.position === ui.discardPile)) {
					num += evt.cards.length;
				}
			});
			event.set("liji_num", Math.floor(num / evt2.liji_all));
		},
		filterCard: true,
		position: "he",
		check(card) {
			const val = get.value(card);
			if (!_status.event.player.getStorage("refenyin_mark").includes(get.suit(card))) {
				return 12 - val;
			}
			return 8 - val;
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			await event.target.damage("nocard");
		},
		ai: {
			order: 1,
			result: {
				target: -1.5,
			},
			tag: {
				damage: 1,
			},
		},
	},
};

export const translate = {
	re_liuzan: "留赞",
	refenyin: "奋音",
	refenyin_info: "锁定技，你的回合内，当一张牌进入弃牌堆后，若本回合内没有过与此牌花色相同的卡牌进入过弃牌堆，则你摸一张牌。",
	liji: "力激",
	liji_info: "出牌阶段限X次，你可以弃置一张牌并对一名其他角色造成1点伤害（X为本回合内进入过弃牌堆的卡牌数除以8，若当前回合开始时存活角色数小于5则改为除以4，向下取整）。",
	"#refenyin1": "斗志高歌，士气昂扬！",
	"#refenyin2": "抗音而歌，左右应之！",
	"#liji1": "破敌搴旗，未尝负败！",
	"#liji2": "鸷猛壮烈，万人不敌！",
	"#re_liuzan:die": "若因病困此，命矣……",
};

export const characterTitle = {
	re_liuzan: "啸天亢声",
};

export const rank = "b";

export const rarity = "rare";
