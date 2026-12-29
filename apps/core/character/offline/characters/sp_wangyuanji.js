import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_wangyuanji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["spfuluan", "spshude"],
		groupBorder: "jin",
	},
};

export const skill = {
	spshude: {
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return player.countCards("h") < player.maxHp;
		},
		async content(event, trigger, player) {
			await player.drawTo(player.maxHp);
		},
	},
	spfuluan: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.inRange(target);
		},
		selectCard: 3,
		position: "he",
		check(card) {
			return 5 - get.value(card);
		},
		complexCard: true,
		filterCard(card, player) {
			if (!ui.selected.cards.length) {
				return player.countCards("he", { suit: get.suit(card) }) > 2;
			}
			return get.suit(card) === get.suit(ui.selected.cards[0]);
		},
		async content(event, trigger, player) {
			await event.target.turnOver();
			await player.addTempSkill("spfuluan2");
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (target.isTurnedOver()) {
						return 2;
					}
					return -1;
				},
			},
		},
	},
	spfuluan2: {
		mod: {
			cardEnabled(card) {
				if (card.name === "sha") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	sp_wangyuanji: "SP王元姬",
	sp_wangyuanji_prefix: "SP",
	spfuluan: "扶乱",
	spfuluan_info: "出牌阶段限一次，你可以弃置三张花色相同的牌并选择攻击范围内的一名角色。若如此做，该角色翻面且你不能使用【杀】直到回合结束。",
	spshude: "淑德",
	spshude_info: "结束阶段开始时，你可以将手牌补至体力上限。",
};

export const characterTitle = {
	sp_wangyuanji: "文明皇后",
};

export const rank = "bp";

export const rarity = "rare";
