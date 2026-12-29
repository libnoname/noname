import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shiori: {
		sex: "female",
		group: "key",
		hp: 2,
		maxHp: 3,
		skills: ["shiori_huijuan"],
		names: "美坂|栞",
	},
};

export const skill = {
	//美坂栞
	shiori_huijuan: {
		trigger: { global: "phaseJieshuBegin" },
		locked: true,
		filter(event, player) {
			return (
				event.player != player &&
				event.player.getHistory("useCard", function (evt) {
					return (
						evt.isPhaseUsing() &&
						["basic", "trick"].includes(get.type(evt.card)) &&
						player.hasUseTarget({
							name: evt.card.name,
							nature: evt.card.nature,
							isCard: true,
						})
					);
				}).length > 0
			);
		},
		async cost(event, trigger, player) {
			const list = [];
			trigger.player.getHistory("useCard", function (evt) {
				if (!evt.isPhaseUsing() || !["basic", "trick"].includes(get.type(evt.card))) {
					return;
				}
				if (evt.card.name == "sha" && evt.card.nature) {
					list.add("sha:" + evt.card.nature);
				} else {
					list.add(evt.card.name);
				}
			});
			for (let i = 0; i < list.length; i++) {
				if (list[i].indexOf("sha:") == 0) {
					list[i] = ["基本", "", "sha", list[i].slice(4)];
				} else {
					list[i] = [get.type(list[i]), "", list[i]];
				}
			}
			const result = await player
				.chooseButton([get.prompt(event.skill), [list, "vcard"]])
				.set("filterButton", button => {
					return player.hasUseTarget({
						name: button.link[2],
						nature: button.link[3],
						isCard: true,
					});
				})
				.set("ai", button => {
					return player.getUseValue({
						name: button.link[2],
						nature: button.link[3],
						isCard: true,
					});
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: {
						card: {
							name: result.links[0][2],
							nature: result.links[0][3],
							isCard: true,
						},
					},
				};
			}
		},
		async content(event, trigger, player) {
			player.chooseUseTarget(true, event.cost_data.card);
			player.getStat("skill").shiori_huijuan = 1;
		},
		group: "shiori_huijuan_discard",
	},
	shiori_huijuan_discard: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			let num = 0;
			let stat = player.stat;
			for (let i = stat.length - 2; i--; i >= 0) {
				if (stat[i].isMe) {
					break;
				}
				if (stat[i].skill && stat[i].skill.shiori_huijuan) {
					num++;
				}
			}
			return num >= Math.max(2, game.countPlayer() / 2);
		},
		forced: true,
		async content(event, trigger, player) {
			let result;
			if (player.countDiscardableCards(player, "ej")) {
				result = await player
					.discardPlayerCard(player, "ej")
					.set("ai", button => {
						let card = button.link;
						let player = _status.event.player;
						if (get.position(card) == "j") {
							return 7 + Math.random();
						}
						return 4 + player.needsToDiscard() - get.value(card);
					})
					.forResult();
			} else {
				result = { bool: false };
			}
			if (!result.bool) {
				player.skip("phaseUse");
			}
		},
	},
};

export const translate = {
	key_shiori: "美坂栞",
	shiori_huijuan: "绘卷",
	shiori_huijuan_discard: "绘卷",
	shiori_huijuan_info: "锁定技，其他角色的结束阶段开始时，你可以视为使用一张该角色本回合出牌阶段内使用过的基本牌或普通锦囊牌。准备阶段开始时，若你自上个回合起以此法使用的牌数不小于X，则你选择一项：①弃置装备区或判定区内的一张牌。②跳过本回合的出牌阶段。（X为场上玩家数的一半且至少为2）",
};

export const rank = "a";

export const rarity = "epic";
