import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shinin_dongwan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["dcshengdu", "dcjieling", "dongwan_moli"],
		dieAudios: ["dongwan"],
	},
};

export const skill = {
	//董绾
	dongwan_moli: {
		transformSkill: true,
		trigger: {
			player: ["enterGame", "gainAfter"],
			global: ["phaseBefore", "loseAsyncAfter"],
		},
		markimage: "image/card/magic.png",
		intro: {
			name: "魔力·董绾",
			content(storage, player) {
				return `当前魔力：${storage}/5`;
			},
		},
		filter(event, player, name) {
			if (name == "enterGame") {
				return true;
			}
			if (event.name == "phase") {
				return game.phaseNumber == 0;
			}
			const evt = event.getParent("phaseDraw", true);
			if (evt?.player == player) {
				return false;
			}
			return event.getg?.(player)?.length;
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = 1;
			player.addMark(event.name, num, false);
			game.log(player, "获得了", num, "点", "<span style='color: #d69dc8ff'>魔力</span>");
		},
		derivation: ["shinin_shengyan", "shinin_gongming"],
		group: "dongwan_moli_transform",
		subSkill: {
			transform: {
				trigger: {
					player: "phaseJieshuBegin",
				},
				filter(event, player) {
					if (get.nameList(player).every(name => !get.character(name, 3).includes("dongwan_moli"))) {
						return false;
					}
					return player.countMark("dongwan_moli") >= 5;
				},
				skillAnimation: true,
				animationColor: "key",
				prompt2: "变身为闪耀战姬",
				async content(event, trigger, player) {
					const skill = "dongwan_moli";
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
						targetName = infox.targetName || "awaken_shinin_dongwan",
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
					player.addSkill("dongwan_moli_transformBack");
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
					return name == "dongwan_moli" && !player.countMark(name) && num > 0;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const infox = player.getStorage(event.skill.slice(0, -4), {}),
						targetName = infox.targetName || "shinin_dongwan",
						name = infox.name || "awaken_shinin_dongwan",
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
					player.removeSkill("dongwan_moli_transformBack");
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
	shinin_dongwan: "闪耀董绾",
	shinin_dongwan_prefix: "闪耀",
	dongwan_moli: "魔力",
	dongwan_moli_info: `${get.poptip("rule_bianshenji")}（0/5）游戏开始时或你于你的摸牌阶段外获得牌时，你获得1点魔力。结束阶段，你可${get.poptip("shinin_yinchang")}并${get.poptip("rule_bianshen")}。`,
	dongwan_moli_append: "<span style='font-family: yuanli'>马猴烧酒，很行！</span>",
};

export const characterTitle = {
	shinin_dongwan: "蜜言如鸩",
};

export const characterIntro = {
	shinin_dongwan: "董绾，原为袁术妾室，生性善妒。在一次偶然的机会下成为闪耀战姬，排行老四。",
};

export const rank = "ap";

export const rarity = "epic";
