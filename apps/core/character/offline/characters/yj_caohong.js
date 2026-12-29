import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["yjlifeng"],
	},
};

export const skill = {
	//用间beta曹洪
	yjlifeng: {
		enable: "phaseUse",
		usable: 1,
		locked: false,
		filter(event, player) {
			for (const card of ui.discardPile.childNodes) {
				if (get.type(card) === "equip") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const cards = Array.from(ui.discardPile.childNodes).filter(card => get.type(card) === "equip");
			const result = await player
				.chooseButton({
					createDialog: ["厉锋：获得一张装备牌", cards],
					forced: cards.length > 0,
					ai: get.buttonValue,
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const card = result.links[0];
			await player.gain({
				cards: [card],
				animate: "gain2",
			});
		},
		ai: {
			order: 10,
			result: { player: 1 },
			effect: {
				target(card, player, target) {
					if (card && get.type(card) === "equip" && _status.event.skill === "_gifting") {
						return 0;
					}
				},
			},
		},
		mod: {
			cardGiftable(card, player) {
				return get.type(card) === "equip";
			},
		},
	},
};

export const translate = {
	yj_caohong: "用间曹洪",
	yj_caohong_prefix: "用间",
	yjlifeng: "厉锋",
	yjlifeng_info: "①出牌阶段限一次。你可以获得弃牌堆里的一张装备牌。②你发动〖赠予〗可以选择手牌区里的装备牌或装备区里的牌。",
};

export const characterTitle = {
	yj_caohong: "转战四方",
};

export const rank = "bm";

export const rarity = "junk";
