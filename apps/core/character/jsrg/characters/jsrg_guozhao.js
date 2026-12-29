import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_guozhao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["jsrgpianchong", "jsrgzunwei"],
		dieAudios: ["guozhao"],
	},
};

export const skill = {
	//郭照
	jsrgpianchong: {
		audio: "pianchong",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getHistory("lose").length;
		},
		frequent: true,
		async content(event, trigger, player) {
			const result = await player.judge().forResult();
			let num = 0;
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name != "cardsDiscard") {
					if (evt.name != "lose" || evt.position != ui.discardPile) {
						return false;
					}
				}
				num += evt.cards.filter(i => get.color(i, false) == result.color).length;
			});
			if (num > 0) {
				await player.draw(num);
			}
		},
	},
	jsrgzunwei: {
		audio: "zunwei",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const storage = player.getStorage("jsrgzunwei");
			return (
				storage.length < 3 &&
				game.hasPlayer(current => {
					return (player.isDamaged() && current.getHp() > player.getHp() && !storage.includes(2)) || (current.countCards("h") > player.countCards("h") && !storage.includes(0)) || (current.countCards("e") > player.countCards("e") && !storage.includes(1));
				})
			);
		},
		chooseButton: {
			dialog(event, player) {
				const list = ["选择手牌数大于你的一名角色", "选择装备数大于你的一名角色", "选择体力值大于你的一名角色"];
				const choiceList = ui.create.dialog("尊位：请选择一项", "forcebutton", "hidden");
				choiceList.add([
					list.map((item, i) => {
						if (player.getStorage("jsrgzunwei").includes(i)) {
							item = `<span style="text-decoration: line-through;">${item}</span>`;
						}
						return [i, item];
					}),
					"textbutton",
				]);
				return choiceList;
			},
			filter(button) {
				const player = get.player();
				if (player.getStorage("jsrgzunwei").includes(button.link)) {
					return false;
				}
				if (button.link == 2) {
					if (!player.isDamaged()) {
						return false;
					}
					return game.hasPlayer(current => {
						return current.getHp() > player.getHp();
					});
				}
				if (button.link == 0) {
					return game.hasPlayer(current => {
						return current.countCards("h") > player.countCards("h");
					});
				}
				if (button.link == 1) {
					return game.hasPlayer(current => {
						return current.countCards("e") > player.countCards("e");
					});
				}
			},
			backup(links) {
				const next = get.copy(lib.skill.jsrgzunwei.backups[links[0]]);
				next.audio = "zunwei";
				next.filterCard = function () {
					return false;
				};
				next.selectCard = -1;
				return next;
			},
			check(button) {
				const player = get.player();
				switch (button.link) {
					case 2: {
						const target = game.findPlayer(function (current) {
							return current.isMaxHp();
						});
						return (Math.min(target.hp, player.maxHp) - player.hp) * 2;
					}
					case 0: {
						const target = game.findPlayer(function (current) {
							return current.isMaxHandcard();
						});
						return Math.min(5, target.countCards("h") - player.countCards("h")) * 0.8;
					}
					case 1: {
						const target = game.findPlayer(function (current) {
							return current.isMaxEquip();
						});
						return (target.countCards("e") - player.countCards("e")) * 1.4;
					}
				}
			},
			prompt(links) {
				return ["选择一名手牌数大于你的其他角色，将手牌数摸至与其相同（至多摸五张）", "选择一名装备区内牌数大于你的其他角色，将其装备区里的牌移至你的装备区，直到你装备数不小于其", "选择一名体力值大于你的其他角色，将体力值回复至与其相同"][links[0]];
			},
		},
		backups: [
			{
				filterTarget(card, player, target) {
					return target.countCards("h") > player.countCards("h");
				},
				async content(event, trigger, player) {
					await player.draw(Math.min(5, event.target.countCards("h") - player.countCards("h")));
					if (!player.storage.jsrgzunwei) {
						player.storage.jsrgzunwei = [];
					}
					player.storage.jsrgzunwei.add(0);
				},
				ai: {
					order: 10,
					result: {
						player(player, target) {
							return Math.min(5, target.countCards("h") - player.countCards("h"));
						},
					},
				},
			},
			{
				filterTarget(card, player, target) {
					return target.countCards("e") > player.countCards("e");
				},
				async content(event, trigger, player) {
					if (!player.storage.jsrgzunwei) {
						player.storage.jsrgzunwei = [];
					}
					player.storage.jsrgzunwei.add(1);
					const target = event.target;
					do {
						if (
							!target.countCards("e", card => {
								return player.canEquip(card);
							})
						) {
							break;
						}
						const { bool, links } = await player
							.chooseButton([`尊位：将${get.translation(target)}的一张装备牌移至你的区域内`, target.getCards("e")], true)
							.set("filterButton", button => {
								return get.player().canEquip(button.link);
							})
							.set("ai", get.buttonValue)
							.forResult();
						if (bool) {
							target.$give(links[0], player, false);
							await player.equip(links[0]);
						}
					} while (player.countCards("e") < target.countCards("e"));
				},
				ai: {
					order: 10,
					result: {
						target(player, target) {
							return player.countCards("e") - target.countCards("e");
						},
					},
				},
			},
			{
				filterTarget(card, player, target) {
					if (player.isHealthy()) {
						return false;
					}
					return target.hp > player.hp;
				},
				async content(event, trigger, player) {
					await player.recover(event.target.hp - player.hp);
					if (!player.storage.jsrgzunwei) {
						player.storage.jsrgzunwei = [];
					}
					player.storage.jsrgzunwei.add(2);
				},
				ai: {
					order: 10,
					result: {
						player(player, target) {
							return Math.min(target.hp, player.maxHp) - player.hp;
						},
					},
				},
			},
		],
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	jsrg_guozhao: "合郭照",
	jsrg_guozhao_prefix: "合",
	jsrgpianchong: "偏宠",
	jsrgpianchong_info: "一名角色的结束阶段，若你于此回合内失去过牌，你可以判定。若结果为红色/黑色，你摸此回合进入弃牌堆的红色/黑色牌数量的牌。",
	jsrgzunwei: "尊位",
	jsrgzunwei_info: "出牌阶段限一次。你可以选择一名其他角色并选择执行一项，然后移除该选项：1.将手牌数摸至与该角色相同（最多摸五张）；2.将其装备牌移至你的装备区，直到你装备区的牌数不少于其；3.将体力值回复至与该角色相同。",
};

export const characterTitle = {
	jsrg_guozhao: "碧海青天",
};

export const rank = "am";

export const rarity = "epic";
