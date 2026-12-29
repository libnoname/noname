import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wutugu: {
		sex: "male",
		group: "qun",
		hp: 15,
		skills: ["ranshang", "hanyong"],
		names: "null|null",
	},
};

export const skill = {
	ranshang: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.hasNature("fire");
		},
		forced: true,
		check() {
			return false;
		},
		async content(event, trigger, player) {
			player.addMark("ranshang", trigger.num);
		},
		intro: {
			name2: "燃",
			content: "mark",
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (card.name == "sha") {
						if (game.hasNature(card, "fire") || player.hasSkill("zhuque_skill")) {
							return 2;
						}
					}
					if (get.tag(card, "fireDamage") && current < 0) {
						return 2;
					}
				},
			},
		},
		group: "ranshang2",
	},
	ranshang2: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		sourceSkill: "ranshang",
		filter(event, player) {
			return player.countMark("ranshang") > 0;
		},
		async content(event, trigger, player) {
			player.loseHp(player.countMark("ranshang"));
			if (player.countMark("ranshang") > 2) {
				player.loseMaxHp(2);
				player.draw(2);
			}
		},
	},
	hanyong: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card && (event.card.name == "nanman" || event.card.name == "wanjian" || (event.card.name == "sha" && !game.hasNature(event.card) && get.suit(event.card) == "spade")) && player.isDamaged();
		},
		async content(event, trigger, player) {
			trigger.baseDamage++;
			if (game.roundNumber <= player.hp) {
				player.addMark("ranshang", 1);
			}
		},
	},
	hanyong3: {
		audio: false,
		trigger: { source: "damageBegin1" },
		forced: true,
		onremove: true,
		sourceSkill: "hanyong",
		filter(event, player) {
			return event.card == player.storage.hanyong3;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
};

export const translate = {
	wutugu: "兀突骨",
	ranshang: "燃殇",
	ranshang2: "燃殇",
	ranshang_info: "锁定技，当你受到1点火焰伤害后，你获得1枚“燃”标记；结束阶段开始时，你失去X点体力。若X大于2，则你减2点体力上限并摸两张牌。（X为“燃”标记的数量）",
	hanyong: "悍勇",
	hanyong_info: "当你使用【南蛮入侵】或【万箭齐发】或黑桃普通【杀】时，若你已受伤，则你可以令此牌的伤害值基数+1。然后若你的体力值不小于游戏轮数，则你获得一枚“燃”标记。",
	"#ranshang1": "战火燃尽英雄胆！",
	"#ranshang2": "尔等，竟如此歹毒！",
	"#hanyong1": "藤甲军从无对手，不服来战！",
	"#hanyong2": "犯我者，杀！",
	"#wutugu:die": "撤，快撤！",
	"#ranshang21": "战火燃尽英雄胆！",
	"#ranshang22": "尔等，竟如此歹毒！",
};

export const characterTitle = {
	wutugu: "霸体金刚",
};

export const characterIntro = {
	wutugu: "南蛮乌戈国主，身长丈二（约合现在2.77米），不食五谷，以生蛇恶兽为饭。身有鳞甲，刀箭不能侵。兀突骨乘骑巨象，头戴日月狼须帽，身披金珠缨络，两肋下露出生鳞甲，眼目中微有光芒。",
};

export const rank = "bm";

export const rarity = "epic";
