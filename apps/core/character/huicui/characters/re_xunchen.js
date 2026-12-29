import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["refenglve", "anyong"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//荀谌
	refenglve: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + player.countMark("refenglve_add");
		},
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				!player.hasSkillTag("noCompareSource") &&
				game.hasPlayer(function (current) {
					return current != player && current.countCards("h") > 0 && !current.hasSkillTag("noCompareTarget");
				})
			);
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0 && !target.hasSkillTag("noCompareTarget");
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;

			// step 0
			result = await player.chooseToCompare(target).forResult();
			// step 1
			if (result.bool) {
				if (!target.countCards("hej")) {
					return;
				} else {
					await player.gainPlayerCard(target, true, "hej", 2, "获得" + get.translation(target) + "区域里的两张牌");
				}
			} else if (result.tie) {
				player.addTempSkill(event.name + "_add", "phaseUseAfter");
				player.addMark(event.name + "_add", 1, false);
				if (get.position(result.player, true) == "d") {
					await player.gain(result.player, "gain2");
				}
			} else {
				if (get.position(result.player, true) == "d") {
					await target.gain(result.player, "gain2");
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (
						!player.hasCard(function (card) {
							if (get.position(card) != "h") {
								return false;
							}
							var val = get.value(card);
							if (val < 0) {
								return true;
							}
							if (val <= 5) {
								return card.number >= 11;
							}
							if (val <= 6) {
								return card.number >= 13;
							}
							return false;
						})
					) {
						return 0;
					}
					return -Math.sqrt(1 + target.countCards("he")) / (1 + target.countCards("j"));
				},
			},
		},
		subSkill: {
			add: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	anyong: {
		audio: 2,
		trigger: { global: "damageSource" },
		direct: true,
		filter(event, player) {
			return (
				event.source &&
				event.source == _status.currentPhase &&
				event.num == 1 &&
				// event.player != event.source &&
				event.player.isIn() &&
				player.countCards("he") > 0 &&
				event.source
					.getHistory("sourceDamage", function (evt) {
						return evt.player != event.source;
					})
					.indexOf(event) == 0
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard("he", get.prompt("anyong", trigger.player), "弃置一张牌并对其造成1点伤害")
				.set("goon", get.damageEffect(trigger.player, player, player) > 0)
				.set("ai", function (card) {
					if (_status.event.goon) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("logSkill", ["anyong", trigger.player])
				.forResult();
			if (result.bool) {
				await trigger.player.damage();
			}
		},
	},
};

export const translate = {
	re_xunchen: "荀谌",
	refenglve: "锋略",
	refenglve_info: "出牌阶段限一次，你可以和一名其他角色进行拼点。若你赢，你获得其区域里的两张牌；若平局，则你获得你的拼点牌且令此技能于本阶段内的发动次数上限+1；若你输，其获得你的拼点牌。",
	anyong: "暗涌",
	anyong_info: "当一名角色于其回合内第一次造成伤害后，若伤害值为1，则你可弃置一张牌，并对受伤角色造成1点伤害。",
	"#refenglve1": "当今敢称贤者，唯袁氏本初一人！",
	"#refenglve2": "冀州宝地，本当贤者居之。",
	"#anyong1": "殿上太守且相看，殿下几人还拥韩？",
	"#anyong2": "冀州暗潮汹涌，群仕居危思变。",
	"#re_xunchen:die": "为臣当不贰，贰臣不当为……",
};

export const characterTitle = {
	re_xunchen: "三公谋主",
};

export const rank = "bp";

export const rarity = "epic";
