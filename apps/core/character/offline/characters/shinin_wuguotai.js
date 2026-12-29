import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shinin_wuguotai: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["reganlu", "buyi", "wuguotai_moli"],
		dieAudios: ["wuguotai"],
		names: "丁|null",
	},
};

export const skill = {
	//吴国太
	wuguotai_moli: {
		transformSkill: true,
		trigger: {
			player: "enterGame",
			global: ["phaseBefore", "loseAfter", "loseAsyncAfter", "gainAfter", "addToExpansionAfter", "addJudgeAfter", "equipAfter"],
		},
		markimage: "image/card/magic.png",
		intro: {
			name: "魔力·吴国太",
			content(storage, player) {
				return `当前魔力：${storage}/5`;
			},
		},
		filter(event, player, name) {
			if (player.countMark("wuguotai_moli") >= 5) {
				return false;
			}
			if (name == "enterGame" || (event.name == "phase" && game.phaseNumber == 0)) {
				return true;
			}
			if (["addJudge", "equip"].includes(event.name) && event.player == player) {
				return true;
			}
			const evt = event.getl?.(player);
			return evt && (evt.es?.length || evt.js?.length);
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = 1;
			if (num > 0) {
				player.addMark(event.name, num, false);
				game.log(player, "获得了", num, "点", "<span style='color: #d69dc8ff'>魔力</span>");
			}
		},
		derivation: ["shinin_fengshou", "shinin_susheng"],
		group: "wuguotai_moli_transform",
		subSkill: {
			transform: {
				trigger: {
					player: "loseAfter",
					global: ["loseAsyncAfter", "gainAfter", "addToExpansionAfter", "addJudgeAfter", "equipAfter"],
				},
				filter(event, player) {
					if (get.nameList(player).every(name => !get.character(name, 3).includes("wuguotai_moli"))) {
						return false;
					}
					if (!event?.getl?.(player)?.cards2?.length) {
						return false;
					}
					return player.countMark("wuguotai_moli") >= 5;
				},
				skillAnimation: true,
				animationColor: "key",
				prompt2: "变身为闪耀战姬",
				async content(event, trigger, player) {
					const skill = "wuguotai_moli";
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
						targetName = infox.targetName || "awaken_shinin_wuguotai",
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
					player.addSkill("wuguotai_moli_transformBack");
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
					return name == "wuguotai_moli" && !player.countMark(name) && num > 0;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const infox = player.getStorage(event.skill.slice(0, -4), {}),
						targetName = infox.targetName || "shinin_wuguotai",
						name = infox.name || "awaken_shinin_wuguotai",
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
					player.removeSkill("wuguotai_moli_transformBack");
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
	shinin_wuguotai: "闪耀吴国太",
	shinin_wuguotai_prefix: "闪耀",
	wuguotai_moli: "魔力",
	wuguotai_moli_info: `${get.poptip("rule_bianshenji")}（0/5）游戏开始时或你场上的牌变化时，你获得1点魔力。你失去牌时，你可${get.poptip("shinin_yinchang")}并${get.poptip("rule_bianshen")}。`,
	wuguotai_moli_append: "<span style='font-family: yuanli'>降临吧，属于我的真实姿态——</span>",
};

export const characterTitle = {
	shinin_wuguotai: "武烈皇后",
};

export const characterIntro = {
	shinin_wuguotai: "孙坚的妻子，武烈皇后。在一次偶然的机会下成为闪耀战姬，排行老大。",
};

export const rank = "ap";

export const rarity = "epic";
