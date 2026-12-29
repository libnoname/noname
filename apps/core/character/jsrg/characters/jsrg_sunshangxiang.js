import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["jsrgguiji", "jsrgjiaohao"],
	},
};

export const skill = {
	//孙尚香
	jsrgguiji: {
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("jsrgguiji_used")) {
				return false;
			}
			return game.hasPlayer(current => lib.skill.jsrgguiji.filterTarget("keiki", player, current));
		},
		filterTarget(card, player, target) {
			return target.countCards("h") < player.countCards("h") && target.hasSex("male");
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.addSkill("jsrgguiji_swapback");
			player.markAuto("jsrgguiji_swapback", target);
			player.addTempSkill("jsrgguiji_used");
			await player.swapHandcards(target);
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					const val = player
						.getCards("h")
						.map(card => get.value(card))
						.reduce((a, b) => a + b, 0);
					const val2 = target
						.getCards("h")
						.map(card => get.value(card))
						.reduce((a, b) => a + b, 0);
					return val - val2;
				},
			},
		},
		subSkill: {
			used: { charlotte: true },
			swapback: {
				audio: "jsrgguiji",
				trigger: {
					global: ["phaseUseEnd", "dieAfter"],
				},
				filter(event, player) {
					return player.getStorage("jsrgguiji_swapback").includes(event.player);
				},
				charlotte: true,
				check(event, player) {
					return (
						player
							.getCards("h")
							.map(i => get.value(i))
							.reduce((p, c) => p + c, 0) <
						event.player
							.getCards("h")
							.map(i => get.value(i))
							.reduce((p, c) => p + c, 0) +
							4 * Math.random()
					);
				},
				async cost(event, trigger, player) {
					player.unmarkAuto("jsrgguiji_swapback", [trigger.player]);
					if (trigger.name !== "phaseUse") {
						event.result = { bool: false };
						return;
					}

					const result = await player
						.chooseBool({
							prompt: get.prompt("jsrgguiji_swapback", trigger.player),
							prompt2: "与其交换手牌。",
							ai() {
								return get.event().bool;
							},
						})
						.set("bool", lib.skill.jsrgguiji_swapback.check(trigger, player) > 0)
						.forResult();

					event.result = {
						bool: result.bool,
						targets: [trigger.player],
					};
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					await player.swapHandcards(trigger.player);
				},
				intro: {
					content: "$的下个出牌阶段结束时，你可以与其交换手牌",
				},
			},
		},
	},
	jsrgjiaohao: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return [1, 2, 3, 4, 5].some(i => player.countEmptySlot(i));
		},
		forced: true,
		locked: false,
		global: "jsrgjiaohao_g",
		async content(event, trigger, player) {
			const count = Math.ceil([1, 2, 3, 4, 5].map(i => player.countEmptySlot(i)).reduce((p, c) => p + c, 0) / 2);
			await player.gain({
				cards: lib.card.ying.getYing(count),
				animate: "gain2",
			});
		},
		subSkill: {
			g: {
				audio: "jsrgjiaohao",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					return game.hasPlayer(current => {
						if (current == player || !current.hasSkill("jsrgjiaohao")) {
							return false;
						}
						return player.hasCard(card => {
							return get.type(card) == "equip" && current.canEquip(card);
						});
					});
				},
				filterTarget(card, player, target) {
					if (target.isMin()) {
						return false;
					}
					return target != player && target.hasSkill("jsrgjiaohao") && target.canEquip(card);
				},
				selectTarget() {
					let num = game.countPlayer(current => {
						return current.hasSkill("jsrgjiaohao");
					});
					return num > 1 ? 1 : -1;
				},
				chessForceAll: true,
				filterCard(card) {
					return get.type(card) == "equip";
				},
				check(card) {
					let player = get.player();
					if (player.countCards("he", { subtype: get.subtype(card) }) > 1) {
						return 11 - get.equipValue(card);
					}
					return 6 - get.value(card);
				},
				prompt() {
					let list = game.filterPlayer(current => {
						return current.hasSkill("jsrgjiaohao");
					});
					return `将一张装备牌置于${get.translation(list)}${list.length > 1 ? "中的一人" : ""}的装备区`;
				},
				discard: false,
				lose: false,
				prepare(cards, player, targets) {
					player.$give(cards, targets[0], false);
				},
				async content(event, trigger, player) {
					await event.target.equip(event.cards[0]);
				},
				ai: {
					order: 10,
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
		},
	},
};

export const translate = {
	jsrg_sunshangxiang: "转孙尚香",
	jsrg_sunshangxiang_prefix: "转",
	jsrgguiji: "闺忌",
	jsrgguiji_info: "每回合限一次。出牌阶段，你可以与一名手牌数小于你的男性角色交换手牌。然后其下个出牌阶段结束时，你可以与其交换手牌。",
	jsrgjiaohao: "骄豪",
	jsrgjiaohao_info: "①其他角色的出牌阶段限一次。其可以将手牌中的一张装备牌置于你的装备区。②准备阶段，你获得X张【影】（X为你空置装备栏数的一半，向上取整）。",
};

export const characterTitle = {
	jsrg_sunshangxiang: "情断吴江",
};

export const rank = "d";

export const rarity = "rare";
