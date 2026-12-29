import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_fanjiang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["tybianta", "tybenxiang", "tyxiezhan"],
	},
};

export const skill = {
	//范强张达
	tybianta: {
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return get.is.damageCard(event.card) && event.cards?.length;
		},
		marktext: "怨",
		intro: {
			name: "怨",
			content: "expansion",
			markcount: "expansion",
		},
		init(player, skill) {
			if (player.getExpansions("tyxingsha").length) {
				for (const card of player.getExpansions("tyxingsha")) {
					card.gaintag.remove("tyxingsha");
					card.gaintag.add(skill);
				}
				player.markSkill(skill);
			}
		},
		onremove(player, skill) {
			if (!_status.event.getParent("tyxiezhan", true)) {
				const cards = player.getExpansions(skill);
				if (cards.length) {
					player.loseToDiscardpile(skill);
				}
			}
		},
		async content(event, trigger, player) {
			const next = player.addToExpansion(trigger.cards, "gain2");
			next.gaintag.add("tybianta");
			await next;
		},
		group: "tybianta_jieshu",
		subSkill: {
			jieshu: {
				trigger: {
					player: "phaseJieshuBegin",
				},
				filter(event, player) {
					return player.getExpansions("tybianta").length;
				},
				prompt2: "依次使用或打出你所有的“怨”",
				async content(event, trigger, player) {
					player.addTempSkill("tybianta_use");
					while (player.getExpansions("tybianta").length) {
						const card = player.getExpansions("tybianta")[0];
						if (player.hasUseTarget(card)) {
							const result = await player.chooseUseTarget(card).forResult();
							if (!result.bool) {
								break;
							}
						} else {
							break;
						}
					}
					player.removeSkill("tybianta_use");
				},
			},
			use: {
				enable: ["chooseToUse", "chooseToRespond"],
				filter(event, player) {
					if (!event.tybianta) {
						return false;
					}
					const card = event.tybianta;
					return event.filterCard(card, player, event);
				},
				onChooseToUse(event) {
					if (game.online) {
						return;
					}
					const player = event.player;
					if (!player.getExpansions("tybianta").length) {
						event.set("tybianta", false);
					} else {
						event.set("tybianta", player.getExpansions("tybianta")[0]);
					}
				},
				onChooseToRespond(event) {
					if (game.online) {
						return;
					}
					const player = event.player;
					if (!player.getExpansions("tybianta").length) {
						event.set("tybianta", false);
					} else {
						event.set("tybianta", player.getExpansions("tybianta")[0]);
					}
				},
				filterCard(card, player) {
					return card === _status.event.tybianta;
				},
				selectCard: -1,
				position: "x",
				viewAs(cards, player) {
					const card = _status.event.tybianta;
					if (card) {
						return card;
					}
					return null;
				},
				prompt(event, player) {
					const card = _status.event.tybianta;
					return `是否使用${get.translation(card)}？`;
				},
				async precontent(event) {
					event.result.card = event.result.cards[0];
				},
				hiddenCard(player, name) {
					if (!player.getExpansions("tybianta").length) {
						return false;
					}
					return get.name(player.getExpansions("tybianta")[0], false) === name;
				},
				ai: {
					respondSha: true,
					respondShan: true,
					skillTagFilter(player, tag) {
						const name = tag.slice(7).toLowerCase();
						if (!player.getExpansions("tybianta").length) {
							return false;
						}
						return get.name(player.getExpansions("tybianta")[0], false) === name;
					},
				},
			},
		},
	},
	tybenxiang: {
		trigger: {
			source: "die",
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.name.slice(0, -5)), lib.filter.notMe, true)
				.set("ai", target => get.effect(target, { name: "draw" }, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(3);
		},
	},
	tyxiezhan: {
		audio: "juesheng",
		trigger: {
			player: ["phaseUseBegin", "enterGame"],
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		locked: true,
		async cost(event, trigger, player) {
			const list = get.nameList(player);
			let bool = trigger.name === "phaseUse";
			if (bool) {
				if (list.includes("ty_fanjiang")) {
					event.result = {
						bool: true,
						cost_data: "ty_zhangda",
					};
				} else if (list.includes("ty_zhangda")) {
					event.result = {
						bool: true,
						cost_data: "ty_fanjiang",
					};
				} else {
					bool = false;
				}
			}
			if (!bool) {
				const result = await player
					.chooseControl("范疆", "张达")
					.set("prompt", "协战：请变身")
					.set("ai", () => [0, 1].randomGet())
					.forResult();
				event.result = {
					bool: true,
					cost_data: result.control === "范疆" ? "ty_fanjiang" : "ty_zhangda",
				};
			}
		},
		async content(event, trigger, player) {
			let prename = player.name1;
			if (player.name2 && get.character(player.name2, 3).includes("tyxiezhan")) {
				prename = player.name2;
			}
			await player.reinitCharacter(prename, event.cost_data);
			await game.delay();
		},
	},
};

export const translate = {
	ty_fanjiang: "桃范疆",
	ty_fanjiang_prefix: "桃",
	tybianta: "鞭挞",
	tybianta_info: "每回合限一次，你成为伤害类牌的目标后，你可以将此牌置于你的武将牌上，称为“怨”。结束阶段，你可以依次使用所有“怨”。",
	tybenxiang: "奔降",
	tybenxiang_info: "锁定技，你杀死一名角色后，你令一名其他角色摸三张牌。",
	tyxiezhan: "协战",
	tyxiezhan_info: `锁定技，①游戏开始时，你选择${get.poptip({
		id: "character_ty_fanjiang",
		name: "范疆",
		type: "character",
		dialog: "characterDialog",
	})}或${get.poptip({
		id: "character_ty_zhangda",
		name: "张达",
		type: "character",
		dialog: "characterDialog",
	})}并变更武将牌。②出牌阶段开始时，你变更武将牌。`,
};

export const characterTitle = {
	ty_fanjiang: "有死无生",
};

export const rank = "b";

export const rarity = "rare";
