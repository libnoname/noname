import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbrende", "sbzhangwu", "sbjijiang"],
		isZhugong: true,
	},
};

export const skill = {
	//刘备
	sbrende: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		chargeSkill: 8,
		init(player, skill) {
			player.markSkill("charge");
		},
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			const storage = player.getStorage("sbrende_used");
			if (
				event.type === "phase" &&
				player.hasCards("he") &&
				game.hasPlayer(current => {
					return !storage.includes(current) && current !== player;
				})
			) {
				return true;
			}
			if (player.countCharge() < 2 || storage.includes("card")) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0])) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			}).length;
		},
		group: ["sbrende_gain"],
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog("仁德");
				const storage = player.getStorage("sbrende_used");
				const cards = [];
				dialog.direct = true;
				if (event.type === "phase" && player.hasCards("he") && game.hasPlayer(current => !storage.includes(current) && current !== player)) {
					dialog.add([[["give", "交给其他角色牌"]], "tdnodes"]);
				}
				if (player.countCharge() > 1 && !storage.includes("card")) {
					cards.addArray(
						get.inpileVCardList(info => {
							if (info[0] !== "basic") {
								return false;
							}
							const card = { name: info[2], nature: info[3], isCard: true };
							return event.filterCard(card, player, event);
						})
					);
					if (cards.length) {
						dialog.addText("视为使用基本牌");
						dialog.add([cards, "vcard"]);
					}
				}
				return dialog;
			},
			check(button, player) {
				if (typeof button.link === "string") {
					return 0.1;
				}
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				return _status.event.player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				const isUse = links[0] !== "give";
				const backup = get.copy(lib.skill[`sbrende_${isUse ? "use" : "give"}`]);
				if (isUse) {
					const card = links[0];
					backup.viewAs = { name: card[2], nature: card[3], isCard: true };
				}
				return backup;
			},
			prompt(links, player) {
				const isUse = links[0] !== "give";
				return isUse ? `移去2点蓄力值，视为使用或打出${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}` : `###仁德###出牌阶段每名角色限一次。你可以将任意张牌交给一名其他角色，然后你获得等量蓄力值`;
			},
		},
		hiddenCard(player, name) {
			return get.type(name) === "basic" && player.countCharge() > 1 && !player.hasSkill("sbrende_used");
		},
		marktext: "仁",
		intro: {
			name: "仁望",
			name2: "仁望",
			content: "mark",
		},
		ai: {
			respondSha: true,
			respondShan: true,
			save: true,
			skillTagFilter(player) {
				return player.countCharge() > 1 && !player.getStorage("sbrende_used").includes("card");
			},
			order(item, player) {
				if (_status.event.type === "phase") {
					return 7.1;
				}
				return 4;
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			mark: { mark: true, intro: { content: "因仁德获得过牌" }, charlotte: true },
			backup: {},
			used: { charlotte: true, onremove: true },
			use: {
				audio: "sbrende",
				filterCard: () => false,
				selectCard: -1,
				popname: true,
				log: false,
				async precontent(event, trigger, player) {
					player.logSkill("sbrende");
					player.removeCharge(2);
					player.addTempSkill("sbrende_used");
					player.markAuto("sbrende_used", "card");
				},
			},
			give: {
				audio: "sbrende",
				filterCard: true,
				selectCard: [1, Infinity],
				allowChooseAll: true,
				position: "he",
				discard: false,
				lose: false,
				delay: false,
				filterTarget(card, player, target) {
					if (player.getStorage("sbrende_used").includes(target)) {
						return false;
					}
					return player !== target;
				},
				selectTarget: 1,
				prompt(event) {
					return `出牌阶段每名角色限一次。你可以将任意张牌交给一名其他角色，然后你获得等量蓄力值`;
				},
				ai1(card) {
					const player = get.owner(card);
					if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
						return 0;
					}
					if (ui.selected.cards.length + player.countCharge() > player.getMaxCharge()) {
						return 0;
					}
					if (!ui.selected.cards.length && card.name === "du") {
						return 20;
					}
					if (ui.selected.cards.length >= Math.max(2, player.countCards("he") - player.hp)) {
						return 0;
					}
					if (player.countCards("he") <= 1) {
						const players = game.filterPlayer();
						for (const current of players) {
							if (current.hasSkill("haoshi") && !current.isTurnedOver() && !current.hasJudge("lebu") && get.attitude(player, current) >= 3 && get.attitude(current, player) >= 3) {
								return 11 - get.value(card);
							}
						}
						if (player.countCards("he") > player.hp) {
							return 10 - get.value(card);
						}
						if (player.countCards("he") > 2) {
							return 6 - get.value(card);
						}
						return -1;
					}
					return 18 - (ui.selected.cards.length + player.countCharge()) - get.value(card);
				},
				async content(event, trigger, player) {
					const { cards, target } = event;
					player.addTempSkill("sbrende_used");
					player.markAuto("sbrende_used", [target]);
					target.addSkill("sbrende_mark");
					player.markAuto("sbrende_givenx", [target]);
					player
						.when({
							global: "phaseUseAfter",
						})
						.step(async (event, trigger, player) => {
							player.unmarkAuto("sbrende_used", [target]);
						});
					await player.give(cards, target);
					await player.addCharge(cards.length);
				},
				ai2(target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
						if (target.hasSkillTag("nodu")) {
							return 0;
						}
						return -10;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					const nh = target.countCards("h");
					return Math.max(1, 5 - nh) * get.attitude(get.player(), target);
				},
			},
			gain: {
				audio: "sbrende",
				trigger: { player: "phaseUseBegin" },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.countCharge(true);
				},
				async content(event, trigger, player) {
					player.addCharge(2);
				},
			},
		},
	},
	sbzhangwu: {
		audio: 2,
		forced: true,
		trigger: { global: "die" },
		filter(event, player) {
			return player.getStorage("sbrende_givenx").concat([player]).includes(event.source);
		},
		async content(event, trigger, player) {
			await player.draw(3);
		},
		group: "sbzhangwu_longnu",
		subSkill: {
			longnu: {
				audio: "sbzhangwu",
				forced: true,
				trigger: { global: "dieAfter" },
				intro: {
					markcount: (storage, player) => player.countMark("sbzhangwu_longnu2"),
					content(storage, player) {
						return `使用【杀】的次数/攻击范围+${player.countMark("sbzhangwu_longnu2")}`;
					},
				},
				mod: {
					maxCharge(player, num) {
						return num - player.countMark("sbzhangwu_longnu");
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("sbzhangwu_longnu2");
						}
					},
					attackRange(player, num) {
						return num + player.countMark("sbzhangwu_longnu2");
					},
					cardname(card, player) {
						const colors = player.getStorage("sbzhangwu");
						if (colors.includes(get.color(card))) {
							return "sha";
						}
					},
					cardnature(card, player) {
						const colors = player.getStorage("sbzhangwu");
						if (get.color(card) === "red" && colors.includes("red")) {
							return "fire";
						}
						if (get.color(card) === "black" && colors.includes("black")) {
							return "thunder";
						}
					},
				},
				filter(event, player) {
					return player.getStorage("sbrende_givenx").includes(event.player) && player.getMaxCharge() > 0;
				},
				async content(event, trigger, player) {
					const num = Math.floor(player.getMaxCharge() / 2);
					player.addMark(event.name, num, false);
					if (player.countCharge() > player.getMaxCharge()) {
						player.removeCharge(player.countCharge() - player.getMaxCharge(), false);
					}
					player.markSkill("charge");
					game.log(player, "的蓄力值上限减半");
					player.addMark(event.name + "2", 1, false);
					player.markSkill(event.name);
					//手杀结算可重复选择
					const list = ["red", "black"];
					const result = await player
						.chooseControl({
							prompt: "彰武：选择一种颜色的手牌视为杀（红色视为火【杀】，黑色视为雷【杀】）",
							controls: list,
							ai() {
								return get.event().controls.randomGet();
							},
						})
						.forResult();
					if (typeof result.control == "string") {
						player.markAuto("sbzhangwu", [result.control]);
					}
				},
			},
		},
	},
	sbjijiang: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		zhuSkill: true,
		popup: false,
		filter(event, player) {
			if (!player.hasZhuSkill("sbjijiang")) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current.group !== "shu" || player === current || current.hp < player.hp) {
					return false;
				}
				return game.hasPlayer(currentx => current.inRange(currentx));
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({ prompt: get.prompt2(event.skill), selectTarget: 2 })
				.set("filterTarget", (card, player, target) => {
					if (!ui.selected.targets.length) {
						return target.group === "shu" && target.hp >= player.hp && target !== player;
					}
					const current = ui.selected.targets[0];
					return current.inRange(target);
				})
				.set("targetprompt", ["进行选择", "出杀对象"])
				.set("multitarget", true)
				.set("ai", target => {
					const player = _status.event.player;
					if (ui.selected.targets.length) {
						const current = ui.selected.targets[0];
						return get.effect(target, new lib.element.VCard({ name: "sha", isCard: true }), current, player);
					}
					const curs = game.filterPlayer(current => {
						return target !== current && target.inRange(current) && target.canUse({ name: "sha", isCard: true }, current, false);
					});
					if (!curs.length) {
						const att = get.attitude(player, target);
						if (att >= 0) {
							return 0;
						}
						return -att * get.threaten(target, player);
					}
					return curs.reduce((max, i) => Math.max(max, get.effect(i, new lib.element.VCard({ name: "sha", isCard: true }), target, player)), -1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			player.logSkill("sbjijiang", targets, false);
			player.line2(targets);
			const choiceList = [`视为对${get.translation(targets[1])}使用一张【杀】`, "你的下一个出牌阶段开始前，跳过此阶段"];
			let result;
			if (!targets[0].canUse({ name: "sha", isCard: true }, targets[1], false)) {
				result = { index: 1 };
			} else {
				result = await targets[0]
					.chooseControl()
					.set("choiceList", choiceList)
					.set("ai", () => {
						return _status.event.choice;
					})
					.set("choice", get.effect(targets[1], { name: "sha" }, targets[0], targets[0]) > get.effect(targets[0], { name: "lebu" }, targets[0], targets[0]) ? 0 : 1)
					.forResult();
			}
			if (result.index === 0) {
				await targets[0].useCard({ card: { name: "sha", isCard: true }, targets: [targets[1]], addCount: false });
			} else {
				targets[0].addSkill("sbjijiang_skip");
			}
		},
		subSkill: {
			skip: {
				trigger: { player: "phaseUseBefore" },
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
					player.removeSkill("sbjijiang_skip");
				},
			},
		},
	},
};

