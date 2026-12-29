import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wuxian: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["clanyirong", "clanguixiang", "clanmuyin"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//族吴苋
	clanyirong: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			var num1 = player.countCards("h"),
				num2 = player.getHandcardLimit();
			return num1 != num2;
		},
		selectCard() {
			var player = _status.event.player;
			var num1 = player.countCards("h"),
				num2 = player.getHandcardLimit();
			if (num1 > num2) {
				return num1 - num2;
			}
			return [0, 1];
		},
		filterCard(card, player) {
			var num1 = player.countCards("h"),
				num2 = player.getHandcardLimit();
			return num1 > num2;
		},
		check(card) {
			var player = _status.event.player;
			if (
				player.countCards("h", function (card) {
					return lib.skill.clanyirong.checkx(card) > 0;
				}) +
					1 <
				player.countCards("h") - player.getHandcardLimit()
			) {
				return 0;
			}
			return lib.skill.clanyirong.checkx(card);
		},
		checkx(card) {
			var num = 1;
			if (_status.event.player.getUseValue(card, null, true) <= 0) {
				num = 1.5;
			}
			return (15 - get.value(card)) * num;
		},
		prompt() {
			var player = _status.event.player;
			var num1 = player.countCards("h"),
				num2 = player.getHandcardLimit();
			var str = '<span class="text center">';
			if (num1 > num2) {
				str += "弃置" + get.cnNumber(num1 - num2) + "张牌，然后手牌上限+1。";
			} else {
				str += "摸" + get.cnNumber(num2 - num1) + "张牌，然后手牌上限-1。";
			}
			str += "<br>※当前手牌上限：" + num2;
			var num3 = (_status.event.getParent().phaseIndex || 0) + 1;
			if (num3 > 0) {
				str += "；阶段数：" + num3;
			}
			str += "</span>";
			return str;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			if (cards.length) {
				lib.skill.chenliuwushi.change(player, 1);
				return;
			}
			const num1 = player.countCards("h");
			const num2 = player.getHandcardLimit();
			if (num1 < num2) {
				await player.draw(num2 - num1);
			}
			lib.skill.chenliuwushi.change(player, -1);
		},
		ai: {
			order(item, player) {
				var num = player.getHandcardLimit(),
					numx = (_status.event.getParent().phaseIndex || 0) + 1;
				if (num == 5 && numx == 4 && player.getStat("skill").clanyirong) {
					return 0;
				}
				if (player.countCards("h") == num + 1 && num != 2 && (num <= 4 || (num > 4 && numx > 4))) {
					return 10;
				}
				return 0.5;
			},
			result: { player: 1 },
			threaten: 5,
		},
	},
	clanguixiang: {
		audio: 2,
		trigger: { player: "phaseChange" },
		forced: true,
		filter(event, player) {
			if (event.phaseList[event.num].startsWith("phaseUse")) {
				return false;
			}
			const num1 = player.getHandcardLimit() - 1,
				num2 = event.num - player.getHistory("skipped").length;
			return num1 == num2;
		},
		async content(event, trigger, player) {
			trigger.phaseList[trigger.num] = `phaseUse|${event.name}`;
			await game.delayx();
		},
	},
};

export const translate = {
	clan_wuxian_prefix: "族",
	clan_wuxian: "族吴苋",
	clanyirong: "移荣",
	clanyirong_info: "出牌阶段限两次。若你的手牌数：小于X，则你可以将手牌摸至X张，然后X-1；大于X，则你可以将手牌弃置至X张，然后X+1。（X为你的手牌上限）",
	clanguixiang: "贵相",
	clanguixiang_info: "锁定技，你本回合的第X个阶段开始前（X为你的手牌上限），若此阶段不为出牌阶段，则你终止此阶段，改为进行一个出牌阶段。",
	"#clanyirong1": "花开彼岸，繁荣不减当年。",
	"#clanyirong2": "移花接木，花容更胜从前。",
	"#clanguixiang1": "女相显贵，凤仪从龙。",
	"#clanguixiang2": "正官七杀，天生富贵。",
	"#clan_wuxian:die": "玄德东征，何日归还？",
	"#clanmuyin_clan_wuxian1": "吴门隆盛，闻钟而鼎食。",
	"#clanmuyin_clan_wuxian2": "吴氏一族，感明君青睐。",
};

export const characterTitle = {
	clan_wuxian: "庄姝晏晏",
};

export const rank = "a";

export const rarity = "legend";
