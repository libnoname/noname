import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_pangdegong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdlingjian", "stdmingshi"],
	},
};

export const skill = {
	//标庞德公
	stdlingjian: {
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return player.getHistory("useCard", evt => evt.card?.name == "sha").indexOf(event) == 0 && !player.hasHistory("sourceDamage", evt => evt.card && evt.getParent("useCard") === event) && player.hasSkill("stdmingshi", null, false, false) && player.awakenedSkills.includes("stdmingshi");
		},
		forced: true,
		async content(event, trigger, player) {
			player.restoreSkill("stdmingshi");
			player.popup("明识");
			game.log(player, "恢复了技能", "#g【明识】");
		},
		ai: { combo: "stdmingshi" },
	},
	stdmingshi: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog(`###明识###请选择一项`);
				dialog.add([
					[
						["draw", "摸两张牌"],
						["recover", "回复1点体力"],
						["damage", "对一名角色造成1点伤害"],
						["move", "移动场上的一张牌"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button) {
				const player = get.player();
				const { link } = button;
				if (link == "recover") {
					return player.isDamaged();
				}
				if (link == "move") {
					return player.canMoveCard();
				}
				return true;
			},
			check(button) {
				const player = get.player();
				const { link } = button;
				if (link == "recover") {
					return get.recoverEffect(player, player, player);
				}
				if (link == "draw") {
					return get.effect(player, { name: "wuzhong" }, player, player);
				}
				if (link == "damage") {
					return game
						.filterPlayer()
						.map(target => get.damageEffect(target, player, player))
						.sort((a, b) => b - a)[0];
				}
				if (button.link == "move") {
					return 2;
				}
				return 0;
			},
			backup(links, player) {
				return {
					link: links[0],
					delay: false,
					async content(event, trigger, player) {
						player.awakenSkill("stdmingshi");
						const { link } = get.info(event.name);
						switch (link) {
							case "draw":
								await player.draw(2);
								break;
							case "recover":
								if (player.isDamaged()) {
									await player.recover();
								}
								break;
							case "damage": {
								const result = await player
									.chooseTarget(`明识：对一名角色造成1点伤害`, true)
									.set("ai", target => {
										const player = get.player();
										return get.damageEffect(target, player, player);
									})
									.forResult();
								if (result?.targets?.length) {
									player.line(result.targets);
									await result.targets[0].damage();
								}
								break;
							}
							case "move":
								if (player.canMoveCard()) {
									await player.moveCard(true);
								}
								break;
						}
					},
				};
			},
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		subSkill: { backup: {} },
	},
};

export const translate = {
	std_pangdegong: "标庞德公",
	std_pangdegong_prefix: "标",
	stdlingjian: "令荐",
	stdlingjian_info: `锁定技，当你每回合首次使用【杀】结算结束后，若此牌未造成伤害，你重置${get.poptip("stdmingshi")}。`,
	stdmingshi: "明识",
	stdmingshi_info: "限定技，出牌阶段，你可选择一项：①摸两张牌；②回复1点体力；③对一名角色造成1点伤害；④移动场上的一张牌。",
};

export const characterTitle = {
	std_pangdegong: "以德服人",
};

export const rank = "bm";

export const rarity = "rare";
