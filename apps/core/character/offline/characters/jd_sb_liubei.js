import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbrende", "jdsbzhangwu", "sbjijiang"],
		isZhugong: true,
		dieAudios: ["sb_liubei"],
	},
};

export const skill = {
	//九鼎-刘备
	jdsbzhangwu: {
		audio: "sbzhangwu",
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("sbrende");
		},
		limited: true,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(`###章武###${get.translation("jdsbzhangwu_info")}`);
			},
			chooseControl(event, player) {
				return Array.from({
					length: player.countMark("sbrende"),
				})
					.map((_, i) => get.cnNumber(i + 1, true))
					.concat(["cancel2"]);
			},
			check(event, player) {
				const choices = Array.from({
					length: player.countMark("sbrende"),
				}).map((_, i) => get.cnNumber(i + 1, true));
				return choices.length - 1;
			},
			backup(result, player) {
				return {
					num: result.index + 1,
					audio: "sbzhangwu",
					filterCard: () => false,
					selectCard: -1,
					skillAnimation: "epic",
					animationColor: "orange",
					async content(event, trigger, player) {
						player.awakenSkill("jdsbzhangwu");
						const num = lib.skill.jdsbzhangwu_backup.num;
						player.removeMark("sbrende", num);
						await player.draw(num);
						player.tempBanSkill("sbrende", { player: "dying" });
						player.addTempSkill("new_repaoxiao2");
					},
				};
			},
			prompt(result, player) {
				return `移去${result.index + 1}枚“仁望”并摸等量张牌`;
			},
		},
		ai: {
			order: 9,
			combo: "sbrende",
			result: {
				player(player, target) {
					return player.countMark("sbrende") > 3 ? 1 : 0;
				},
			},
		},
		subSkill: {
			backup: {},
		},
	},
};

export const translate = {
	jd_sb_liubei: "九鼎刘备",
	jd_sb_liubei_prefix: "九鼎",
	jdsbzhangwu: "章武",
	jdsbzhangwu_info: `限定技，出牌阶段，你可以移去任意的“仁望”标记并摸等量张牌，若如此做，本回合你使用【杀】无距离限制且${get.poptip("sbrende")}失效直到你进入濒死状态。`,
};

export const characterTitle = {
	jd_sb_liubei: "计澜锦绣",
};

export const rank = "bp";

export const rarity = "rare";
