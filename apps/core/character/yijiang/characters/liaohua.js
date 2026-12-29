import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dangxian", "fuli"],
	},
};

export const skill = {
	dangxian: {
		trigger: { player: "phaseBegin" },
		forced: true,
		audio: 2,
		audioname2: { guansuo: "dangxian_guansuo" },
		async content(event, trigger, player) {
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
	},
	fuli: {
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
			await player.recoverTo(game.countGroup());
			await player.turnOver();
		},
		ai: {
			save: true,
			skillTagFilter(player, arg, target) {
				return player == target && player.storage.fuli != true;
			},
			result: {
				player: 10,
			},
			threaten(player, target) {
				if (!target.storage.fuli) {
					return 0.9;
				}
			},
		},
	},
};

export const translate = {
	liaohua: "廖化",
	dangxian: "当先",
	dangxian_info: "锁定技，回合开始时，你执行一个额外的出牌阶段。",
	fuli: "伏枥",
	fuli_info: "限定技，当你处于濒死状态时，你可以将体力回复至与场上势力数相同，然后翻面。",
	"#dangxian1": "先锋就由老夫来当！",
	"#dangxian2": "看我先行破敌！",
	"#fuli1": "有老夫在，蜀汉就不会倒下！",
	"#fuli2": "今天是个拼命的好日子，哈哈哈哈！",
	"#liaohua:die": "今后，就靠你们啦……",
};

export const characterTitle = {
	liaohua: "历尽沧桑",
};

export const characterIntro = {
	liaohua: "本名淳，字元俭，襄阳中卢（今湖北襄樊）人。三国时期蜀国后期将领，以勇敢果断著称。廖化是三国时代中经历了魏、蜀、吴整个兴衰过程极少数人中的一个，与严颜、黄忠共称为蜀汉三老将。",
};

export const rank = "d";

export const rarity = "junk";
