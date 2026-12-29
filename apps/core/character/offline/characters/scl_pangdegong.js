import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_pangdegong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["scls_yinshi", "scls_pingcai"],
		dieAudios: ["pangdegong"],
	},
};

export const skill = {
	scls_yinshi: {
		//audio: "xinfu_pdgyingshi",
		mod: {
			targetEnabled(card, player, target) {
				if (get.mode() === "doudizhu" && get.type(card) === "delay") {
					return false;
				}
			},
		},
		trigger: {
			player: "phaseJudgeBefore",
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			game.log(player, "跳过了判定阶段");
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.type(card) === "delay") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	scls_pingcai: {
		audio: ["xinfu_pingcai", 5],
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		selectCard() {
			if (get.mode() === "doudizhu") {
				return 0;
			}
			return 1;
		},
		check(card) {
			const suit = get.suit(card);
			return lib.skill.scls_pingcai.takaramonoValue(suit, get.event().player);
		},
		discard: false,
		lose: false,
		delay: false,
		derivation: ["sclc_wolong", "sclc_fengchu", "sclc_shuijing", "sclc_xuanjian"],
		async sclc_wolong(player) {
			const ingame =
				get.mode() === "doudizhu" &&
				game.hasPlayer(cur => {
					const names = get.characterSurname(cur.name1);
					names.addArray(get.characterSurname(cur.name2));
					for (const [surname, name] of names) {
						if (surname === "诸葛" && name === "亮") {
							return true;
						}
					}
				});
			const result = await player
				.chooseTarget(`请选择${ingame ? "至多两名" : "一名"}角色，对其造成1点火焰伤害`, ingame ? [1, 2] : [1, 1], true)
				.set("ai", target => {
					const player = get.event().player;
					return get.damageEffect(target, player, player, "fire");
				})
				.forResult();
			if (result.bool && result.targets.length) {
				player.line(result.targets, "fire");
				result.targets.sortBySeat();
				for (const target of result.targets) {
					await target.damage("fire");
				}
			}
		},
		async sclc_fengchu(player) {
			const ingame =
				get.mode() === "doudizhu" &&
				game.hasPlayer(cur => {
					const names = get.characterSurname(cur.name1);
					names.addArray(get.characterSurname(cur.name2));
					for (const [surname, name] of names) {
						if (surname === "庞" && name === "统") {
							return true;
						}
					}
				});
			const result = await player
				//斗地主有四名角色？
				.chooseTarget(`请选择至多${ingame ? "四名" : "三名"}要横置的角色`, ingame ? [1, 4] : [1, 3], (card, player, target) => !target.isLinked(), true)
				.set("ai", target => {
					const player = get.event().player;
					return get.effect(target, { name: "tiesuo" }, player, player);
				})
				.forResult();
			if (result.bool && result.targets.length) {
				player.line(result.targets, "green");
				result.targets.sortBySeat();
				for (const target of result.targets) {
					await target.link();
				}
			}
		},
		async sclc_shuijing(player) {
			const equip =
				get.mode() !== "doudizhu" ||
				game.hasPlayer(cur => {
					const names = get.characterSurname(cur.name1);
					names.addArray(get.characterSurname(cur.name2));
					for (const [surname, name] of names) {
						if (surname === "司马" && name === "徽") {
							return true;
						}
					}
				});
			if (equip && !player.canMoveCard(null, true)) {
				return;
			}
			if (!equip && !player.canMoveCard(null, true, card => get.subtype(card) === "equip2")) {
				return;
			}
			const { bool, targets } = await player
				.chooseTarget(2, (card, player, target) => {
					if (ui.selected.targets.length) {
						if (!get.event().equip) {
							const cards = ui.selected.targets[0].getEquips(2);
							return cards.some(card => target.canEquip(card));
						}
						const from = ui.selected.targets[0];
						if (target.isMin()) {
							return false;
						}
						const es = from.getCards("e");
						for (const card of es) {
							if (target.canEquip(card)) {
								return true;
							}
						}
						return false;
					}
					if (!get.event().equip) {
						return target.getEquips(2).length > 0;
					}
					return target.countCards("e") > 0;
				})
				.set("forced", true)
				.set("multitarget", true)
				.set("targetprompt", ["被移走", "移动目标"])
				.set("prompt", `将一名角色装备区的一张${equip ? "" : "防具"}牌移动到另一名角色的装备区中`)
				.set("ai", target => {
					const player = get.event().player;
					const att = get.attitude(player, target);
					if (ui.selected.targets.length === 0) {
						if (
							att < 0 &&
							game.hasPlayer(current => {
								if (get.attitude(player, current) <= 0) {
									return;
								}
								const es = target.getCards("e");
								return es.some(card => current.canEquip(card));
							})
						) {
							return -att;
						}
						return 0;
					}
					if (att > 0) {
						const es = ui.selected.targets[0].getCards("e");
						if (!es.some(card => target.canEquip(card))) {
							return 0;
						}
					}
					return -att * get.attitude(player, ui.selected.targets[0]);
				})
				.set("equip", equip)
				.forResult();
			if (!bool || targets.length !== 2) {
				return;
			}
			player.line2(targets, "green");
			await game.delay();
			let result;
			if (equip) {
				result = await player
					.choosePlayerCard("e", true, button => get.equipValue(button.link), targets[0])
					.set("targets0", targets[0])
					.set("targets1", targets[1])
					.set("filterButton", button => {
						const targets1 = _status.event.targets1;
						return targets1.canEquip(button.link);
					})
					.forResult();
			} else {
				const cards = targets[0].getEquips(2);
				if (cards.length === 1) {
					result = {
						bool: true,
						links: cards,
					};
				} else {
					result = await player
						.choosePlayerCard("e", true, button => get.equipValue(button.link), targets[0])
						.set("targets0", targets[0])
						.set("targets1", targets[1])
						.set("filterButton", button => {
							if (!get.subtypes(button.link, false).includes("equip2")) {
								return false;
							}
							const targets1 = _status.event.targets1;
							return targets1.canEquip(button.link);
						})
						.forResult();
				}
			}
			if (result.bool && result.links.length) {
				const link = result.links[0];
				if (get.position(link) === "e") {
					await targets[1].equip(link);
				} else if (link.viewAs) {
					await targets[1].addJudge({ name: link.viewAs }, [link]);
				} else {
					await targets[1].addJudge(link);
				}
				targets[0].$give(link, targets[1], false);
				await game.delay();
			}
		},
		async sclc_xuanjian(player) {
			const ingame =
				get.mode() === "doudizhu" &&
				game.hasPlayer(cur => {
					const names = get.characterSurname(cur.name1);
					names.addArray(get.characterSurname(cur.name2));
					for (const [surname, name] of names) {
						if (surname === "徐" && name === "庶") {
							return true;
						}
					}
				});
			const result = await player
				.chooseTarget(`请选择一名角色，令其回复1点体力并摸一张牌${ingame ? "，然后你摸一张牌" : ""}`, true)
				.set("ai", target => {
					const player = get.event().player;
					let eff = get.effect(target, { name: "draw" }, player, player);
					if (target.isDamaged()) {
						eff += get.recoverEffect(target, player, player);
					}
					if (get.event().ingame) {
						eff += get.effect(player, { name: "draw" }, player, player);
					}
					return eff;
				})
				.set("ingame", ingame)
				.forResult();
			if (result.bool && result.targets.length) {
				player.line(result.targets, "thunder");
				const target = result.targets[0];
				await target.draw();
				await target.recover();
				if (ingame) {
					await player.draw();
				}
			}
		},
		takaramonoValue(name, player) {
			switch (name) {
				case "sclc_wolong":
				case "diamond":
					return Math.max(...game.filterPlayer(cur => cur !== player).map(tar => get.damageEffect(tar, player, player)));
				case "sclc_fengchu":
				case "club":
					return game
						.filterPlayer(cur => cur !== player && !cur.isLinked())
						.map(tar => get.effect(tar, { name: "tiesuo" }, player, player))
						.sort((a, b) => b - a)
						.slice(0, 3)
						.reduce((acc, val) => acc + val, 0);
				case "sclc_shuijing":
				case "spade":
					if (player.canMoveCard(true)) {
						return 12;
					}
					return 0;
				case "sclc_xuanjian":
				case "heart":
					return Math.max(...game.filterPlayer().map(tar => get.recoverEffect(tar, player, player) + get.effect(tar, { name: "draw" }, player, player)));
				default:
					return 0;
			}
		},
		logAudio(event, player) {
			const suit = get.suit(event.cards[0], player);
			switch (suit) {
				case "diamond":
					return "xinfu_pingcai2.mp3";
				case "club":
					return "xinfu_pingcai3.mp3";
				case "spade":
					return "xinfu_pingcai4.mp3";
				case "heart":
					return "xinfu_pingcai5.mp3";
				default:
					return "xinfu_pingcai1.mp3";
			}
		},
		async content(event, trigger, player) {
			let name;
			if (get.mode() === "doudizhu") {
				const result = await player
					.chooseButton(["评才：选择你要擦拭的宝物", [lib.skill.scls_pingcai.derivation.map(name => ["", "", name]), "vcard"]])
					.set("ai", button => lib.skill.scls_pingcai.takaramonoValue(button.link[2], get.event().player))
					.forResult();
				if (!result.bool) {
					return;
				}
				name = result.links[0][2];
			} else {
				await player.showCards(event.cards);
				name = lib.skill.scls_pingcai.derivation[["diamond", "club", "spade", "heart"].indexOf(get.suit(event.cards[0], player))];
			}
			if (name) {
				await lib.skill.scls_pingcai[name](player);
			}
		},
		ai: {
			order: 10,
			result: {
				player: 3,
			},
		},
	},
};

export const translate = {
	scl_pangdegong: "SCL庞德公",
	scl_pangdegong_prefix: "SCL",
	scls_yinshi: "隐士",
	scls_yinshi_info: "锁定技，你跳过判定阶段。",
	scls_yinshi_info_doudizhu: "锁定技，你跳过判定阶段；你不能成为延时锦囊牌的目标。",
	scls_pingcai: "评才",
	scls_pingcai_info: "出牌阶段限一次，你可以展示一张手牌，根据此牌花色执行对应的宝物效果：方片，卧龙；梅花，凤雏；黑桃，水镜；红桃，玄剑。",
	scls_pingcai_info_doudizhu: "出牌阶段限一次，你可以选择执行一种宝物的效果。",
};

export const characterTitle = {
	scl_pangdegong: "超脱于世",
};

export const rank = "am";

export const rarity = "rare";
