import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	taoqian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zhaohuo", "yixiang", "yirang"],
	},
};

export const skill = {
	zhaohuo: {
		audio: 2,
		audioname: ["re_taoqian"],
		trigger: { global: "dying" },
		forced: true,
		//priority:12,
		filter(event, player) {
			return event.player != player && player.maxHp > 1;
		},
		async content(event, trigger, player) {
			const num = player.maxHp - 1;
			await player.loseMaxHp(num, true);
			await player.draw(num);
		},
		ai: {
			neg: true,
		},
	},
	yixiang: {
		audio: 2,
		audioname: ["re_taoqian"],
		trigger: { target: "useCardToTargeted" },
		frequent: true,
		filter(event, player) {
			if (event.player.hp <= player.hp) {
				return false;
			}
			//if(event.targets.length>1) return false;
			var hs = player.getCards("h");
			var names = ["sha", "shan", "tao", "jiu", "du"];
			for (var i = 0; i < hs.length; i++) {
				names.remove(hs[i].name);
			}
			if (!names.length) {
				return false;
			}
			for (var i = 0; i < ui.cardPile.childElementCount; i++) {
				if (names.includes(ui.cardPile.childNodes[i].name)) {
					return true;
				}
			}
			return false;
		},
		usable: 1,
		async content(event, trigger, player) {
			var hs = player.getCards("h");
			var list = [];
			var names = ["sha", "shan", "tao", "jiu", "du"];
			for (var i = 0; i < hs.length; i++) {
				names.remove(hs[i].name);
			}
			for (var i = 0; i < ui.cardPile.childElementCount; i++) {
				if (names.includes(ui.cardPile.childNodes[i].name)) {
					list.push(ui.cardPile.childNodes[i]);
				}
			}
			if (list.length) {
				player.gain(list.randomGet(), "draw");
			}
		},
	},
	yirang: {
		audio: 2,
		audioname: ["re_taoqian"],
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			if (
				!player.countCards("he", function (card) {
					return get.type(card) != "basic";
				})
			) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current.maxHp > player.maxHp;
			});
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("yirang"), function (card, player, target) {
					return target.maxHp > player.maxHp;
				})
				.set("ai", function (target) {
					return (get.attitude(_status.event.player, target) - 2) * target.maxHp;
				})
				.forResult();
			if (result.bool) {
				const cards = player.getCards("he", function (card) {
					return get.type(card) != "basic";
				});
				const target = result.targets[0];
				const types = [];
				for (var i = 0; i < cards.length; i++) {
					types.add(get.type(cards[i], "trick"));
				}
				player.logSkill("yirang", target);
				await player.give(cards, target);
				await player.gainMaxHp(target.maxHp - player.maxHp, true);
				await player.recover(types.length);
				await game.delay();
			}
		},
	},
};

export const translate = {
	zhaohuo: "招祸",
	zhaohuo_info: "锁定技，当其他角色进入濒死状态时，你将体力上限调整为1点。若你的体力上限因此减少，则你摸X张牌（X为你以此法减少的体力上限）。",
	yixiang: "义襄",
	yixiang_info: "每名角色的回合限一次，当你成为一名角色使用牌的目标后，若该角色的体力值大于你的体力值，你可以随机获得牌堆里的一张你没有的基本牌。",
	yirang: "揖让",
	yirang_info: "出牌阶段开始时，你可以将所有非基本牌交给一名体力上限大于你的其他角色，然后调整体力上限至与该角色相同并回复X点体力（X为你以此法交给其的牌的类别数）。",
	taoqian: "手杀陶谦",
	taoqian_prefix: "手杀",
	"#zhaohuo1": "我获罪于天，致使徐州之民，受此大难！",
	"#zhaohuo2": "如此一来，徐州危矣……",
	"#yixiang1": "一方有难，八方应援。",
	"#yixiang2": "昔日有恩，还望此时来报。",
	"#yirang1": "明公切勿推辞！",
	"#yirang2": "万望明公可怜汉家城池为重！",
	"#taoqian:die": "悔不该差使小人，招此祸患……",
};

export const characterTitle = {
	taoqian: "膺秉温仁",
};

export const rank = "bm";

export const rarity = "rare";
