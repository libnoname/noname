import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_caocao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mblingfa"],
		dieAudios: ["2"],
	},
};

export const skill = {
	//手杀SP曹操
	mblingfa: {
		audio: 4,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.roundNumber < 3 || player.hasSkill("mblingfa", null, false, false);
		},
		async cost(event, trigger, player) {
			switch (game.roundNumber) {
				case 1: {
					event.result = await player.chooseBool(get.prompt(event.skill), "本轮其他角色使用【杀】时，其需弃置一张牌，否则你对其造成1点伤害").forResult();
					break;
				}
				case 2: {
					event.result = await player.chooseBool(get.prompt(event.skill), "本轮其他角色使用【桃】结算结束后，其需交给你一张牌，否则你对其造成1点伤害").forResult();
					break;
				}
				default: {
					event.result = { bool: true };
				}
			}
		},
		async content(event, trigger, player) {
			switch (game.roundNumber) {
				case 1:
					player.line(game.filterPlayer(current => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_sha`, "roundStart");
					break;
				case 2:
					player.line(game.filterPlayer(current => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_tao`, "roundStart");
					break;
				default:
					await player.changeSkills(lib.skill[event.name].derivation, [event.name]);
					break;
			}
		},
		derivation: ["twzhian", "new_rejianxiong"],
		subSkill: {
			sha: {
				charlotte: true,
				audio: "mblingfa",
				trigger: { global: "useCard" },
				filter(event, player) {
					return player != event.player && event.card.name == "sha";
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					await game.delayx();
					const target = event.targets[0];
					const result = await target
						.chooseToDiscard("he", "令法：弃置一张牌，或受到来自" + get.translation(player) + "的1点伤害")
						.set("goon", get.damageEffect(target, player, target) < 0)
						.set("ai", function (card) {
							if (!_status.event.goon) {
								return 0;
							}
							return 8 - get.value(card);
						})
						.forResult();
					if (!result?.bool) {
						await target.damage();
					}
				},
				mark: true,
				marktext: '<span style="text-decoration: line-through;">杀</span>',
				intro: { content: "其他角色使用【杀】时，其需弃置一张牌，否则你对其造成1点伤害。" },
			},
			tao: {
				charlotte: true,
				audio: "mblingfa",
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return player != event.player && event.card.name == "tao";
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					await game.delayx();
					const target = event.targets[0];
					const result = await target
						.chooseToGive("he", player, "令法：交给" + get.translation(player) + "一张牌，否则受到来自其的1点伤害")
						.set("goon", get.damageEffect(target, player, target) < 0)
						.set("ai", function (card) {
							if (!_status.event.goon) {
								return 0;
							}
							return 8 - get.value(card);
						})
						.forResult();
					if (!result?.bool) {
						await target.damage();
					}
				},
				mark: true,
				marktext: '<span style="text-decoration: line-through;">桃</span>',
				intro: { content: "其他角色使用【桃】结算结束后，其需交给你一张牌，否则你对其造成1点伤害。" },
			},
		},
	},
};

export const translate = {
	mb_caocao: "手杀SP曹操",
	mb_caocao_prefix: "手杀|SP",
	mblingfa: "令法",
	mblingfa_info: `①第一轮开始时，你可令本轮其他角色使用【杀】时，其需弃置一张牌，否则你对其造成1点伤害。②第二轮游戏开始时，你可令本轮其他角色使用【桃】结算结束后，其需交给你一张牌，否则你对其造成1点伤害。③非前两轮游戏开始时，你失去此技能并获得${get.poptip("twzhian")}和${get.poptip("new_rejianxiong")}。`,
	"#mblingfa1": "令行禁止，法外无情。",
	"#mblingfa2": "法令如山，岂容尔等造次！",
	"#mblingfa3": "吾明令在此，汝何以犯之？",
	"#mblingfa4": "法不阿贵，绳不挠曲！",
	"#rejianxiong_mb_caocao1": "是非是过，皆由后人评去。",
	"#rejianxiong_mb_caocao2": "征乌桓，平诸辽。孤，可为汉家将军第一人！",
	"#mb_caocao1:die": "孤的大业，还未开始……",
	"#mb_caocao2:die": "奸宦当道，难以匡正啊……",
};

export const characterTitle = {
	mb_caocao: "峥嵘而立",
};

export const rank = "bp";

export const rarity = "legend";
