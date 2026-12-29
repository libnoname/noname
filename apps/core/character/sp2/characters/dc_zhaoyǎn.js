import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhaoyǎn: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcfuning", "dcbingji"],
	},
};

export const skill = {
	//赵俨
	dcfuning: {
		audio: 2,
		trigger: { player: "useCard" },
		prompt2(event, player) {
			const num = 1 + player.getHistory("useSkill", evt => evt.skill === "dcfuning").length;
			return `摸两张牌，然后弃置${get.cnNumber(num)}张牌`;
		},
		check(event, player) {
			return player.getHistory("useSkill", evt => evt.skill === "dcfuning").length < 2;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const num = player.getHistory("useSkill", evt => evt.skill === "dcfuning").length;
			await player.chooseToDiscard({ position: "he", forced: true, selectCard: num });
		},
	},
	dcbingji: {
		mod: {
			cardUsable(card, player, num) {
				if (card.storage?.dcbingji) {
					return Infinity;
				}
			},
			cardEnabled(card, player) {
				if (card.storage?.dcbingji) {
					return true;
				}
			},
		},
		locked: false,
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const hs = player.getCards("h");
			const suits = player.getStorage("dcbingji_used");
			if (!hs.length) {
				return false;
			}
			const suit = get.suit(hs[0], player);
			if (suit === "none" || suits.includes(suit)) {
				return false;
			}
			for (const card of hs.slice(1)) {
				if (get.suit(card, player) !== suit) {
					return false;
				}
			}
			return true;
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("秉纪", [["sha", "tao"], "vcard"], "hidden");
			},
			filter(button, player) {
				return lib.filter.cardEnabled(
					{
						name: button.link[2],
						isCard: true,
						storage: { dcbingji: true },
					},
					player,
					"forceEnable"
				);
			},
			check(button) {
				const card = {
					name: button.link[2],
					isCard: true,
					storage: { dcbingji: true },
				};
				const player = _status.event.player;
				const targets = game.filterPlayer(target => {
					if (player === target) {
						return false;
					}
					return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
				});
				return Math.max(...targets.map(target => get.effect(target, card, player, player)));
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						isCard: true,
						storage: { dcbingji: true },
					},
					filterCard: () => false,
					selectCard: -1,
					filterTarget(card, player, target) {
						if (!card) {
							card = get.card();
						}
						if (player === target) {
							return false;
						}
						return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
					},
					selectTarget: 1,
					ignoreMod: true,
					filterOk: () => true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("dcbingji");
						const hs = player.getCards("h");
						event.getParent().addCount = false;
						await player.showCards(hs, `${get.translation(player)}发动了【秉纪】`);
						player.markAuto("dcbingji_used", [get.suit(hs[0], player)]);
						player.addTempSkill("dcbingji_used");
					},
				};
			},
			prompt(links, player) {
				return `请选择【${get.translation(links[0][2])}】的目标`;
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	dc_zhaoyǎn: "赵俨",
	dcfuning: "抚宁",
	dcfuning_info: `当你使用牌时，你可以摸两张牌，然后弃置X张牌（X为你本回合内发动过此技能的次数）。`,
	dcbingji: "秉纪",
	dcbingji_info: "出牌阶段每种花色各限一次。若你有手牌且这些牌的花色均相同，则你可以展示手牌，然后选择一名其他角色，视为对其使用一张【杀】或【桃】（有距离限制）。",
	"#dcfuning1": "为国效力，不可逞一时之气。",
	"#dcfuning2": "诸将和睦，方为国家之幸。",
	"#dcbingji1": "权其轻重，而后施令。",
	"#dcbingji2": "罪而后赦，以立恩威。",
	"#dc_zhaoyǎn:die": "背信食言，当有此劫……",
};

export const characterTitle = {
	dc_zhaoyǎn: "扬历干功",
};

export const rank = "am";

export const rarity = "rare";
