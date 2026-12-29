import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_xushu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdwuyan", "stdjujian"],
		groupBorder: "wei",
	},
};

export const skill = {
	//徐庶
	stdwuyan: {
		audio: "wuyan",
		trigger: {
			player: "useCard",
		},
		forced: true,
		filter(event, player) {
			if (!event.cards || event.cards.length != 1 || get.type2(event.cards[0]) != "trick") {
				return false;
			}
			return event.card.name == "wuxie";
		},
		async content(_) {},
		mod: {
			cardname(card, player) {
				let info = lib.card[card.name];
				if (info && ["trick", "delay"].includes(info.type)) {
					return "wuxie";
				}
			},
		},
	},
	stdjujian: {
		audio: "jujian",
		trigger: { player: "useCardAfter" },
		usable: 1,
		filter(event, player) {
			return event.cards && event.cards.length && event.card.name == "wuxie";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return target.getUseValue(_status.event.getTrigger().cards[0]) * get.attitude(player, target);
				})
				.forResult();
			event.result.cards = trigger.cards;
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(event.cards, "gain2");
		},
	},
	//牢彭羕
	stdxiaofan: {
		audio: "olxiaofan",
		trigger: {
			player: "useCardAfter",
		},
		forced: true,
		filter(event, player) {
			const num = Math.min(3, lib.skill.olxiaofan.getNum(player)),
				pos = "jeh".slice(0, num);
			return num > 0 && player.countCards(pos);
		},
		async content(event, trigger, player) {
			const num = Math.min(3, lib.skill.olxiaofan.getNum(player)),
				pos = "jeh".slice(0, num);
			let index = 0;
			while (index < num) {
				const posi = pos[index];
				const hs = player.countCards(posi);
				if (hs > 0) {
					await player.chooseToDiscard(hs, posi, true);
				}
				index++;
			}
		},
		ai: {
			effect: {
				player_use(card, player) {
					if (get.type(card) == "equip") {
						return [0, -5];
					}
				},
			},
			neg: true,
		},
	},
	stdtuishi: {
		audio: "oltuishi",
		mod: {
			wuxieJudgeEnabled: () => false,
			wuxieEnabled: () => false,
			cardEnabled: card => {
				if (card.name == "wuxie") {
					return false;
				}
			},
			aiValue: (player, card, val) => {
				if (card.name == "wuxie") {
					return 0;
				}
				var num = get.number(card);
				if (typeof get.strNumber(num, false) === "string") {
					return 0;
				}
			},
			aiUseful: (player, card, val) => {
				if (card.name == "wuxie") {
					return 0;
				}
				var num = get.number(card);
				if (typeof get.strNumber(num, false) === "string") {
					return 0;
				}
			},
			aiOrder: (player, card, order) => {
				var num = get.number(card);
				if (typeof get.strNumber(num, false) === "string") {
					return 0;
				}
				return order;
			},
		},
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return typeof get.strNumber(get.number(event.card), false) === "string";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.targets.length = 0;
			trigger.all_excluded = true;
			game.log(trigger.card, "被无效了");
		},
	},
};

export const translate = {
	std_xushu: "标徐庶",
	std_xushu_prefix: "标",
	stdxiaofan: "嚣翻",
	stdxiaofan_info: "锁定技，当你使用牌结算结束后，你弃置你前X个区域内的牌：1.判定区 2.装备区 3.手牌区（X为你本回合使用牌的类型数）。",
	stdtuishi: "侻失",
	stdtuishi_info: "锁定技，你不能使用【无懈可击】，你使用的字母牌无效。",
	stdwuyan: "无言",
	stdwuyan_info: "锁定技，你的锦囊牌均视为【无懈可击】。",
	stdjujian: "举荐",
	stdjujian_info: "每回合限一次，你的【无懈可击】结算结束后可以交给一名其他角色。",
};

export const characterTitle = {
	std_xushu: "离客暮雨",
};

export const rank = "am";

export const rarity = "epic";
