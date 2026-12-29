import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	kaisa: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["zhengfu"],
		names: "尤利乌斯|盖乌斯",
	},
};

export const skill = {
	//英文版特典武将凯撒
	zhengfu: {
		trigger: {
			player: "useCardToPlayered",
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		logTarget: "target",
		async cost(event, trigger, player) {
			const list = ["basic", "trick", "equip"].map(type => ["", "", `caoying_${type}`]);
			const result = await player
				.chooseButton([get.prompt2(event.skill, trigger.target), [list, "vcard"]])
				.set("ai", button => {
					const type = button.link[2].slice(8),
						{ player, target } = get.event();
					if (get.attitude(player, target) > 0) {
						return 0;
					}
					if (target.hasKnownCards(player, card => get.type2(card) == type)) {
						return Math.random();
					}
					return ["basic", "equip", "trick"].indexOf(type) + Math.random();
				})
				.set("target", trigger.target)
				.set("forceAuto", true)
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					targets: [trigger.target],
					cost_data: result.links[0][2].slice(8),
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: type,
			} = event;
			const result = await target
				.chooseCard("he", `交给${get.translation(player)}一张${get.translation(type)}牌，否则此【杀】不可被闪避`, card => {
					return get.type2(card) == get.event().type;
				})
				.set("ai", card => {
					const num = get.event().num;
					if (num == 0) {
						return 0;
					}
					if (card.name == "shan") {
						return num > 1 ? 2 : 0;
					}
					return 8 - get.value(card);
				})
				.set("num", target.countCards("h", "shan"))
				.set("type", type)
				.forResult();
			if (result.bool) {
				await target.give(result.cards, player);
			} else {
				trigger.getParent().directHit.add(target);
				await game.delayx();
			}
		},
	},
};

export const translate = {
	kaisa: "凯撒",
	zhengfu: "征服",
	zhengfu_info: "当你使用【杀】指定目标时，你可以选择一种牌的类别，然后除非目标角色交给你一种该类别的牌，否则其不能闪避此【杀】。",
};

export const characterTitle = {
	kaisa: "罗马大帝",
};

export const rank = "bp";

export const rarity = "epic";
