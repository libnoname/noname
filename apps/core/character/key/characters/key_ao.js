import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_ao: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["ao_xishi", "ao_kuihun", "ao_shixin"],
		names: "空门|苍",
	},
};

export const skill = {
	//空门苍
	ao_xishi: {
		trigger: {
			player: ["useCard", "respond"],
			target: "useCardToTargeted",
		},
		forced: true,
		filter(event, player, name) {
			return (name == "useCard" || name == "respond" || event.player != player) && get.suit(event.card) == "diamond";
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	ao_kuihun: {
		trigger: { global: "dying" },
		logTarget: "player",
		line: "thunder",
		filter(event, player) {
			return player != event.player;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (!trigger.player.countCards("h")) {
				return;
			}
			const result = await player
				.chooseButton(["选择一张牌作为「蝶」", trigger.player.getCards("h")])
				.set("ai", button => {
					const val = get.buttonValue(button);
					if (get.attitude(_status.event.player, get.owner(button.link)) <= 0) {
						return 10 + val;
					}
					if (val <= 0) {
						return 20;
					}
					if (button.link.name == "tao" || button.link.name == "jiu") {
						return 0;
					}
					return 1 / val;
				})
				.forResult();
			if (result.bool) {
				player.addToExpansion(result.links, trigger.player, "give").set("log", false).gaintag.add("ao_diegui");
				game.log(result.links, "飞向了", player);
			}
		},
		locked: false,
		mod: {
			targetInRange(card, player) {
				const cardSuit = get.suit(card, false);
				const list = player.getExpansions("ao_diegui");
				for (let i = 0; i < list.length; i++) {
					if (cardSuit === "unsure" || get.suit(list[i], false) === cardSuit) {
						return true;
					}
				}
			},
			cardUsable(card, player) {
				const cardSuit = get.suit(card, false);
				const list = player.getExpansions("ao_diegui");
				for (let i = 0; i < list.length; i++) {
					if (cardSuit === "unsure" || get.suit(list[i], false) === cardSuit) {
						return Infinity;
					}
				}
			},
			maxHandcard(player, num) {
				return num + player.getExpansions("ao_diegui").length;
			},
		},
	},
	ao_shixin: {
		derivation: "ao_diegui",
		trigger: { player: "phaseZhunbeiBegin" },
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "key",
		filter(event, player) {
			let list = player.getExpansions("ao_diegui");
			let list2 = [];
			for (let i = 0; i < list.length; i++) {
				list2.add(get.suit(list[i], false));
			}
			return list2.length > 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.changeSkills(["ao_diegui"], ["ao_kuihun"]);
			await player.gainMaxHp();
			await player.recover();
		},
		ai: { combo: "ao_kuihun" },
	},
	ao_diegui: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getExpansions("ao_diegui").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("蝶归", player.getExpansions("ao_diegui"), "hidden");
			},
			backup(links, player) {
				return {
					card: links,
					filterCard() {
						return false;
					},
					selectCard: -1,
					filterTarget: true,
					delay: false,
					content: lib.skill.ao_diegui.contentx,
					line: "thunder",
					ai: {
						result: {
							target(player, target) {
								if (target != player && target.hasSkillTag("nogain")) {
									return 0;
								}
								let num = 1;
								if (target.isTurnedOver()) {
									num += 2;
								}
								if (target.isLinked()) {
									num += 0.5;
								}
								return num;
							},
						},
					},
				};
			},
			prompt(links, player) {
				return "选择一名角色，令其获得" + get.translation(links[0]) + "，摸两张牌并将武将牌复原。";
			},
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			await player.give(lib.skill.ao_diegui_backup.card, target, "visible");
			await target.draw(2);
			await target.link(false);
			await target.turnOver(false);
		},
		intro: {
			name: "七影蝶",
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			let cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: { order: 1, result: { player: 1 } },
	},
};

export const translate = {
	key_ao: "空门苍",
	ao_xishi: "习事",
	ao_xishi_info: "锁定技，当你使用或打出♦牌时，或其他角色使用♦牌指定你为目标后，你摸一张牌。",
	ao_kuihun: "窥魂",
	ao_kuihun_info: "其他角色进入濒死状态时，你可以摸一张牌，然后观看其手牌并将其中一张牌置于你的武将牌上，称为「蝶」。你使用与一张「蝶」花色相同的牌时无距离和次数限制。你的手牌上限+X（X为蝶数）。",
	ao_shixin: "释心",
	ao_shixin_info: `觉醒技，准备阶段，若你的「蝶」中包含至少三种花色，则你加1点体力上限并回复1点体力，失去${get.poptip("ao_kuihun")}并获得${get.poptip("ao_diegui")}。`,
	ao_diegui: "蝶归",
	ao_diegui_backup: "蝶归",
	ao_diegui_info: "出牌阶段限一次，你可以将一张「蝶」交给一名角色，该角色摸两张牌并复原武将牌。",
};

export const rank = "a";

export const rarity = "epic";
