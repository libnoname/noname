import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shinin_zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["shinin_luoshen", "qingguo", "zhenji_moli"],
		dieAudios: ["zhenji"],
	},
};

export const skill = {
	//甄姬
	shinin_luoshen: {
		audio: "luoshen",
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			event.bool = true;
			while (event.bool) {
				await player
					.judge(card => {
						return get.color(card) == "black" ? 1.5 : -1.5;
					})
					.set("judge2", result => result.bool)
					.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.color == "black" && get.position(event.card, true) == "o") {
							await player.gain(event.card, "gain2");
						}
						const bool = event.judgeResult.color == "black" && (await player.chooseBool("是否继续发动【洛神】？").set("frequentSkill", "shinin_luoshen").forResult()).bool;
						if (!bool) {
							event.getParent(2).bool = false;
						}
					});
			}
			const num = player.getHistory("gain", evt => evt.getParent(event.name) == event).length;
			if (num > 0) {
				const name = `${event.name}_effect`;
				player.addTempSkill(name);
				player.addMark(name, num, false);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "本回合手牌上限+#",
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("shinin_luoshen_effect");
					},
				},
			},
		},
	},
	zhenji_moli: {
		transformSkill: true,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		markimage: "image/card/magic.png",
		intro: {
			name: "魔力·甄宓",
			content(storage, player) {
				return `当前魔力：${storage}/5`;
			},
		},
		filter(event, player) {
			if (event.getParent("phaseDraw", true)) {
				return false;
			}
			return event.getg?.(player)?.length;
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = trigger.getg(player);
			await player.showCards(cards, `${get.translation(player)}发动了【魔力】`);
			const num = Math.min(5 - player.countMark(event.name), cards.filter(card => get.color(card) == "black").length);
			if (num > 0) {
				player.addMark(event.name, num, false);
				game.log(player, "获得了", num, "点", "<span style='color: #d69dc8ff'>魔力</span>");
			}
		},
		derivation: ["shinin_jinghong", "shinin_youlong", "shinin_haiyou"],
		group: "zhenji_moli_transform",
		subSkill: {
			transform: {
				trigger: {
					player: "phaseJieshuBegin",
				},
				filter(event, player) {
					if (get.nameList(player).every(name => !get.character(name, 3).includes("zhenji_moli"))) {
						return false;
					}
					return player.countMark("zhenji_moli") >= 5;
				},
				skillAnimation: true,
				animationColor: "key",
				prompt2: "变身为闪耀战姬",
				async content(event, trigger, player) {
					const skill = "zhenji_moli";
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
						targetName = infox.targetName || "awaken_shinin_zhenji",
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
					player.addSkill("zhenji_moli_transformBack");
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
					return name == "zhenji_moli" && !player.countMark(name) && num > 0;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const infox = player.getStorage(event.skill.slice(0, -4), {}),
						targetName = infox.targetName || "shinin_zhenji",
						name = infox.name || "awaken_shinin_zhenji",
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
					player.removeSkill("zhenji_moli_transformBack");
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
	shinin_zhenji: "闪耀甄宓",
	shinin_zhenji_prefix: "闪耀",
	shinin_luoshen: "洛神",
	shinin_luoshen_info: `准备阶段，你可以进行判定，若结果为黑色，你获得该判定牌，然后你可重复此流程；你的手牌上限+X（X为你本回合因${get.poptip("shinin_luoshen")}获得的牌数）。`,
	zhenji_moli: "魔力",
	zhenji_moli_info: `${get.poptip("rule_bianshenji")}（0/5），你于摸牌阶段外获得牌时，可以展示之，若为黑色，你获得1点魔力。结束阶段，你可${get.poptip({
		id: "shinin_yinchang",
		name: "吟唱",
		type: "character",
		info: "念出此技能对应的引文，方可执行后续效果",
	})}并${get.poptip("rule_bianshen")}。`,
	zhenji_moli_append: "<span style='font-family: yuanli'>冻住，不许走！</span>",
};

export const characterTitle = {
	shinin_zhenji: "薄幸的美人",
};

export const characterIntro = {
	shinin_zhenji: "甄姬，曹丕之妻，曹叡之母。在一次偶然的机会下成为闪耀战姬，排行老三。",
};

export const rank = "ap";

export const rarity = "epic";
