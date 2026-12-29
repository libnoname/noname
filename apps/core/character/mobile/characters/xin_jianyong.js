import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_jianyong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinqiaoshui", "xinjyzongshi"],
	},
};

export const skill = {
	//新简雍
	xinqiaoshui: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				player.addTempSkill("xinqiaoshui_target", "phaseUseEnd");
			} else {
				player.addTempSkill("qiaoshui2", "phaseUseEnd");
			}
		},
		subSkill: {
			target: {
				audio: "xinqiaoshui",
				inherit: "qiaoshui3",
				sourceSkill: "xinqiaoshui",
			},
		},
		ai: {
			order(item, player) {
				if (
					player.countCards("h", function (card) {
						return player.hasValueTarget(card);
					})
				) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					if (
						player.countCards("h", function (card) {
							return player.hasValueTarget(card);
						})
					) {
						if (player.hasSkill("xinqiaoshui_target")) {
							return 0;
						}
						var nd = !player.needsToDiscard();
						if (
							player.hasCard(function (card) {
								if (get.position(card) != "h") {
									return false;
								}
								var val = get.value(card);
								if (nd && val < 0) {
									return true;
								}
								if (val <= 5) {
									return card.number >= 12;
								}
								if (val <= 6) {
									return card.number >= 13;
								}
								return false;
							})
						) {
							return -1;
						}
						return 0;
					}
					return -1;
				},
			},
		},
	},
	xinjyzongshi: {
		audio: 2,
		trigger: {
			global: ["chooseToCompareAfter", "compareMultipleAfter"],
		},
		filter(event, player) {
			if (event.preserve) {
				return false;
			}
			if (event.compareMultiple) {
				return false;
			}
			if (event.compareMeanwhile) {
				const index = [...event.targets, event.player].indexOf(player);
				return index >= 0;
			}
			return [event.player, event.target].some(current => current == player);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			let str = '<div class="text center">牌堆顶';
			const cards = get.cards(1, true);
			if (trigger.name == "chooseToCompare" && trigger.compareMeanwhile) {
				const result = trigger.result;
				const list = [[result.num1[0], result.player]];
				list.addArray(
					result.num2.map(function (card, i) {
						return [card, result.targets[i]];
					})
				);
				list.sort(function (a, b) {
					return a[0] - b[0];
				});
				if (list[0][0] < list[1][0] && get.position(list[0][1], true) == "o") {
					str += "/拼点牌";
					cards.push(list[0][1]);
				}
			} else {
				if (player == trigger.player) {
					if (trigger.num1 > trigger.num2 && get.position(trigger.card2, true) == "o") {
						str += "/拼点牌";
						cards.push(trigger.card2);
					} else if (trigger.num1 < trigger.num2 && get.position(trigger.card1, true) == "o") {
						str += "/拼点牌";
						cards.push(trigger.card1);
					}
				} else {
					if (trigger.num1 < trigger.num2 && get.position(trigger.card1, true) == "o") {
						str += "/拼点牌";
						cards.push(trigger.card1);
					} else if (trigger.num1 > trigger.num2 && get.position(trigger.card2, true) == "o") {
						str += "/拼点牌";
						cards.push(trigger.card2);
					}
				}
			}
			str += "</div>";
			const result = await player.chooseButton(["纵适：选择要获得的牌", str, cards]).set("ai", get.buttonValue).forResult();
			if (result.bool) {
				const draw = result.links[0] == cards[0];
				game.log(player, "获得了", draw ? "牌堆顶的一张牌" : result.links);
				await player.gain(result.links, draw ? "draw" : "gain2").set("log", false);
				/*if (!draw) {
					cards[0].fix();
					ui.cardPile.insertBefore(cards[0], ui.cardPile.firstChild);
					game.updateRoundNumber();
				}*/
			}
		},
	},
};

export const translate = {
	xin_jianyong: "手杀界简雍",
	xin_jianyong_prefix: "手杀界",
	xinqiaoshui: "巧说",
	xinqiaoshui_info: "出牌阶段限一次，你可以和一名其他角色拼点。若你赢，则你本阶段内使用下一张基本牌或普通锦囊牌时，可以为此牌增加或减少一个目标。若你没赢，你本阶段内不能使用锦囊牌。",
	xinjyzongshi: "纵适",
	xinjyzongshi_info: "当你拼点后，你观看牌堆顶的一张牌，然后可以选择一项：获得此牌，或获得两张拼点牌中点数较小的一张。",
	"#xinqiaoshui1": "此事听我一言，定有分明之理。",
	"#xinqiaoshui2": "今日之事，听我一言便是。",
	"#xinjyzongshi1": "空拘小节，难成大事。",
	"#xinjyzongshi2": "繁文缛节，不过是缚人之物。",
	"#xin_jianyong:die": "行事无矩，为人所恶矣……",
};

export const characterTitle = {
	xin_jianyong: "悠游风议",
};

export const rank = "bp";

export const rarity = "epic";