export const translate = {
	sb_liubei_prefix: "谋",
	sb_liubei: "谋刘备",
	sbrende: "仁德",
	sbrende_info: "蓄力技（0/8）。①出牌阶段每名角色限一次。你可以将任意张牌交给一名其他角色，然后你获得等量蓄力值。②每回合限一次。你可以移去2点蓄力值，视为使用或打出一张基本牌。③出牌阶段开始时，你获得2点蓄力值。",
	sbzhangwu: "章武",
	sbzhangwu_info: "锁定技，你或一名因“仁德”获得过牌的角色杀死角色后，你摸三张牌；一名因“仁德”获得过牌的角色死亡后，你的蓄力技上限减半（向上取整）且出【杀】次数与攻击范围+1，然后你选择一种颜色，本局游戏你此颜色的手牌只能当【杀】（黑色为雷【杀】，红色为火【杀】）使用或打出。",
	sbjijiang: "激将",
	sbjijiang_info: "主公技，出牌阶段结束时，你可以选择一名体力值不小于你的其他蜀势力角色A和一名在A攻击范围内的角色B。A选择一项：1.视为对B使用一张【杀】；2.下一个出牌阶段开始前，跳过此阶段。",
	"#sbrende1": "仁德为政，自得民心！",
	"#sbrende2": "民心所望，乃吾政所向！",
	"#sbzhangwu1": "汉贼不两立，王业不偏安！",
	"#sbzhangwu2": "吾兴乃仁义之兵，所彰乃汉室之荣！",
	"#sbjijiang1": "大汉将士，何人敢战？",
	"#sbjijiang2": "匡扶汉室，岂能无诸将之助！",
	"#sb_liubei:die": "汉室之兴，皆仰望丞相了……",
};

export const characterTitle = {
	sb_liubei: "雄才盖世",
};

export const rank = "c";

export const rarity = "rare";
