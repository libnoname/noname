import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_le_caopi: {
		sex: "male",
		group: "wei",
		hp: 2,
		maxHp: 4,
		skills: ["olweidai", "olliangzi"],
	},
};

export const skill = {
	//乐曹丕
	olweidai: {
		audio: 2,
		forced: true,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return event.player.group == "wei" && event.targets?.includes(player);
		},
		async content(event, trigger, player) {
			await player.gainMaxHp();
			if (player.isMaxMaxHp()) {
				const num = player.maxHp - player.getHp();
				if (num > 0) {
					await player.loseMaxHp(num);
					await player.draw({ num });
					if (num >= game.players.length && game.hasPlayer(current => current.group !== "wei")) {
						const result = await player
							.chooseTarget({
								prompt: "魏代：将一名角色的势力变更为魏",
								forced: true,
								filterTarget(card, player, target) {
									return target.group !== "wei";
								},
								ai(target) {
									return 1 + Math.random();
								},
							})
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							player.line(target);
							await target.changeGroup("wei");
						}
					}
				}
			}
		},
	},
	olliangzi: {
		audio: 2,
		forced: true,
		mod: {
			cardEnabled(card, player) {
				if (get.name(card) === "jiu") {
					return;
				}
				const hs = player.getCards("he", card => get.type(card) == "equip");
				if (get.type(card) == "equip" && "cards" in card && Array.isArray(card.cards) && card.cards.containsSome(...hs)) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (get.name(card) === "jiu") {
					return;
				}
				const hs = player.getCards("he", card => get.type(card) == "equip");
				if (get.type(card) == "equip" && "cards" in card && Array.isArray(card.cards) && card.cards.containsSome(...hs)) {
					return false;
				}
			},
		},
		enable: "chooseToUse",
		filterCard(card) {
			return get.type(card) == "equip";
		},
		viewAsFilter(player) {
			return player.countCards("he", card => get.type(card) == "equip") > 0;
		},
		viewAs: {
			name: "jiu",
		},
		position: "he",
		prompt: "将一张装备牌当做【酒】使用",
		check(card) {
			return 114514 - get.value(card);
		},
		ai: {
			order: 8,
			result: {
				player: 1,
			},
		},
		group: "olliangzi_use",
		subSkill: {
			use: {
				forced: true,
				audio: "olliangzi",
				trigger: { player: "useCard" },
				filter(event, player) {
					if (get.name(event.card) !== "jiu") {
						return false;
					}
					const index = player.getHistory("useCard", evt => get.name(evt.card) == "jiu").indexOf(event);
					const num = game.countPlayer(current => current.group === "wei");
					return index < num && event.addCount !== false;
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = trigger.player.getStat("card"),
						name = trigger.card.name;
					if (typeof stat[name] == "number" && stat[name] > 0) {
						stat[name]--;
					}
				},
			},
		},
	},
};

export const translate = {
	ol_le_caopi: "OL乐曹丕",
	ol_le_caopi_prefix: "OL乐",
	olweidai: "魏代",
	olweidai_info: "锁定技，当魏势力角色对你使用牌后，你加1点体力上限，然后若你的体力上限为全场最大，你将体力上限调整至体力值并摸减少体力上限张牌；若摸牌数大于等于存活角色数，你令一名角色变更势力为魏。",
	olliangzi: "梁姿",
	olliangzi_info: "锁定技，你的装备牌只能当【酒】使用。你每回合使用前X张【酒】无次数限制（X为魏势力角色数）。",
	"#olweidai1": "今受汉禅，自为魏真祖！",
	"#olweidai2": "朕没篡汉，这是魏代，大魏代！",
	"#olliangzi1": "葡萄美酒甘于鞠，真定御梨大若拳！",
	"#olliangzi2": "天资文藻，朕岂非梁姿？",
	"#ol_le_caopi:die": "哪有八十，哪有，我就四十！",
};

export const characterTitle = {
	ol_le_caopi: "大胃袋",
};

export const rank = "bm";

export const rarity = "rare";
