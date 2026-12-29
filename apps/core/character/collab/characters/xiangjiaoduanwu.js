import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiangjiaoduanwu: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["xuyuan", "xiaomian"],
		names: "耄|耋",
	},
};

export const skill = {
	//香蕉端午
	xiaomian: {
		trigger: { player: "useCard" },
		filter(event, player) {
			const suit = get.suit(event.card);
			/*if (!lib.suit.includes(suit)) {
				return false;
			}*/
			return player.countCards("e", { suit: suit }) > 0;
		},
		check: () => true,
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card);
			const num = player.countCards("e", { suit: suit });
			if (!num) {
				return;
			}
			await player.draw(num);
			await player.chooseToDiscard(true, "e");
		},
	},
	xuyuan: {
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt2(event.skill), [lib.suit.map(i => [i, get.translation(i)]), "tdnodes"], [Array.from({ length: 5 }).map((val, i) => [`equip${i + 1}`, get.translation(`equip${i + 1}`)]), "tdnodes"]], 2)
				.set("filterButton", button => {
					const { buttons } = ui.selected;
					if (!buttons?.length) {
						return true;
					}
					return lib.suit.includes(button.link) != lib.suit.includes(buttons[0].link);
				})
				.set("ai", button => Math.random())
				.forResult();
			if (result?.bool && result.links?.length) {
				const { links } = result;
				if (!lib.suit.includes(links[0])) {
					links.reverse();
				}
				event.result = {
					bool: true,
					cost_data: links,
				};
			}
		},
		async content(event, trigger, player) {
			const {
				cost_data: [suit, subtype],
			} = event;
			const card = get.cardPile2(card => {
				return get.suit(card) == suit && get.subtype(card) == subtype && player.canEquip(card, true);
			}, "random");
			if (card) {
				player.chat("Happy Happy Happy");
				await player.equip(card);
			} else {
				player.chat("呜呜呜...");
			}
		},
	},
};

export const translate = {
	xiangjiaoduanwu: "香蕉端午",
	xuyuan: "许愿",
	xuyuan_info: "出牌阶段开始时，你可选择一个花色和一个装备的副类别，然后从牌堆中随机将一张满足要求的装备牌置入你的装备区。",
	xiaomian: "笑面",
	xiaomian_info: "当你使用牌时，可以摸X张牌(X为你装备区里与此牌花色相同的牌数）。若如此做，你弃置装备区里的一张牌。",
};

export const characterTitle = {
	xiangjiaoduanwu: "南北绿豆",
};

export const rank = "b";

export const rarity = "rare";
