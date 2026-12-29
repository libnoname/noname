import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kaori: {
		sex: "female",
		group: "key",
		hp: 3,
		maxHp: 4,
		skills: ["kaori_siyuan"],
		names: "美坂|香里",
	},
};

export const skill = {
	//美坂香里
	kaori_siyuan: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he", lib.skill.kaori_siyuan.filterCard);
		},
		filterCard(card) {
			return ["equip", "delay"].includes(get.type(card));
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			card = ui.selected.cards[0];
			if (get.type(card) == "delay") {
				return target.canAddJudge({ name: get.name(card, player) });
			}
			return target.canEquip(card);
		},
		discard: false,
		lose: false,
		prepare: "give",
		async content(event, trigger, player) {
			const { cards, target } = event;
			const card = cards[0];
			if (get.type(card) == "equip") {
				await target.equip(card);
			} else {
				await target.addJudge(get.name(card, player), [card]);
			}

			const list = [];
			for (const i of lib.inpile) {
				const type = get.type(i);
				if (type == "basic" || type == "trick") {
					list.push([type, "", i]);
				}
				if (i == "sha") {
					for (const j of lib.inpile_nature) {
						list.push([type, "", i, j]);
					}
				}
			}

			const result = await player
				.chooseButton(["是否视为使用一张基本牌或普通锦囊牌？", [list, "vcard"]])
				.set("filterButton", button =>
					player.hasUseTarget({
						name: button.link[2],
						nature: button.link[3],
						isCard: true,
					})
				)
				.set("ai", button =>
					player.getUseValue({
						name: button.link[2],
						nature: button.link[3],
						isCard: true,
					})
				)
				.forResult();

			if (result.bool) {
				await player.chooseUseTarget(true, {
					name: result.links[0][2],
					nature: result.links[0][3],
					isCard: true,
				});
			}
		},
		ai: {
			basic: {
				order: 10,
			},
			result: {
				target(player, target) {
					let card = ui.selected.cards[0];
					if (card) {
						return get.effect(target, card, target, target);
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	key_kaori: "美坂香里",
	kaori_siyuan: "思愿",
	kaori_siyuan_info: "出牌阶段，你可以将一张装备牌或延时锦囊牌置于一名其他角色的装备区内，然后可以视为使用一张基本牌或普通锦囊牌。",
};

export const rank = "b";

export const rarity = "epic";
