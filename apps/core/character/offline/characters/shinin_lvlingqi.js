import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shinin_lvlingqi: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["guowu", "zhuangrong", "lvlingqi_moli"],
		tempname: ["lvlingqi"],
		dieAudios: ["lvlingqi"],
	},
};

export const skill = {
	//吕玲绮
	lvlingqi_moli: {
		transformSkill: true,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
			source: "damageBegin1",
		},
		markimage: "image/card/magic.png",
		intro: {
			name: "魔力·吕玲绮",
			content(storage, player) {
				return `当前魔力：${storage}/5`;
			},
		},
		getIndex(event, player) {
			if (event.name == "damage") {
				return event.num;
			}
			return 1;
		},
		filter(event, player, name) {
			if (player.countMark("lvlingqi_moli") >= 5) {
				return false;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = 1;
			if (num > 0) {
				player.addMark(event.name, num, false);
				game.log(player, "获得了", num, "点", "<span style='color: #d69dc8ff'>魔力</span>");
			}
		},
		derivation: ["shinin_henghui", "shinin_moqi"],
		group: "lvlingqi_moli_transform",
		subSkill: {
			transform: {
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (get.nameList(player).every(name => !get.character(name, 3).includes("lvlingqi_moli"))) {
						return false;
					}
					if (player.countMark("lvlingqi_moli") < 5) {
						return false;
					}
					return true;
				},
				skillAnimation: true,
				animationColor: "key",
				prompt2: "变身为闪耀战姬",
				async content(event, trigger, player) {
					const skill = "lvlingqi_moli";
					const cards = player.getDiscardableCards(player, "j");
					if (cards.length) {
						await player.modedDiscard(cards);
					}
					const name = get.nameList(player).find(name => get.character(name, 3).includes(skill));
					if (!name) {
						return;
					}
					const str = lib.translate[`${skill}_append`] || "";
					if (str.length) {
						player.chat(str);
					}
					const infox = player.getStorage(event.name, {}),
						targetName = infox.targetName || "awaken_shinin_lvlingqi",
						info = {
							name: targetName,
							targetName: name,
							hp: player.hp,
							maxHp: player.maxHp,
						};
					await player.reinitCharacter(name, targetName, false);
					player.markSkill(skill);
					if (!Object.keys(infox).length) {
						let { hp, maxHp } = get.character(targetName);
						if (get.mode() == "doudizhu" || game.players.length + game.dead.length > 4) {
							if (!player.isInitFilter("noZhuHp")) {
								maxHp++;
								hp++;
							}
						}
						infox.name = name;
						infox.targetName = targetName;
						infox.hp = hp;
						infox.maxHp = maxHp;
					}
					player.setStorage(event.name, info);
					player.addSkill("lvlingqi_moli_transformBack");
					player.maxHp = infox.maxHp;
					player.hp = infox.hp;
					player.update();
					game.log(player, "变身成了<span style='color: #d69dc8ff'>闪耀战姬</span>！");
					const next = game.createEvent("transformCharacter", false);
					next.player = player;
					next.targetName = targetName;
					next.setContent("emptyEvent");
					await next;
					if (player.getHp() <= 0) {
						await player.dying({});
					}
				},
			},
			transformBack: {
				trigger: {
					player: "removeMark",
				},
				filter(event, player) {
					const { markName: name, num } = event;
					if (event.getParent().name == "shinin_moqi_backup") {
						return false;
					}
					return name == "lvlingqi_moli" && !player.countMark(name) && num > 0;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const infox = player.getStorage(event.skill.slice(0, -4), {}),
						targetName = infox.targetName || "shinin_lvlingqi",
						name = infox.name || "awaken_shinin_lvlingqi",
						info = {
							name: targetName,
							targetName: name,
							hp: player.hp,
							maxHp: player.maxHp,
						};
					if (!get.nameList(player).includes(name)) {
						return;
					}
					await player.reinitCharacter(name, targetName, false);
					if (!Object.keys(infox).length) {
						let { hp, maxHp } = get.character(targetName);
						if (get.mode() == "doudizhu" || game.players.length + game.dead.length > 4) {
							if (!player.isInitFilter("noZhuHp")) {
								maxHp++;
								hp++;
							}
						}
						infox.name = name;
						infox.targetName = targetName;
						infox.hp = hp;
						infox.maxHp = maxHp;
					}
					player.setStorage(event.skill.slice(0, -4), info);
					player.removeSkill("lvlingqi_moli_transformBack");
					player.maxHp = infox.maxHp;
					player.hp = infox.hp;
					player.update();
					game.log(player, "解除了<span style='color: #d69dc8ff'>闪耀战姬</span>变身");
					const next = game.createEvent("transformCharacter", false);
					next.player = player;
					next.targetName = targetName;
					next.setContent("emptyEvent");
					await next;
					if (player.getHp() <= 0) {
						await player.dying({});
					}
				},
			},
		},
	},
};

export const translate = {
	shinin_lvlingqi: "闪耀吕玲绮",
	shinin_lvlingqi_prefix: "闪耀",
	lvlingqi_moli: "魔力",
	lvlingqi_moli_info: `${get.poptip("rule_bianshenji")}（0/5）游戏开始时或你造成1点伤害时，你获得1点魔力。准备阶段，你可${get.poptip("shinin_yinchang")}并${get.poptip("rule_bianshen")}。`,
	lvlingqi_moli_append: "<span style='font-family: yuanli'>Starlight Ascension！</span>",
};

export const characterTitle = {
	shinin_lvlingqi: "无双虓姬",
};

export const characterIntro = {
	shinin_lvlingqi: "吕布与严夫人所生的女儿。在一次偶然的机会下成为闪耀战姬，排行老二。",
};

export const rank = "ap";

export const rarity = "epic";
