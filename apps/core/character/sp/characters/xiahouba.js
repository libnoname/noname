import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["baobian"],
		names: "夏侯|霸",
	},
};

export const skill = {
	baobian: {
		trigger: { player: ["phaseBefore", "changeHp"] },
		forced: true,
		popup: false,
		init(player) {
			if (game.online) {
				return;
			}
			player.removeAdditionalSkill("baobian");
			var list = [];
			if (player.hp <= 3) {
				//if(trigger.num!=undefined&&trigger.num<0&&player.hp-trigger.num>1) player.logSkill('baobian');
				list.push("oltiaoxin");
			}
			if (player.hp <= 2) {
				list.push("olpaoxiao");
			}
			if (player.hp <= 1) {
				list.push("xinshensu");
			}
			if (list.length) {
				player.addAdditionalSkill("baobian", list);
			}
		},
		derivation: ["oltiaoxin", "olpaoxiao", "xinshensu"],
		async content(event, trigger, player) {
			player.removeAdditionalSkill("baobian");
			const list = [];
			if (player.hp <= 3) {
				if (trigger.num != null && trigger.num < 0 && player.hp - trigger.num > 1) {
					player.logSkill("baobian");
				}
				list.push("oltiaoxin");
			}
			if (player.hp <= 2) {
				list.push("olpaoxiao");
			}
			if (player.hp <= 1) {
				list.push("xinshensu");
			}
			if (list.length) {
				player.addAdditionalSkill("baobian", list);
			}
		},
		ai: {
			maixie: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0, 1];
						}
					}
					if (get.tag(card, "recover") && player.hp >= player.maxHp - 1) {
						return [0, 0];
					}
				},
			},
		},
	},
};

export const translate = {
	xiahouba: "夏侯霸",
	baobian: "豹变",
	baobian_info: `锁定技，若你的体力值为3或更少，你视为拥有技能${get.poptip("oltiaoxin")}；若你的体力值为2或更少；你视为拥有技能${get.poptip("olpaoxiao")}；若你的体力值为1，你视为拥有技能${get.poptip("xinshensu")}。`,
	"#xiahouba:die": "弃魏投蜀，死而无憾……",
	"#tiaoxin_xiahouba1": "跪下受降，饶你不死！",
	"#tiaoxin_xiahouba2": "黄口小儿，可听过将军名号？",
	"#paoxiao_xiahouba1": "喝啊！",
	"#paoxiao_xiahouba2": "受死吧！",
	"#shensu1_xiahouba1": "冲杀敌阵，来去如电！",
	"#shensu1_xiahouba2": "今日有恙在身，须得速战速决！",
};

export const characterTitle = {
	xiahouba: "盘马弯弓",
};

export const characterIntro = {
	xiahouba: "夏侯渊次子。本为曹魏武将，后因司马懿诛曹爽一族，夏侯霸身为曹氏宗室而心怀不安，遂投降蜀汉。后随蜀将姜维北伐，官至车骑将军。",
};

export const rank = "bm";

export const rarity = "rare";
