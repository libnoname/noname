import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kengo: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["kengo_weishang", "kengo_guidui"],
		names: "宫泽|谦吾",
	},
};

export const skill = {
	//宫泽谦吾
	kengo_weishang: {
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha" && player.hasDisabledSlot(1)) {
					return num + 1;
				}
			},
			globalFrom(from, to, distance) {
				if (from.hasDisabledSlot(4)) {
					return distance - 1;
				}
			},
			globalTo(from, to, distance) {
				if (to.hasDisabledSlot(3)) {
					return distance + 1;
				}
			},
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			let list = ["equip1", "equip2", "equip3", "equip4", "equip5"];
			for (let i = 0; i < list.length; i++) {
				if (player.hasEnabledSlot(list[i]) && (!player.storage.kengo_guidui2 || !player.storage.kengo_guidui2.includes(list[i]))) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let list = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter(item => {
				return player.hasEnabledSlot(item) && (!player.storage.kengo_guidui2 || !player.storage.kengo_guidui2.includes(item));
			});
			const result = await player
				.chooseControl(list)
				.set("prompt", "请选择废除一个装备栏")
				.set("ai", () => {
					if (
						list.includes("equip1") &&
						player.hasEmptySlot("equip1") &&
						player.countCards("h", card => {
							return card.name == "sha" && player.getUseValue(card) > 0;
						})
					) {
						return "equip1";
					}
					if (list.includes("equip3") && player.hasEmptySlot("equip3")) {
						return "equip3";
					}
					if (list.includes("equip4") && player.hasEmptySlot("equip4")) {
						return "equip4";
					}
					if (list.includes("equip5") && player.hasEmptySlot("equip5")) {
						return "equip5";
					}
					if (list.includes("equip2") && player.hasEmptySlot("equip2")) {
						return "equip2";
					}
					return list.randomGet();
				})
				.forResult();
			await player.disableEquip(result.control);
			await player.draw(2);
		},
		group: ["kengo_weishang_sha", "kengo_weishang_shan"],
		ai: {
			order: 10,
			result: { player: 1 },
		},
	},
	kengo_weishang_sha: {
		trigger: { player: "useCardToPlayered" },
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" && player.hasDisabledSlot(1) && event.target.countCards("he") > 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			await trigger.target.chooseToDiscard("he", true);
		},
	},
	kengo_weishang_shan: {
		enable: ["chooseToUse", "chooseToRespond"],
		viewAs: { name: "shan" },
		filterCard: true,
		position: "hes",
		prompt: "将一张牌当做闪使用或打出",
		viewAsFilter(player) {
			return player.hasDisabledSlot(2) && player.countCards("hes") > 0;
		},
		check(card) {
			return 1 / Math.max(0.1, get.value(card));
		},
		ai: {
			respondShan: true,
			skillTagFilter(player) {
				return player.hasDisabledSlot(2) && player.countCards("he") > 0;
			},
		},
	},
	kengo_guidui: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.countDisabledSlot() > 0;
		},
		async content(event, trigger, player) {
			const list = [];
			for (const slot of [1, 2, 3, 4, 5]) {
				list.push(...Array(player.countDisabledSlot(slot)).fill("equip" + slot));
			}
			player.enableEquip(list);
			if (!player.storage.kengo_guidui2) {
				player.storage.kengo_guidui2 = [];
			}
			player.storage.kengo_guidui2.addArray(list);
		},
		ai: {
			combo: "kengo_weishang",
		},
	},
	kengo_guidui2: { onremove: true },
};

export const translate = {
	key_kengo: "宫泽谦吾",
	//卡牌花色的计算不受〖红颜〗等技能的影响
	kengo_weishang: "伪伤",
	kengo_weishang_sha: "伪伤",
	kengo_weishang_shan: "伪伤",
	kengo_weishang_info: "出牌阶段限一次，你可以废除一个装备栏并摸两张牌。若你的武器栏已废除，则你使用【杀】的次数上限+1，且当你使用【杀】指定目标后，目标角色弃置一张牌；若你的防具栏已废除，则你可以将一张牌当做【闪】使用或打出；若你的攻击/防御坐骑栏已废除，则你至其他角色的距离-1/其他角色至你的距离-1。",
	kengo_guidui: "归队",
	kengo_guidui_info: "锁定技，准备阶段，若你有已废除的装备栏，则你恢复这些装备栏，且本局游戏内发动【伪伤】时不能废除这些装备栏。",
};

export const rank = "bp";

export const rarity = "epic";
