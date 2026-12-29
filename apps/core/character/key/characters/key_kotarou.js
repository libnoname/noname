import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kotarou: {
		sex: "male",
		group: "key",
		hp: 3,
		skills: ["kotarou_rewrite", "kotarou_aurora"],
		names: "天王寺|瑚太朗",
	},
};

export const skill = {
	//天王寺瑚太朗
	kotarou_aurora: {
		trigger: {
			player: ["damageEnd", "loseHpEnd", "gainMaxHpEnd"],
		},
		forced: true,
		charlotte: true,
		filter(event, player) {
			return player.hasEnabledSlot(1);
		},
		async content(event, trigger, player) {
			if (player.hasEmptySlot(1)) {
				const card = get.cardPile2(card => {
					return get.subtype(card) == "equip1" && !get.cardtag(card, "gifts") && player.canUse(card, player);
				});
				if (card) {
					await player.chooseUseTarget(card, true);
				}
			} else {
				await player.chooseUseTarget("sha", true, false);
			}
		},
	},
	kotarou_rewrite: {
		enable: "phaseUse",
		charlotte: true,
		filter(event, player) {
			return !player.hasSkill("kotarou_rewrite_block");
		},
		async content(event, trigger, player) {
			player.getHistory("custom").push({ kotarou_rewrite: true });
			const controlResult = await player
				.chooseControl()
				.set("choiceList", ["视为使用一张本局游戏没有以此法使用过的基本牌或普通锦囊牌", "移动场上的一张牌", "增加1点体力上限并失去1点体力", "本回合内下一次造成的伤害+1", "本回合内下一次回复体力时，额外回复1点体力", "本回合内手牌上限和【杀】的使用次数+1 　　　　　　　　　　　　　　　　　　　　　　　　"])
				.set("ai", () => {
					let player = _status.event.player;
					if (player.hp > 2 && player.getUseValue({ name: "sha" }) > 0) {
						return 2;
					}
					return 0;
				})
				.forResult();
			const index = controlResult.index;
			if (index === 0) {
				let list = [];
				if (!player.storage.kotarou_rewrite) {
					player.storage.kotarou_rewrite = [];
				}
				for (const i of lib.inpile) {
					if (player.storage.kotarou_rewrite.includes(i)) {
						continue;
					}
					let type = get.type(i);
					if (type == "basic" || type == "trick") {
						list.push([type, "", i]);
					}
					if (i == "sha") {
						for (const j of lib.inpile_nature) {
							list.push([type, "", i, j]);
						}
					}
				}
				if (list.length) {
					const buttonResult = await player
						.chooseButton(["改写：视为使用一张基本牌或普通锦囊牌", [list, "vcard"]], true)
						.set("filterButton", button => {
							return player.hasUseTarget(
								{
									name: button.link[2],
									nature: button.link[3],
									isCard: true,
								},
								null,
								true
							);
						})
						.set("ai", button => {
							return player.getUseValue({
								name: button.link[2],
								nature: button.link[3],
								isCard: true,
							});
						})
						.forResult();
					if (buttonResult.bool) {
						player.storage.kotarou_rewrite.push(buttonResult.links[0][2]);
						player.chooseUseTarget(true, {
							name: buttonResult.links[0][2],
							nature: buttonResult.links[0][3],
							isCard: true,
						});
					}
				}
			} else {
				lib.skill.kotarou_rewrite.rewrites[index](player, event);
			}
			if (
				player.getHistory("custom", function (evt) {
					return evt && evt.kotarou_rewrite == true;
				}).length >= 3
			) {
				player.addTempSkill("kotarou_rewrite_block");
			}
		},
		onremove: true,
		rewrites: [
			function (player, event) {
				let list = [];
				if (!player.storage.kotarou_rewrite) {
					player.storage.kotarou_rewrite = [];
				}
				for (const i of lib.inpile) {
					if (player.storage.kotarou_rewrite.includes(i)) {
						continue;
					}
					let type = get.type(i);
					if (type == "basic" || type == "trick") {
						list.push([type, "", i]);
					}
					if (i == "sha") {
						for (const j of lib.inpile_nature) {
							list.push([type, "", i, j]);
						}
					}
				}
				if (list.length) {
					player
						.chooseButton(["改写：视为使用一张基本牌或普通锦囊牌", [list, "vcard"]], true)
						.set("filterButton", button => {
							return player.hasUseTarget(
								{
									name: button.link[2],
									nature: button.link[3],
									isCard: true,
								},
								null,
								true
							);
						})
						.set("ai", button => {
							return player.getUseValue({
								name: button.link[2],
								nature: button.link[3],
								isCard: true,
							});
						});
				} else {
					event._result = { bool: false };
				}
			},
			function (player, event) {
				player.moveCard(true);
			},
			function (player, event) {
				if (player.maxHp < 5) {
					player.gainMaxHp();
				}
				player.loseHp();
			},
			function (player, event) {
				player.addSkill("kotarou_rewrite_damage");
				player.addMark("kotarou_rewrite_damage", 1, false);
				game.log(player, "本回合下次造成的伤害", "#y+1");
			},
			function (player, event) {
				player.addSkill("kotarou_rewrite_recover");
				player.addMark("kotarou_rewrite_recover", 1, false);
				game.log(player, "本回合下次回复的体力", "#y+1");
			},
			function (player, event) {
				player.addSkill("kotarou_rewrite_sha");
				player.addMark("kotarou_rewrite_sha", 1, false);
				game.log(player, "本回合的手牌上限和使用【杀】的次数上限", "#y+1");
			},
		],
		ai: {
			order: 4,
			result: {
				player(player) {
					if (
						player.getHistory("custom", function (evt) {
							return evt && evt.kotarou_rewrite == true;
						}).length >= 2
					) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	kotarou_rewrite_damage: {
		onremove: true,
		trigger: { source: "damageBegin1" },
		forced: true,
		async content(event, trigger, player) {
			trigger.num += player.countMark("kotarou_rewrite_damage");
			player.removeSkill("kotarou_rewrite_damage");
		},
		charlotte: true,
		intro: { content: "下一次造成的伤害+#" },
	},
	kotarou_rewrite_recover: {
		onremove: true,
		trigger: { player: "recoverBegin" },
		forced: true,
		async content(event, trigger, player) {
			trigger.num += player.countMark("kotarou_rewrite_recover");
			player.removeSkill("kotarou_rewrite_recover");
		},
		charlotte: true,
		intro: { content: "下一次回复的体力+#" },
	},
	kotarou_rewrite_sha: {
		onremove: true,
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("kotarou_rewrite_sha");
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("kotarou_rewrite_sha");
				}
			},
		},
		charlotte: true,
		intro: { content: "手牌上限和出杀次数+#" },
	},
	kotarou_rewrite_block: {
		trigger: { player: "phaseEnd" },
		forced: true,
		charlotte: true,
		async content(event, trigger, player) {
			player.removeSkill("kotarou_rewrite");
			player.removeSkill("kotarou_aurora");
			if (player.maxHp > 3) {
				await player.loseMaxHp(player.maxHp - 3);
			}
		},
	},
};

export const translate = {
	key_kotarou: "天王寺瑚太朗",
	kotarou_aurora: "丝刃",
	kotarou_aurora_info: "异能技，当扣减体力或增加体力上限后，若你的装备区内：有武器牌，你视为使用一张【杀】；没有武器牌，你使用牌堆中的一张不为赠物的武器牌。",
	kotarou_aurora_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	kotarou_rewrite: "改写",
	kotarou_rewrite_damage: "改写",
	kotarou_rewrite_recover: "改写",
	kotarou_rewrite_sha: "改写",
	kotarou_rewrite_block: "改写",
	kotarou_rewrite_info: `异能技，出牌阶段，你可选择：①视为使用一张本局游戏没有以此法使用过的基本牌或普通锦囊牌；②移动场上的一张牌；③增加1点体力上限并失去1点体力（体力上限至多为5）；④下一次造成的伤害+1；⑤下一次回复的体力值+1；⑥本回合内的手牌上限和使用【杀】的使用次数+1。若你于本回合内发动过此技能的次数超过两次，则你令此技能失效，且于回合结束后将体力上限降至3点，失去${get.poptip("kotarou_aurora")}和此技能。`,
	kotarou_rewrite_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "a";

export const rarity = "legend";
