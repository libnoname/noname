import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_diaochan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["sblijian", "sbbiyue"],
		names: "null|null",
	},
};

export const skill = {
	//貂蝉
	sblijian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer(current => current !== player) > 1;
		},
		filterCard: true,
		selectCard: [1, Infinity],
		position: "he",
		filterTarget: lib.filter.notMe,
		selectTarget() {
			return ui.selected.cards.length + 1;
		},
		filterOk() {
			return ui.selected.targets.length === ui.selected.cards.length + 1;
		},
		check(card) {
			const player = get.owner(card);
			const targets = lib.skill.sblijian.selectTargetAi(_status.event, player);
			if (ui.selected.cards.length < targets - 1) {
				if (player.hasSkill("sbbiyue")) {
					return 4 * targets - get.value(card);
				}
				return 6 + targets - get.value(card);
			}
			return 0;
		},
		selectTargetAi: (event, player) => {
			const cache = _status.event.getTempCache("sblijian", "targets");
			if (Array.isArray(cache)) {
				return cache.length;
			}
			let targets = [];
			const cards = [0];
			const sbbiyue = player.hasSkill("sbbiyue") ? Math.max(0, 3 - game.countPlayer2(current => current.hasHistory("damage"))) : 0;
			let alter = [null, 1, 1];
			let temp;
			for (const i of game.players) {
				if (player === i) {
					continue;
				}
				temp = get.effect(i, new lib.element.VCard({ name: "juedou", isCard: true }), i, i);
				if (temp) {
					const att = get.attitude(event.player, i);
					if ((!att && sbbiyue) || att * temp > 0) {
						targets.push([i, temp, att]);
					} else if (!alter[2]) {
						continue;
					} else if (!att || (att > 0 && temp > -15 && i.hp > 2) || (att < 0 && temp < 15)) {
						alter = [i, temp, att];
					}
				}
			}
			targets.sort((a, b) => {
				if (Boolean(a[2]) !== Boolean(b[2])) {
					return Math.abs(b[2]) - Math.abs(a[2]);
				}
				return Math.abs(b[1]) - Math.abs(a[1]);
			});
			if (targets.length < 2 && alter[0]) {
				targets.push(alter);
			}
			targets = targets.slice(
				0,
				1 +
					player.countCards("he", card => {
						if (lib.filter.cardDiscardable(card, player, "sblijian")) {
							cards.push(get.value(card));
							return true;
						}
						return false;
					})
			);
			cards.sort((a, b) => a - b);
			for (const [i, target] of targets.entries()) {
				if (Math.abs(target[1]) < cards[i] / (1 + sbbiyue)) {
					targets.splice(i, targets.length - i);
					break;
				}
			}
			if (targets.length < 2) {
				event.putTempCache("sblijian", "targets", []);
				return 0;
			}
			event.putTempCache("sblijian", "targets", targets);
			return targets.length;
		},
		multiline: true,
		async content(event, trigger, player) {
			const { targets, target } = event;
			const targetx = targets.slice().sortBySeat(target)[1];
			const card = { name: "juedou", isCard: true };
			if (target.canUse(card, targetx)) {
				await target.useCard({ card, targets: [targetx] });
			}
		},
		ai: {
			threaten: 3,
			order: 7,
			result: {
				player(player, target) {
					const targets = _status.event.getTempCache("sblijian", "targets");
					if (Array.isArray(targets)) {
						for (const arr of targets) {
							if (target === arr[0] && !arr[2]) {
								return 1;
							}
						}
					}
					return 0;
				},
				target(player, target) {
					const targets = _status.event.getTempCache("sblijian", "targets");
					if (Array.isArray(targets)) {
						for (const arr of targets) {
							if (target === arr[0]) {
								if (arr[1] * arr[2] < 0) {
									return get.sgn(arr[2]);
								}
								return arr[1];
							}
						}
					}
					return 0;
				},
			},
		},
	},
	sbbiyue: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		async content(event, trigger, player) {
			await player.draw(Math.min(4, game.countPlayer2(current => current.hasHistory("damage")) + 1));
		},
	},
	//陈宫
	sbmingce: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: true,
		check(card) {
			return 8 - get.value(card);
		},
		filterTarget: lib.filter.notMe,
		selectTarget: 1,
		discard: false,
		lose: false,
		delay: false,
		onremove: true,
		group: "sbmingce_hit",
		async content(event, trigger, player) {
			const { cards } = event;
			const { target } = event;
			await player.give(cards, target);
			const choices = ["选项二"];
			const choiceList = [`失去1点体力，令${get.translation(player)}摸两张牌并获得1枚“策”`, "摸一张牌"];
			if (target.hp > 0) {
				choices.unshift("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			const result = await target
				.chooseControl({ controls: choices })
				.set("choiceList", choiceList)
				.set("prompt", `${get.translation(player)}对你发动了【明策】，请选择一项`)
				.set("ai", () => {
					return _status.event.choice;
				})
				.set("choice", target.hp <= 0 || (((target.hp + target.countCards("hs", "tao") > 2 && get.attitude(target, player) > 0) || get.effect(target, { name: "losehp" }, target, target) > 0) && target.hp > 0) ? 0 : 1)
				.forResult();
			if (!result) {
				return;
			}
			if (result.control === "选项一") {
				await target.loseHp();
				await player.draw(2);
				player.addMark("sbmingce", 1);
			} else {
				await target.draw();
			}
		},
		marktext: "笨",
		intro: {
			name: "策(明策)",
			name2: "策",
			content: "mark",
		},
		ai: {
			result: {
				player: 0.5,
				target: 1,
			},
			order: 8.5,
			expose: 0.2,
		},
		subSkill: {
			hit: {
				audio: "sbmingce",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.hasMark("sbmingce");
				},
				async cost(event, trigger, player) {
					const num = player.countMark("sbmingce");
					event.result = await player
						.chooseTarget({ prompt: get.prompt("sbmingce"), prompt2: `移去所有“策”，对一名其他角色造成${num}点伤害`, filterTarget: lib.filter.notMe })
						.set("ai", target => {
							const player = _status.event.player;
							const eff = get.damageEffect(target, player, player);
							let num = player.countMark("sbmingce");
							if (target.hasSkillTag("filterDamage", null, { player: player })) {
								num = 1;
							}
							return eff * num;
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const num = player.countMark("sbmingce");
					player.removeMark("sbmingce", num);
					await target.damage(num);
				},
			},
		},
	},
};

export const translate = {
	sb_diaochan_prefix: "谋",
	sbmingce: "明策",
	sbmingce_info: "①出牌阶段限一次。你可以将一张牌交给一名其他角色，其选择一项：1.失去1点体力，令你摸两张牌并获得1枚“策”；2.摸一张牌。②出牌阶段开始时，你可以移去所有“策”并对一名其他角色造成等量伤害。",
	sb_diaochan: "谋貂蝉",
	sblijian: "离间",
	sblijian_info: "出牌阶段限一次。你可以选择至少两名其他角色并弃置X张牌（X为你选择的角色数-1）。然后每名你选择的角色依次视为对这些角色中与其逆时针座次最近的另一名角色使用一张【决斗】。",
	sbbiyue: "闭月",
	sbbiyue_info: "锁定技，结束阶段，你摸Y张牌（Y为本回合包括已死亡角色在内受到过伤害的角色数+1且至多为4）。",
	"#sbmingce1": "分兵驻扎，可互为掎角之势。",
	"#sbmingce2": "行吾此计，可使将军化险为夷。",
	"#sblijian1": "太师若献妾于吕布，妾宁死不受此辱。",
	"#sblijian2": "贱妾污浊之身，岂可复侍将军。",
	"#sbbiyue1": "薄酒醉红颜，广袂羞掩面。",
	"#sbbiyue2": "芳草更芊芊，荷池映玉颜。",
	"#sb_diaochan:die": "终不负阿父之托……",
};

export const characterTitle = {
	sb_diaochan: "离间计",
};

export const rank = "b";

export const rarity = "rare";
