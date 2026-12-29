import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsp_guanyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["new_rewusheng", "danji"],
	},
};

export const skill = {
	danji: {
		audio: 2,
		skillAnimation: true,
		animationColor: "water",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		derivation: ["mashu", "nuzhan"],
		filter(event, player) {
			var zhu = get.zhu(player);
			if (zhu && zhu.isZhu) {
				var name = zhu.name;
				while (name.indexOf("_") != -1) {
					name = name.slice(name.indexOf("_") + 1);
				}
				if (name.indexOf("liubei") == 0) {
					return false;
				}
			}
			return !player.storage.danji && player.countCards("h") > player.hp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.loseMaxHp();
			player.addSkills(["mashu", "nuzhan"]);
		},
		ai: {
			maixie: true,
			skillTagFilter: (player, tag, arg) => {
				if (tag === "maixie") {
					if (player.hp < 2 || player.storage.danji || player.hasSkill("nuzhan") || player.countCards("h") !== player.hp) {
						return false;
					}
					let zhu = get.zhu(player);
					if (zhu && zhu.isZhu) {
						let name = zhu.name;
						while (name.indexOf("_") !== -1) {
							name = name.slice(name.indexOf("_") + 1);
						}
						if (name.indexOf("liubei") == 0) {
							return false;
						}
					}
					return true;
				}
			},
			effect: {
				target: (card, player, target) => {
					let hs = target.countCards("h");
					if (target.hp < 3 || target.storage.danji || target.hasSkill("nuzhan") || hs > target.hp + 1) {
						return;
					}
					let zhu = get.zhu(target);
					if (zhu && zhu.isZhu) {
						let name = zhu.name;
						while (name.indexOf("_") !== -1) {
							name = name.slice(name.indexOf("_") + 1);
						}
						if (name.indexOf("liubei") == 0) {
							return;
						}
					}
					if (get.tag(card, "draw")) {
						return 1.6;
					}
					if (get.tag(card, "lose") || get.tag(card, "discard")) {
						return [1, -0.8];
					}
					if (hs === target.hp && get.tag(card, "damage")) {
						return [1, target.hp / 3];
					}
					if (hs > target.hp && target.hp > 3 && (card.name === "shan" || card.name === "wuxie")) {
						return "zeroplayertarget";
					}
				},
			},
			combo: "new_rewusheng",
		},
	},
	nuzhan: {
		popup: false,
		silent: true,
		firstDo: true,
		trigger: { player: "useCard1" },
		filter(event, player) {
			return event.card && event.card.name == "sha" && event.addCount !== false && event.cards && event.cards.length == 1 && get.type(event.cards[0], "trick") == "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.addCount = false;
			if (player.stat[player.stat.length - 1].card.sha > 0) {
				player.stat[player.stat.length - 1].card.sha--;
			}
		},
		ai: {
			combo: "wusheng",
		},
		group: "nuzhan2",
	},
	nuzhan2: {
		audio: "nuzhan",
		trigger: { player: "useCard1" },
		forced: true,
		popup: false,
		silent: true,
		firstDo: true,
		sourceSkill: "nuzhan",
		filter(event, player) {
			return event.card && event.card.name == "sha" && event.cards && event.cards.length == 1 && get.type(event.cards[0]) == "equip";
		},
		async content(event, trigger, player) {
			trigger.baseDamage++;
		},
	},
};

export const translate = {
	jsp_guanyu: "SP关羽",
	jsp_guanyu_prefix: "SP",
	nuzhan: "怒斩",
	nuzhan2: "怒斩",
	nuzhan_info: "锁定技，你使用的由一张锦囊牌转化的【杀】不计入出牌阶段的次数限制；锁定技，你使用的由一张装备牌转化的【杀】的伤害值基数+1。",
	danji: "单骑",
	danji_info: `觉醒技，准备阶段开始时，若你的手牌数大于你的体力值且本局游戏的主公不为刘备，你减1点体力上限，然后获得${get.poptip("mashu")}和${get.poptip("nuzhan")}。`,
	"#danji1": "单骑护嫂千里，只为桃园之义！",
	"#danji2": "独身远涉，赤心归国！",
	"#jsp_guanyu:die": "樊城一去，死亦无惧！",
	"#wusheng_jsp_guanyu1": "以义传魂，以武入圣！",
	"#wusheng_jsp_guanyu2": "义击逆流，武安黎庶。",
};

export const characterTitle = {
	jsp_guanyu: "汉寿亭侯",
};

export const rank = "c";

export const rarity = "junk";
