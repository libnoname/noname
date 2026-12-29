import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		maxHp: 4,
		skills: ["jyqibian", "jycailve"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	// 诸葛亮
	jyqibian: {
		trigger: { global: ["roundStart", "roundEnd"] },
		filter(event, player, name) {
			return name === "roundStart" || player.getExpansions("jyqibian").length;
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername === "roundEnd") {
				const cards = player.getExpansions(event.name);
				if (cards.length) {
					await player.loseToDiscardpile(cards);
				}
			} else {
				const next = player.addToExpansion(get.cards(7), "gain2");
				next.gaintag.add(event.name);
				await next;
			}
		},
		marktext: "才",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: { combo: "jycailve" },
	},
	jycailve: {
		hiddenCard(player, name) {
			return lib.inpile.includes(name) && player.getExpansions("jyqibian").some(card => get.name(card) === name);
		},
		enable: "chooseToUse",
		onChooseToUse(event) {
			if (!game.online && !event.jycailve_cards) {
				event.set("jycailve_cards", event.player.getExpansions("jyqibian"));
			}
		},
		filter(event, player) {
			if (!Array.isArray(event.jycailve_cards) || event.responded || event.jycailve) {
				return false;
			}
			return player.getExpansions("jyqibian").some(card => event.filterCard(card, player, event));
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("才辩", player.getExpansions("jyqibian"), "hidden");
			},
			filter(button, player) {
				const evt = get.event().getParent();
				return evt.filterCard(button.link, player, evt);
			},
			check(button) {
				const { link } = button;
				const player = get.player();
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				return player.getUseValue(link);
			},
			backup(links, player) {
				return {
					// filterCard: () => false,
					filterCard(card) {
						return card === lib.skill.jycailve_backup.card;
					},
					selectCard: -1,
					viewAs: links[0],
					card: links[0],
					position: "x",
					async precontent(event, trigger, player) {
						player.addTempSkill("jycailve_effect");
					},
				};
			},
			prompt(links, player) {
				return `才辩：是否使用${get.translation(links[0])}？`;
			},
		},
		ai: {
			combo: "jyqibian",
			order: 8,
			effect: {
				target(card, player, target, effect) {
					if (get.tag(card, "respondShan")) {
						return 0.7;
					}
					if (get.tag(card, "respondSha")) {
						return 0.7;
					}
				},
			},
			respondShan: true,
			respondSha: true,
			result: {
				player(player) {
					return get.event().dying ? get.attitude(player, get.event().dying) : 1;
				},
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				trigger: { global: "useCardToBegin" },
				filter(event, player) {
					const { target } = event;
					if (!target?.isIn()) {
						return false;
					}
					return event.skill === "jycailve_backup" && player.countDiscardableCards(target, "he");
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { target } = trigger;
					if (player.countDiscardableCards(target, "he")) {
						await target.discardPlayerCard(player, "he");
					}
				},
			},
		},
	},
};

export const translate = {
	jy_zhugeliang: "荆扬诸葛亮",
	jy_zhugeliang_prefix: "荆扬",
	jyqibian: "七辩",
	jyqibian_info: "锁定技。①每轮开始时，你将牌堆顶的七张牌置于武将牌上，称为“才”。②每轮结束时，你将所有“才”置入弃牌堆。",
	jycailve: "才略",
	jycailve_info: "当你需要使用或打出牌时，若“才”中有此牌，你可以使用或打出之，然后成为此牌目标的角色可以弃置你一张牌。",
};

export const characterTitle = {
	jy_zhugeliang: "隆中观局",
};

export const rank = "c";

export const rarity = "rare";
