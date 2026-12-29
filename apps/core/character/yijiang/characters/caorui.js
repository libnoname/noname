import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caorui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["huituo", "mingjian", "xingshuai"],
		isZhugong: true,
	},
};

export const skill = {
	xingshuai: {
		skillAnimation: true,
		animationColor: "thunder",
		audio: 2,
		audioname2: {
			re_caorui: "rexingshuai",
		},
		trigger: { player: "dying" },
		zhuSkill: true,
		filter(event, player) {
			if (player.hp > 0) {
				return false;
			}
			if (!player.hasZhuSkill("xingshuai")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.group == "wei";
			});
		},
		limited: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const phaseTargets = game.filterPlayer(current => current !== player && current.group === "wei");
			const damages = [];
			for (const current of phaseTargets) {
				if (current.group != "wei") {
					continue;
				}
				const result = await current
					.chooseBool({
						prompt: `是否令${get.translation(player)}回复1点体力？`,
						ai() {
							const { player, target } = get.event();
							return get.attitude(player, target) > 2;
						},
					})
					.set("target", player)
					.forResult();

				if (result.bool) {
					damages.push(current);
					current.line(player, "green");
					game.log(current, "令", player, "回复1点体力");
					await player.recover({ source: current });
				}
			}
			if (damages.length) {
				const next = game.createEvent("xingshuai_next");
				event.next.remove(next);
				trigger.after.push(next);
				next.targets = damages;
				next.setContent(async event => {
					for (const target of event.targets) {
						await target.damage();
					}
				});
			}
		},
	},
	mingjian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target;
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		selectCard: -1,
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.give(cards, target);
			target.addTempSkill("mingjian2", { player: "phaseAfter" });
			target.storage.mingjian2++;
			target.updateMarks("mingjian2");
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (player.countCards("h") == player.countCards("h", "du")) {
						return -1;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					if (get.attitude(player, target) > 3) {
						var basis = get.threaten(target);
						if (
							player == get.zhu(player) &&
							player.hp <= 2 &&
							player.countCards("h", "shan") &&
							!game.hasPlayer(function (current) {
								return get.attitude(current, player) > 3 && current.countCards("h", "tao") > 0;
							})
						) {
							return 0;
						}
						if (target.countCards("h") + player.countCards("h") > target.hp + 2) {
							return basis * 0.8;
						}
						return basis;
					}
					return 0;
				},
			},
		},
	},
	mingjian2: {
		charlotte: true,
		mark: true,
		intro: {
			content: "手牌上限+#，出杀次数+#",
		},
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = 0;
			}
		},
		onremove: true,
		mod: {
			maxHandcard(player, num) {
				return num + player.storage.mingjian2;
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.storage.mingjian2;
				}
			},
		},
	},
	mingjian_old: {
		audio: 2,
		trigger: { player: "phaseUseBefore" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			const go = Math.random() < 0.5;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("mingjian_old"),
					filterTarget(card, player, target) {
						return player !== target;
					},
					ai(target) {
						const att = get.attitude(player, target);
						if (att > 3) {
							if (player.countCards("h") > player.hp) {
								return att;
							}
							if (go) {
								return att;
							}
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
			const target = event.targets[0];
			target.addSkill("mingjian2_old");
			const hs = player.getCards("h");
			await player.give(hs, target);
		},
	},
	mingjian2_old: {
		audio: false,
		trigger: { global: "phaseAfter" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "mingjian_old",
		async content(event, trigger, player) {
			if (lib.config.glow_phase) {
				if (_status.currentPhase) {
					_status.currentPhase.classList.remove("glow_phase");
				}
				player.classList.add("glow_phase");
			}
			game.addVideo("phaseChange", player);
			_status.currentPhase = player;
			player.ai.tempIgnore = [];
			player.stat.push({ card: {}, skill: {} });
			player.phaseUse();
			player.removeSkill("mingjian2_old");
		},
	},
	huituo: {
		audio: 2,
		audioname: ["re_caorui"],
		trigger: { player: "damageEnd" },
		direct: true,
		async content(event, trigger, player) {
			const forced = event.forced === undefined ? false : event.forced;
			const info = get.skillInfoTranslation("huituo", player, false);
			const str = `###${forced ? "恢拓：请选择一名角色" : get.prompt("huituo")}###令一名角色判定。若结果为红色，其回复1点体力；若结果为黑色，其摸${get.cnNumber(trigger.num)}张牌`;
			let result = await player
				.chooseTarget(str, event.forced)
				.set("ai", function (target) {
					const player = get.player();
					if (get.attitude(player, target) > 0) {
						return get.recoverEffect(target, player, player) + 1;
					}
					return 0;
				})
				.forResult();
			if (result?.bool) {
				player.logSkill(event.name, result.targets);
				const target = result.targets[0];
				event.target = target;
				result = await target
					.judge(card => {
						if (target.isDamaged()) {
							if (get.color(card) == "red") {
								return -1;
							}
						}
						if (get.color(card) == "red") {
							return 1;
						}
						return 0;
					})
					.forResult();
				switch (result?.color) {
					case "red":
						await event.target.recover();
						break;

					case "black":
						await event.target.draw(trigger.num);
						break;

					default:
						break;
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
		},
	},
};

export const translate = {
	caorui: "曹叡",
	huituo: "恢拓",
	huituo_info: "当你受到伤害后，你可以令一名角色进行一次判定，若结果为红色，该角色回复1点体力；若结果为黑色，该角色摸X张牌（X为此次伤害的伤害点数）。",
	mingjian: "明鉴",
	mingjian2: "明鉴",
	mingjian_info: "出牌阶段限一次。你可以将所有手牌交给一名其他角色，然后该角色于其下个回合的手牌上限+1，且使用【杀】的次数上限+1。",
	xingshuai: "兴衰",
	xingshuai_info: "主公技，限定技，当你进入濒死状态时，其他魏势力角色可依次令你回复1点体力，然后这些角色依次受到1点伤害。",
	"#huituo1": "富我大魏，扬我国威！",
	"#huituo2": "大展宏图，就在今日！",
	"#mingjian1": "孰忠孰奸，朕尚能明辨！",
	"#mingjian2": "你我推心置腹，岂能相负。",
	"#xingshuai1": "聚群臣而嘉勋，隆天子之气运！",
	"#xingshuai2": "百年兴衰皆由人，不由天！",
	"#caorui:die": "悔不该耽于逸乐，至有今日……",
};

export const characterTitle = {
	caorui: "天资的明君",
};

export const characterIntro = {
	caorui: "魏文帝曹丕长子，曹魏第二位皇帝。在位期间指挥曹真、司马懿等人成功防御了吴、蜀的多次攻伐，并且平定鲜卑，攻灭公孙渊，颇有建树。",
};

export const rank = "b";

export const rarity = "rare";
