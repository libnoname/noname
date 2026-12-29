import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhuzhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbanguo"],
	},
};

export const skill = {
	// 界朱治
	sbanguo: {
		audio: 3,
		trigger: { global: "phaseBefore", player: "enterGame" },
		group: ["sbanguo_move", "sbanguo_damage", "sbanguo_dying"],
		logAudio: () => 2,
		filter(event, player) {
			return game.hasPlayer(current => current != player) && (event.name != "phase" || game.phaseNumber == 0);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget("安国：令一名其他角色获得“安国”标记", lib.filter.notMe, true).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("sbanguo_mark", 1, false);
			target.addAdditionalSkill("sbanguo_" + player.playerid, "sbanguo_mark");
			target.addMark("sbanguo_marked", 1, false);
		},
		subSkill: {
			mark: {
				onremove: true,
				marktext: "安",
				charlotte: true,
				intro: {
					name: "安国",
					name2: "安国",
					content: "已拥有“安国”标记",
				},
				mod: {
					maxHandcardBase(player, num) {
						return player.maxHp;
					},
				},
			},
			move: {
				audio: ["sbanguo1.mp3", "sbanguo2.mp3"],
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return game.hasPlayer(current => current.hasSkill("sbanguo_mark")) && game.hasPlayer(current => !current.hasMark("sbanguo_marked") && current != player);
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => current.hasSkill("sbanguo_mark"));
					const prompt2 = targets.length == 1 ? "将" + get.translation(targets[0]) + "的“安国”交给一名未获得过“安国”的其他角色" : "选择一名有“安国”的角色，将该标记交给一名未获得过“安国”的其他角色";
					event.result = await player
						.chooseTarget(get.prompt("sbanguo"), prompt2, targets.length == 1 ? 1 : 2, (card, player, target) => {
							if (ui.selected.targets.length == 0 && _status.event.targets.length > 1) {
								return target.hasSkill("sbanguo_mark");
							}
							return !target.hasMark("sbanguo_marked") && target != player;
						})
						.set("ai", target => {
							var player = _status.event.player;
							if (ui.selected.targets.length == 0 && _status.event.targets.length > 1) {
								return -get.attitude(player, target);
							}
							return get.attitude(player, _status.event.targets[0]) < get.attitude(player, target);
						})
						.set("targets", targets)
						.set("line", false)
						.forResult();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					let target1, target2;
					if (targets.length == 1) {
						target1 = game.filterPlayer(current => current.hasSkill("sbanguo_mark"))[0];
						target2 = targets[0];
					} else {
						target1 = targets[0];
						target2 = targets[1];
					}
					player.line2([target1, target2], "green");
					const map = target1.additionalSkills;
					for (const key in map) {
						if (key.indexOf("sbanguo_") != 0) {
							continue;
						}
						const id = parseInt(key.slice(8));
						target1.removeAdditionalSkill("sbanguo_" + id);
						target2.addMark("sbanguo_mark", 1, false);
						target2.addAdditionalSkill("sbanguo_" + id, "sbanguo_mark");
						target2.addMark("sbanguo_marked", 1, false);
					}
				},
			},
			damage: {
				audio: ["sbanguo1.mp3", "sbanguo2.mp3"],
				forced: true,
				locked: false,
				trigger: { player: "damageBegin4" },
				filter(event, player) {
					if (!game.hasPlayer(current => current.hasSkill("sbanguo_mark"))) {
						return false;
					}
					if (event.source && event.source.isIn() && event.source.hasSkill("sbanguo_mark")) {
						return false;
					}
					return event.num >= player.hp;
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					nofire: true,
					nothunder: true,
					nodamage: true,
					effect: {
						target(card, player, target, current) {
							if (!game.hasPlayer(current => current.hasSkill("sbanguo_mark"))) {
								return;
							}
							if (player.hasSkill("sbanguo_mark")) {
								return;
							}
							if (get.tag(card, "damage")) {
								if (target.hp <= 1) {
									return [0, 0];
								}
								return 0.5;
							}
						},
					},
				},
			},
			dying: {
				audio: "sbanguo3.mp3",
				forced: true,
				locked: false,
				trigger: { global: "dying" },
				filter(event, player) {
					var skills = event.player.additionalSkills["sbanguo_" + player.playerid];
					return skills && skills.length;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					target.removeAdditionalSkill("sbanguo_" + player.playerid);
					await target.recoverTo(1);
					const hp = player.hp - 1,
						maxhp = player.maxHp - 1;
					let result;
					if (hp > 0 && maxhp > 0) {
						result = await player
							.chooseControl()
							.set("prompt", "安国：请选择一项")
							.set("choiceList", ["失去" + hp + "点体力，令" + get.translation(target) + "获得1点护甲", "减" + maxhp + "点体力上限，令" + get.translation(target) + "获得1点护甲"])
							.set("ai", () => "选项一")
							.forResult();
					} else if (hp > 0) {
						result = { control: "选项一" };
					} else if (maxhp > 0) {
						result = { control: "选项二" };
					} else {
						return;
					}
					if (result?.control == "选项一") {
						var num = player.hp - 1;
						if (num > 0) {
							await player.loseHp(num);
						}
					} else if (result?.control == "选项二") {
						var num = player.maxHp - 1;
						if (num > 0) {
							await player.loseMaxHp(num);
						}
					}
					await target.changeHujia(1, null, true);
				},
			},
		},
	},
};

export const translate = {
	xin_zhuzhi: "手杀界朱治",
	xin_zhuzhi_prefix: "手杀界",
	sbanguo: "安国",
	sbanguo_info: "①游戏开始时，你令一名其他角色获得1枚“安国”标记（有“安国”的角色手牌上限基数等于体力上限）。②出牌阶段开始时，你可以将一名有“安国”的角色的所有“安国”移动给一名本局游戏未获得过“安国”的其他角色。③当你受到伤害时，若有有“安国”的角色且伤害值不小于你的体力值且此伤害没有来源或来源没有“安国”，防止此伤害。④一名角色进入濒死状态时，若其有你因〖安国①〗获得的“安国”，你移去其该“安国”，令其将体力回复至1点。然后你选择一项：1.若你的体力值大于1，你失去体力至1点；2.若你的体力上限大于1，你将体力上限减至1。最后你令其获得1点护甲。",
	"#sbanguo1": "感文台知遇，自当鞠躬尽瘁，扶其身后之业。",
	"#sbanguo2": "安国定邦，克成东南一统！",
	"#sbanguo3": "孙氏为危难之际，吾当尽力辅之！",
	"#xin_zhuzhi:die": "臣辅孙氏三代之业，今年近古稀，死而无憾……",
};

export const characterTitle = {
	xin_zhuzhi: "功崇信重",
};

export const rank = "bp";

export const rarity = "rare";
