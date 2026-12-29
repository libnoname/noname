import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xizhicai: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["tiandu", "xianfu", "chouce"],
	},
};

export const skill = {
	xianfu: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		locked: true,
		filter(event, player) {
			return game.hasPlayer(current => current != player) && (event.name != "phase" || game.phaseNumber == 0);
		},
		audio: 6,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("请选择【先辅】的目标", lib.translate.xianfu_info, true, function (card, player, target) {
					return target != player && (!player.storage.xianfu2 || !player.storage.xianfu2.includes(target));
				})
				.set("ai", function (target) {
					let att = get.attitude(_status.event.player, target);
					if (att > 0) {
						return att + 1;
					}
					if (att == 0) {
						return Math.random();
					}
					return att;
				})
				.set("animate", false)
				.forResult();
		},
		logAudio: () => 2,
		logLine: false,
		async content(event, trigger, player) {
			let [target] = event.targets;
			player.storage.xianfu2 ??= [];
			player.storage.xianfu2.push(target);
			player.addSkill("xianfu2");
			const func = (player, target) => {
				target.storage.xianfu_mark ??= [];
				target.storage.xianfu_mark.add(player);
				target.storage.xianfu_mark.sortBySeat();
				target.markSkill("xianfu_mark", null, null, true);
			};
			if (event.isMine()) {
				func(player, target);
			} else if (player.isOnline2()) {
				player.send(func, player, target);
			}
		},
	},
	xianfu_mark: {
		marktext: "辅",
		intro: {
			name: "先辅",
			content: "当你受到伤害后，$受到等量的伤害，当你回复体力后，$回复等量的体力",
		},
	},
	xianfu2: {
		audio: "xianfu",
		charlotte: true,
		trigger: { global: ["damageEnd", "recoverEnd"] },
		forced: true,
		sourceSkill: "xianfu",
		filter(event, player) {
			if (event.player.isDead() || !player.storage.xianfu2 || !player.storage.xianfu2.includes(event.player) || event.num <= 0) {
				return false;
			}
			if (event.name == "damage") {
				return true;
			}
			return player.isDamaged();
		},
		logAudio(event, player) {
			if (event.name == "damage") {
				return ["xianfu5.mp3", "xianfu6.mp3"];
			}
			return ["xianfu3.mp3", "xianfu4.mp3"];
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (!target.storage.xianfu_mark) {
				target.storage.xianfu_mark = [];
			}
			target.storage.xianfu_mark.add(player);
			target.storage.xianfu_mark.sortBySeat();
			target.markSkill("xianfu_mark");
			await game.delayx();
			await player[trigger.name](trigger.num, "nosource");
		},
		onremove(player) {
			if (!player.storage.xianfu2) {
				return;
			}
			game.countPlayer(function (current) {
				if (player.storage.xianfu2.includes(current) && current.storage.xianfu_mark) {
					current.storage.xianfu_mark.remove(player);
					if (!current.storage.xianfu_mark.length) {
						current.unmarkSkill("xianfu_mark");
					} else {
						current.markSkill("xianfu_mark");
					}
				}
			});
			delete player.storage.xianfu2;
		},
		group: "xianfu3",
	},
	xianfu3: {
		trigger: { global: "dieBegin" },
		silent: true,
		sourceSkill: "xianfu",
		filter(event, player) {
			return event.player == player || (player.storage.xianfu2 && player.storage.xianfu2.includes(event.player));
		},
		async content(event, trigger, player) {
			if (player === trigger.player) {
				lib.skill.xianfu2.onremove(player);
			} else {
				player.storage.xianfu2.remove(event.player);
			}
		},
	},
	chouce: {
		audio: 2,
		audioname2: { sxrm_caocao: "chouce_sxrm_caocao", tw_sxrm_caocao: "chouce_sxrm_caocao" },
		trigger: { player: "damageEnd" },
		getIndex: event => event.num,
		filter(event) {
			return event.num > 0;
		},
		async content(event, trigger, player) {
			const result = await player.judge().forResult();
			const color = result?.color;
			let result2;
			switch (color) {
				case "black":
					if (game.hasPlayer(current => current.countDiscardableCards(player, "hej"))) {
						result2 = await player
							.chooseTarget(
								"弃置一名角色区域内的一张牌",
								(card, player, target) => {
									return target.countDiscardableCards(player, "hej");
								},
								true
							)
							.set("ai", target => {
								const player = get.player();
								let att = get.attitude(player, target);
								if (att < 0) {
									att = -Math.sqrt(-att);
								} else {
									att = Math.sqrt(att);
								}
								return att * lib.card.guohe.ai.result.target(player, target);
							})
							.forResult();
					}
					break;

				case "red": {
					const next = player.chooseTarget("令一名角色摸一张牌");
					if (player.storage.xianfu2?.length) {
						next.set("prompt2", "（若目标为" + get.translation(player.storage.xianfu2) + "则改为摸两张牌）");
					}
					next.set("ai", target => {
						const player = get.player();
						let att = get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						if (player.storage.xianfu2?.includes(target)) {
							return att * 2;
						}
						return att;
					});
					result2 = await next.forResult();
					break;
				}

				default:
					break;
			}
			if (result2?.bool && result2?.targets?.length) {
				const target = result2.targets[0];
				player.line(target, "green");
				if (color == "black") {
					if (target.countDiscardableCards(player, "hej")) {
						await player.discardPlayerCard(target, "hej", true);
					}
				} else {
					if (player.storage.xianfu2?.includes(target)) {
						target.storage.xianfu_mark ??= [];
						target.storage.xianfu_mark.add(player);
						target.storage.xianfu_mark.sortBySeat();
						target.markSkill("xianfu_mark");
						await target.draw(2);
					} else {
						await target.draw();
					}
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [1, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 3) {
							return [1, get.tag(card, "damage") * 1];
						}
						if (target.hp == 2) {
							return [1, get.tag(card, "damage") * 0.5];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	xizhicai: "戏志才",
	xianfu: "先辅",
	xianfu2: "先辅",
	xianfu2_bg: "辅",
	xianfu_info: "锁定技，游戏开始时，你选择一名其他角色，当其受到伤害后，你受到等量的伤害，当其回复体力后，你回复等量的体力。",
	chouce: "筹策",
	chouce_info: `当你受到1点伤害后，你可以判定，若结果为：黑色，你弃置一名角色区域里的一张牌；红色，你选择一名角色，其摸一张牌，若其是${get.poptip("xianfu")}选择的角色，改为其摸两张牌。`,
	"#xianfu1": "辅佐明君，从一而终。",
	"#xianfu2": "吾于此生，竭尽所能。",
	"#xianfu3": "赠人玫瑰，手有余香。",
	"#xianfu4": "主公之幸，我之幸也。",
	"#xianfu5": "春蚕至死，蜡炬成灰！",
	"#xianfu6": "愿为主公，尽我所能。",
	"#chouce1": "一筹一划，一策一略。",
	"#chouce2": "主公之忧，吾之所思也。",
	"#xizhicai:die": "为何……不再给我……一点点时间……",
	"#tiandu_xizhicai1": "既是如此。",
	"#tiandu_xizhicai2": "天意，不可逆。",
};

export const characterTitle = {
	xizhicai: "负俗的夭才",
};

export const characterIntro = {
	xizhicai: "戏志才（生卒年不详），或志才为字，名不详（一说名忠），东汉颍川郡（今河南禹州）人。经张邈推荐，成为曹操手下谋士。为人多谋略，曹操十分器重，不幸早卒。三国演义中并无此人，三国志中只有寥寥数语。由荀彧推荐给曹操，被称为有“负俗之讥”。死后，荀彧又举荐了郭嘉。<br>陈寿《三国志》记载：太祖与荀彧书曰：自志才亡后，莫可与计事者。汝、颍固多奇士，谁可以继之？彧荐嘉。",
};

export const rank = "bp";

export const rarity = "epic";
