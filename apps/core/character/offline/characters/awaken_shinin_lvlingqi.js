import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	awaken_shinin_lvlingqi: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["shinin_henghui", "shinin_moqi"],
		tempname: ["lvlingqi"],
		isUnseen: true,
	},
};

export const skill = {
	shinin_henghui: {
		trigger: {
			player: "transformCharacter",
		},
		filter(event, player) {
			if (!get.character(event.targetName, 3).includes("shinin_henghui")) {
				return false;
			}
			return player.countMark("lvlingqi_moli");
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton(
					[
						"恒辉：选择任意项并消耗等量魔力",
						[
							[
								["limit", "使用【杀】的次数和造成的伤害+1"],
								["range", "使用【杀】无距离限制且可选目标数+2"],
								["draw", "摸五张牌并弃置装备区里的所有牌"],
							],
							"textbutton",
						],
					],
					[1, Math.min(3, player.countMark("lvlingqi_moli"))]
				)
				.set("ai", () => 1)
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		locked: true,
		async content(event, trigger, player) {
			const { cost_data: list } = event;
			player.removeMark("lvlingqi_moli", list.length, false);
			game.log(player, `消耗了${list.length}点`, "<span style='color: #d69dc8ff'>魔力</span>");
			if (list.includes("limit")) {
				player.addSkill(`${event.name}_limit`);
			}
			if (list.includes("range")) {
				player.addSkill(`${event.name}_range`);
			}
			if (list.includes("draw")) {
				await player.draw(5);
				const cards = player.getDiscardableCards(player, "e");
				if (cards.length) {
					await player.modedDiscard(cards);
				}
			}
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_limit`);
			player.removeSkill(`${skill}_range`);
		},
		subSkill: {
			limit: {
				charlotte: true,
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return event.card?.name == "sha";
				},
				forced: true,
				async content(event, trigger, player) {
					let num = player.hasSkill("shinin_moqi_effect") ? 2 : 1;
					trigger.num += num;
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							let count = player.hasSkill("shinin_moqi_effect") ? 2 : 1;
							return num + count;
						}
					},
				},
			},
			range: {
				charlotte: true,
				mod: {
					targetInRange: () => true,
					selectTarget(card, player, range) {
						if (range[1] == -1 || get.name(card) != "sha") {
							return;
						}
						let info = lib.card[card.name];
						if (!info || info.notarget || info.selectTarget != 1) {
							return;
						}
						let num = player.hasSkill("shinin_moqi_effect") ? 4 : 2;
						range[1] += num;
					},
				},
			},
		},
	},
	shinin_moqi: {
		enable: "phaseUse",
		filter(event, player) {
			if (player.hasSkill("shinin_moqi_effect")) {
				return false;
			}
			return player.countMark("lvlingqi_moli") >= 3;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###魔契###" + get.skillInfoTranslation("shinin_moqi", null, false));
			},
			chooseControl(event, player) {
				let list = [],
					num = 3;
				while (num <= player.countMark("lvlingqi_moli")) {
					list.push(`${num}点`);
					num++;
				}
				return [...list, "cancel2"];
			},
			check() {
				return "cancel2";
			},
			backup(result, player) {
				return {
					audio: "shinin_moqi",
					index: result.index,
					skillAnimation: true,
					animationColor: "metal",
					async content(event, trigger, player) {
						const index = get.info(event.name).index + 1;
						player.removeMark("lvlingqi_moli", index, false);
						game.log(player, `消耗了${index}点`, "<span style='color: #d69dc8ff'>魔力</span>");
						const hp = player.getHp();
						if (hp > 0) {
							await player.loseHp(hp);
						}
						player.addSkill("shinin_moqi_effect");
						player.when("phaseJieshuBegin").step(async (event, trigger, player) => {
							const next = game.createEvent("transfromBack", false);
							next.player = player;
							next.skill = "lvlingqi_moli_transformBack";
							next.setContent(get.info("lvlingqi_moli_transformBack").cost);
							await next;
						});
					},
				};
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
			},
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_effect`);
		},
	},
};

export const translate = {
	awaken_shinin_lvlingqi: "闪耀战姬吕玲绮",
	awaken_shinin_lvlingqi_prefix: "闪耀战姬",
	shinin_henghui: "恒辉",
	shinin_henghui_info: "锁定技，你变身后，获得任意个效果并消耗等量魔力：1.使用【杀】的次数和造成的伤害+1；2.使用【杀】无距离限制且可选目标数+2；3.摸五张牌并弃置装备区里的所有牌。",
	shinin_moqi: "魔契",
	shinin_moqi_info: `每次变身限一次，出牌阶段，你可以消耗至少3点魔力并失去所有体力，然后令${get.poptip("shinin_henghui")}的所有数值翻倍。发动此技能后你保持变身状态直到结束阶段。`,
};

export const characterTitle = {
	awaken_shinin_lvlingqi: "闪耀战姬",
};

export const characterIntro = {
	awaken_shinin_lvlingqi: "吕玲绮的外表是五个姐妹中最成熟的一位，战斗时最为飒爽，为了获得胜利不择手段。其手持的魔法方天戟。可以链接来自于恶魔迪鲁达的力量，每一次使用。其心智都会受到侵蚀。",
};
