import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_hucheer: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twshenxing", "twdaoji"],
		dieAudios: ["hucheer"],
	},
};

export const skill = {
	twshenxing: {
		mod: {
			globalFrom(player, target, distance) {
				var es = player.getCards("e", function (card) {
					return !ui.selected.cards.includes(card);
				});
				for (var i of es) {
					var type = get.subtype(i);
					if (type == "equip3" || type == "equip4" || type == "equip6") {
						return distance;
					}
				}
				return distance - 1;
			},
			maxHandcard(player, distance) {
				var es = player.getCards("e", function (card) {
					return !ui.selected.cards.includes(card);
				});
				for (var i of es) {
					var type = get.subtype(i);
					if (type == "equip3" || type == "equip4" || type == "equip6") {
						return distance;
					}
				}
				return distance + 1;
			},
		},
	},
	twdaoji: {
		audio: "daoji",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(lib.skill.twdaoji.filterCard, "he");
		},
		filterCard(card) {
			return get.type(card) !== "basic";
		},
		position: "he",
		filterTarget(card, player, target) {
			return target !== player && player.inRange(target) && target.hasCard(card => lib.filter.canBeGained(card, target, player), "he");
		},
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player
				.gainPlayerCard({
					target,
					position: "he",
					forced: true,
				})
				.forResult();
			if (result.bool && result.cards && result.cards.length === 1) {
				const card = result.cards[0];
				if (player.getCards("h").includes(card)) {
					const type = get.type(card);
					if (type === "basic") {
						await player.draw();
					} else if (type === "equip") {
						if (player.hasUseTarget(card)) {
							await player
								.chooseUseTarget({
									card,
									nopopup: true,
									forced: true,
								})
								.forResult();
						}
						await target.damage({ nocard: true });
					}
				}
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					var eff = get.effect(target, { name: "shunshou_copy2" }, player, target);
					if (target.countCards("e") > 0) {
						eff += get.damageEffect(target, player, target);
					}
					return eff;
				},
			},
		},
	},
};

export const translate = {
	tw_hucheer: "TW胡车儿",
	tw_hucheer_prefix: "TW",
	twshenxing: "神行",
	twshenxing_info: "锁定技，若你的装备区内没有坐骑牌，则你至其他角色的距离-1且手牌上限+1。",
	twdaoji: "盗戟",
	twdaoji_info: "出牌阶段限一次，你可以弃置一张非基本牌并选择一名攻击范围内的角色，获得其一张牌。若你以此法得到的牌为：基本牌，你摸一张牌；装备牌，你使用此牌并对其造成1点伤害。",
};

export const characterTitle = {
	tw_hucheer: "扬尘卷沙",
};

export const rank = "bp";

export const rarity = "epic";
