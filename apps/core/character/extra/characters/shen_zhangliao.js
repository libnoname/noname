import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_zhangliao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["drlt_duorui", "drlt_zhiti"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	drlt_duorui: {
		audio: 2,
		init(player, skill) {
			if (!player.storage.drlt_duorui) {
				player.storage.drlt_duorui = [];
			}
		},
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			if (player.storage.drlt_duorui.length || event.player === player) {
				return false;
			}
			return event.player.isIn() && _status.currentPhase == player;
		},
		check(event, player) {
			if (get.attitude(_status.event.player, event.player) >= 0) {
				return false;
			}
			if (player.hasEnabledSlot() && !player.hasEnabledSlot(5)) {
				return false;
			}
			return true;
		},
		bannedList: ["bifa", "buqu", "gzbuqu", "songci", "funan", "xinfu_guhuo", "reguhuo", "huashen", "rehuashen", "old_guhuo", "shouxi", "xinpojun", "taoluan", "xintaoluan", "xinfu_yingshi", "zhenwei", "zhengnan", "xinzhengnan"],
		logTarget: "player",
		async content(event, trigger, player) {
			const skills = getFilteredSkills(trigger.player);
			event.skills = skills;

			if (player.hasEnabledSlot()) {
				const next = player.chooseToDisable();
				next.set("ai", (event, player, list) => {
					if (list.includes("equip5")) {
						return "equip5";
					}
					return list.randomGet();
				});
				await next;
			}

			if (!skills.length) {
				return;
			}

			const result = await player
				.chooseButton(["请选择要获得的技能", [skills, "skill"]], true)
				.set("ai", () => Math.random())
				.forResult();

			player.addTempSkills(result.links, { player: "dieAfter" });
			player.storage.drlt_duorui = result.links;
			player.storage.drlt_duorui_player = trigger.player;
			trigger.player.storage.drlt_duorui = result.links;
			trigger.player.addTempSkill("drlt_duorui1", { player: "phaseAfter" });

			return;

			/**
			 * 获取能获得的技能列表
			 *
			 * @param {Player} player - 角色对象
			 * @returns {string[]} 技能列表
			 */
			function getFilteredSkills(player) {
				const result = [];

				if (player.name1 != null) {
					result.push(...lib.character[player.name1][3]);
				} else {
					result.push(...lib.character[player.name][3]);
				}

				if (player.name2 != null) {
					result.push(...lib.character[player.name2][3]);
				}

				return result.filter(skill => {
					const info = get.info(skill);
					return info && !info.charlotte && !info.persevereSkill && !info.hiddenSkill && !info.zhuSkill && !info.juexingji && !info.limited && !info.dutySkill && !(info.unique && !info.gainable) && !lib.skill.drlt_duorui.bannedList.includes(skill);
				});
			}
		},
		group: ["duorui_clear"],
	},
	duorui_clear: {
		trigger: { global: ["phaseAfter", "dieAfter"] },
		filter(event, player) {
			if (!player.storage.drlt_duorui_player || !player.storage.drlt_duorui) {
				return false;
			}
			return player.storage.drlt_duorui_player == event.player && player.storage.drlt_duorui.length;
		},
		silent: true,
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			player.removeSkills(player.storage.drlt_duorui[0]);
			delete player.storage.drlt_duorui_player;
			player.storage.drlt_duorui = [];
		},
	},
	drlt_duorui1: {
		init(player, skill) {
			player.disableSkill(skill, player.storage.drlt_duorui);
		},
		onremove(player, skill) {
			player.enableSkill(skill);
		},
		locked: true,
		mark: true,
		charlotte: true,
		intro: {
			content(storage, player, skill) {
				var list = [];
				for (var i in player.disabledSkills) {
					if (player.disabledSkills[i].includes(skill)) {
						list.push(i);
					}
				}
				if (list.length) {
					var str = "失效技能：";
					for (var i = 0; i < list.length; i++) {
						if (lib.translate[list[i] + "_info"]) {
							str += get.translation(list[i]) + "、";
						}
					}
					return str.slice(0, str.length - 1);
				}
			},
		},
	},
	drlt_zhiti: {
		audio: 2,
		trigger: {
			global: ["juedouAfter", "chooseToCompareAfter", "compareMultipleAfter"],
			player: "damageEnd",
		},
		filter(event, player) {
			if (!player.hasDisabledSlot()) {
				return false;
			}
			if (event.name == "juedou") {
				if (![event.player, event.target].includes(player)) {
					return false;
				}
				if (!event.turn || event.turn === player) {
					return false;
				}
				const opposite = event.player === player ? event.target : event.player;
				return opposite?.isIn() && opposite.inRangeOf(player) && opposite.isDamaged();
			} else if (event.name == "damage") {
				const opposite = event.source;
				return opposite?.isIn() && opposite.inRangeOf(player) && opposite.isDamaged();
			} else {
				if (![event.player, event.target].includes(player)) {
					return false;
				}
				if (event.preserve) {
					return false;
				}
				let opposite;
				if (player === event.player) {
					if (event.num1 > event.num2) {
						opposite = event.target;
					} else {
						return false;
					}
				} else {
					if (event.num1 < event.num2) {
						opposite = event.player;
					} else {
						return false;
					}
				}
				return opposite?.isIn() && opposite.inRangeOf(player) && opposite.isDamaged();
			}
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseToEnable();
		},
		global: "g_drlt_zhiti",
	},
	g_drlt_zhiti: {
		mod: {
			maxHandcard(player, num) {
				if (player.isDamaged()) {
					return (
						num -
						game.countPlayer(function (current) {
							return current != player && current.hasSkill("drlt_zhiti") && current.inRange(player);
						})
					);
				}
			},
		},
	},
};

export const translate = {
	shen_zhangliao: "神张辽",
	shen_zhangliao_prefix: "神",
	drlt_duorui1: "失效技能",
	drlt_duorui1_bg: "锐",
	drlt_duorui: "夺锐",
	drlt_duorui_info: `当你于出牌阶段内对一名其他角色造成伤害后，你可以废除你装备区内的一个装备栏（若已全部废除则可以跳过此步骤），然后获得该角色的一个技能直到其的下回合结束或其死亡（觉醒技，限定技，主公技，隐匿技，使命技等特殊技能除外）。若如此做，该角色该技能失效且你不能再发动此技能直到你失去以此法获得的技能。`,
	drlt_zhiti: "止啼",
	drlt_zhiti_info: "锁定技。①你攻击范围内已受伤的其他角色手牌上限-1；②当你和已受伤的角色拼点或【决斗】胜利/受到已受伤角色造成的伤害后，若对方/伤害来源在你的攻击范围内，则你恢复一个装备栏。",
	"#drlt_duorui1": "夺敌军锐气，杀敌方士气。",
	"#drlt_duorui2": "尖锐之势，吾亦可一人夺之！",
	"#drlt_zhiti1": "娃闻名止啼，孙损十万休。",
	"#drlt_zhiti2": "江东小儿，安敢啼哭？",
	"#shen_zhangliao:die": "我也有……被孙仲谋所伤之时？",
};

export const characterTitle = {
	shen_zhangliao: "雁门之刑天",
};

export const rank = "bm";

export const rarity = "rare";
