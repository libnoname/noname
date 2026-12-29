import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuanshu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yongsi", "weidi"],
	},
};

export const skill = {
	weidi: {
		available(mode) {
			return mode == "identity" || (mode == "versus" && _status.mode == "four");
		},
		init(player) {
			const list = [];
			const zhu = get.zhu(player);
			if (zhu && zhu != player && zhu.skills) {
				for (var i = 0; i < zhu.skills.length; i++) {
					if (lib.skill[zhu.skills[i]] && lib.skill[zhu.skills[i]].zhuSkill) {
						list.push(zhu.skills[i]);
					}
				}
			}
			player.addAdditionalSkill("weidi", list);
			game.broadcastAll(function (list) {
				game.expandSkills(list);
				for (var i of list) {
					var info = lib.skill[i];
					if (!info) {
						continue;
					}
					if (!info.audioname2) {
						info.audioname2 = {};
					}
					info.audioname2.yuanshu = "weidi";
				}
			}, list);
		},
		trigger: { global: ["gameStart", "changeSkillsAfter"] },
		forced: true,
		audio: 2,
		filter(event, player) {
			const mode = get.mode();
			if (mode != "identity" && (mode != "versus" || _status.mode != "four")) {
				return false;
			}
			const zhu = get.zhu(player);
			if (!zhu || zhu == player) {
				return false;
			}
			if (event.name == "gameStart") {
				return true;
			}
			return (
				event.player == zhu &&
				(event.addSkill.some(skill => {
					return lib.skill[skill] && lib.skill[skill].zhuSkill;
				}) ||
					event.addSkill.some(skill => {
						return lib.skill[skill] && lib.skill[skill].zhuSkill;
					}))
			);
		},
		async content(event, trigger, player) {
			lib.skill.weidi.init(player);
		},
	},
	yongsi: {
		audio: 2,
		group: ["yongsi1", "yongsi2"],
		locked: true,
		ai: {
			threaten: 3.2,
		},
	},
	yongsi1: {
		audio: true,
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		sourceSkill: "yongsi",
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += game.countGroup();
		},
	},
	yongsi2: {
		audio: true,
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		sourceSkill: "yongsi",
		async content(event, trigger, player) {
			player.chooseToDiscard({ selectCard: game.countGroup(), position: "he", forced: true });
		},
	},
};

export const translate = {
	yuanshu: "SP袁术",
	yuanshu_prefix: "SP",
	weidi: "伪帝",
	weidi_info: "锁定技，你视为拥有当前主公的主公技。",
	yongsi: "庸肆",
	yongsi1: "庸肆",
	yongsi2: "庸肆",
	yongsi_info: "锁定技。①摸牌阶段，你多摸X张牌。②弃牌阶段开始时，你弃置X张牌。（X为场上势力数）。",
	"#yongsi1": "大汉天下，已半入我手！",
	"#yongsi2": "玉玺在手，天下我有。",
	"#weidi1": "我才是皇帝！",
	"#weidi2": "你们都得听我的号令！",
	"#yuanshu:die": "可恶！就差……一步了……",
};

export const characterTitle = {
	yuanshu: "仲家帝",
};

export const characterIntro = {
	yuanshu: "字公路，汝南汝阳人，袁绍之弟。初为虎贲中郎将。董卓进京后以袁术为后将军，袁术因畏祸而出奔南阳。初平元年与袁绍、曹操等同时起兵，共讨董卓。后与袁绍对立，被袁绍、曹操击败，率馀众奔九江，割据扬州。建安二年称帝，建号仲氏。",
};

export const rank = "bp";

export const rarity = "rare";
