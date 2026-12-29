import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shinin_ruiji: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcwangyuan", "dclingyin", "dcliying", "ruiji_moli"],
		dieAudios: ["ruiji"],
		names: "芮|null",
	},
};

export const skill = {
	//芮姬
	ruiji_moli: {
		transformSkill: true,
		trigger: {
			player: ["enterGame", "damageBegin4"],
			global: "phaseBefore",
			source: "damageBegin1",
		},
		markimage: "image/card/magic.png",
		intro: {
			name: "魔力·芮姬",
			content(storage, player) {
				return `当前魔力：${storage}/5`;
			},
		},
		filter(event, player, name) {
			if (player.countMark("ruiji_moli") >= 5) {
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
		derivation: ["shinin_shengcai", "shinin_guanghui"],
		group: "ruiji_moli_transform",
		subSkill: {
			transform: {
				trigger: {
					player: ["dying", "useSkillAfter", "logSkill"],
				},
				filter(event, player) {
					if (get.nameList(player).every(name => !get.character(name, 3).includes("ruiji_moli"))) {
						return false;
					}
					if (player.countMark("ruiji_moli") < 5) {
						return false;
					}
					if (event.name == "dying") {
						return player.hp <= 0;
					}
					if (event.type != "player") {
						return false;
					}
					const skill = get.sourceSkillFor(event);
					return skill == "dclingyin";
				},
				skillAnimation: true,
				animationColor: "key",
				prompt2: "变身为闪耀战姬",
				async content(event, trigger, player) {
					const skill = "ruiji_moli";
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
						targetName = infox.targetName || "awaken_shinin_ruiji",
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
					player.addSkill("ruiji_moli_transformBack");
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
					return name == "ruiji_moli" && !player.countMark(name) && num > 0;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const infox = player.getStorage(event.skill.slice(0, -4), {}),
						targetName = infox.targetName || "shinin_ruiji",
						name = infox.name || "awaken_shinin_ruiji",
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
					player.removeSkill("ruiji_moli_transformBack");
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
	shinin_ruiji: "闪耀芮姬",
	shinin_ruiji_prefix: "闪耀",
	ruiji_moli: "魔力",
	ruiji_moli_info: `${get.poptip("rule_bianshenji")}（0/5）游戏开始时或你造成或受到伤害时，你获得1点魔力。你进入濒死或发动${get.poptip("dclingyin")}后，你可${get.poptip("shinin_yinchang")}并${get.poptip("rule_bianshen")}。`,
	ruiji_moli_append: "<span style='font-family: yuanli'>一天是哥布林，一辈子都是哥布林！</span>",
};

export const characterTitle = {
	shinin_ruiji: "柔荑弄钺",
};

export const characterIntro = {
	shinin_ruiji: "原为孙权长子孙登之妾，芮玄之女芮氏。在一次偶然的机会下成为闪耀战姬，排行老五。",
};

export const rank = "ap";

export const rarity = "epic";
