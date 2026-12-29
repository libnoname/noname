import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["redangxian", "refuli"],
	},
};

export const skill = {
	dangxian_re_baosanniang: { audio: 1 },
	refuli: {
		skillAnimation: true,
		animationColor: "soil",
		audio: 2,
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type != "dying") {
				return false;
			}
			if (player != event.dying) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = game.countGroup();
			await player.recoverTo(num);
			if (player.isMaxHp(true)) {
				await player.turnOver();
			}
		},
		ai: {
			save: true,
			skillTagFilter(player, arg, target) {
				return player == target;
			},
			result: { player: 10 },
			threaten(player, target) {
				if (!target.storage.refuli) {
					return 0.9;
				}
			},
		},
	},
	redangxian: {
		trigger: { player: "phaseBegin" },
		forced: true,
		audio: "dangxian",
		audioname: ["xin_liaohua"],
		audioname2: {
			guansuo: "dangxian_guansuo",
			re_baosanniang: "dangxian_re_baosanniang",
			tw_baosanniang: "dangxian_re_baosanniang",
		},
		async content(event, trigger, player) {
			const card = get.discardPile(card => card.name == "sha");
			if (card) {
				await player.gain(card, "gain2");
			}
			game.updateRoundNumber();
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
	},
};

export const translate = {
	xin_liaohua: "手杀界廖化",
	xin_liaohua_prefix: "手杀界",
	redangxian: "当先",
	redangxian_info: "锁定技，回合开始时，你从弃牌堆中获得一张【杀】并进行一个额外的出牌阶段。",
	refuli: "伏枥",
	refuli_info: "限定技，当你处于濒死状态时，你可以将体力值回复至X点（X为势力数）。然后若你的体力值为全场唯一最多，你翻面。",
	"#dangxian_re_baosanniang1": "夫君且让妾身先战! ",
	"#refuli1": "未破敌军，岂可轻易服输？",
	"#refuli2": "看老夫再奋身一战！",
	"#xin_liaohua:die": "兴复大业，就靠你们了……",
	"#dangxian_xin_liaohua1": "谁言蜀汉已无大将？",
	"#dangxian_xin_liaohua2": "老将虽白发，宝刀刃犹锋！",
};

export const characterTitle = {
	xin_liaohua: "历尽沧桑",
};

export const rank = "bp";

export const rarity = "epic";
