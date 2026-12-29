import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_peixiu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdzhitu"],
	},
};

export const skill = {
	//标裴秀
	stdzhitu: {
		enable: "chooseToUse",
		filter(event, player) {
			if (player.countCards("he") < 2) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[0] != "trick") {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2] }, "unsure"), player, event);
			}).length;
		},
		hiddenCard(player, name) {
			if (get.type(name) == "trick" && lib.inpile.includes(name) && player.countCards("he") > 1) {
				return true;
			}
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => info[0] == "trick");
				return ui.create.dialog("制图", [list, "vcard"]);
			},
			filter(button, player) {
				return get.event().getParent().filterCard({ name: button.link[2] }, player, get.event().getParent());
			},
			check(button) {
				const player = get.player();
				return player.getUseValue({ name: button.link[2] }) + 1;
			},
			backup(links, player) {
				return {
					audio: "fjzhitu",
					filterCard(card, player) {
						const selected = ui.selected.cards;
						if (!selected.length) {
							return true;
						}
						return get.number(card, player) + selected.reduce((sum, card) => sum + get.number(card, get.player()), 0) <= 13;
					},
					selectCard: [2, Infinity],
					filterOk() {
						const selected = ui.selected.cards;
						if (!selected.length) {
							return false;
						}
						return selected.reduce((sum, card) => sum + get.number(card, get.player()), 0) == 13;
					},
					ai1(card) {
						const player = get.player();
						const name = lib.skill.stdzhitu_backup.viewAs.name;
						if (ui.selected.cards.length > 1 || card.name == name) {
							return 0;
						}
						const sum = ui.selected.cards.reduce((sumx, cardx) => sumx + get.number(cardx, player), 0);
						if (sum + get.number(card, player) == 13) {
							return 7 - get.value(card);
						}
						return 6 - get.value(card);
					},
					position: "hes",
					popname: true,
					viewAs: { name: links[0][2] },
				};
			},
			prompt(links, player) {
				return "将至少两张点数和等于13的牌当作" + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	std_peixiu: "标裴秀",
	std_peixiu_prefix: "标",
	stdzhitu: "制图",
	stdzhitu_info: "你可以将至少两张点数之和等于13的牌当任意普通锦囊牌使用。",
};

export const characterTitle = {
	std_peixiu: "亲查精审",
};

export const rank = "bm";

export const rarity = "rare";
