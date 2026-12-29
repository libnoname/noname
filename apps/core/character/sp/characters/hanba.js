import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanba: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["fentian", "zhiri"],
		names: "null|null",
	},
};

export const skill = {
	fentian: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			if (player.countCards("h") >= player.hp) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return player != current && player.inRange(current) && current.countCards("he");
			});
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("焚天：选择一名攻击范围内的角色，将其一张牌置于你的武将牌上", true, function (card, player, target) {
					return player != target && player.inRange(target) && target.countCards("he") > 0;
				})
				.set("ai", function (target) {
					return -get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("fentian", result.targets);
				event.target = result.targets[0];
				const result2 = await player.choosePlayerCard(result.targets[0], "he", true).forResult();
				if (result2.bool) {
					const addNext = player.addToExpansion(result2.links, event.target, "give");
					addNext.gaintag.add("fentian");
					await addNext;
				}
			} else {
				event.finish();
				return;
			}
		},
		mod: {
			attackRange(from, distance) {
				return distance + from.getExpansions("fentian").length;
			},
		},
	},
	zhiri: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		audio: 2,
		skillAnimation: true,
		animationColor: "fire",
		derivation: "xintan",
		filter(event, player) {
			return player.getExpansions("fentian").length >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.loseMaxHp();
			player.storage.zhiri = true;
			player.addSkills("xintan");
		},
		ai: {
			combo: "fentian",
		},
	},
	xintan: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filter(event, player) {
			return player.getExpansions("fentian").length >= 2;
		},
		filterTarget: true,
		prompt: "移去两张“焚”并令一名角色失去1点体力",
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseCardButton(2, "移去两张“焚”并令" + get.translation(target) + "失去1点体力", player.getExpansions("fentian"), true).forResult();
			if (result.bool) {
				await player.loseToDiscardpile(result.links);
				await target.loseHp();
			}
		},
		ai: {
			order: 8,
			result: { target: -1 },
			combo: "fentian",
		},
	},
};

export const translate = {
	hanba: "旱魃",
	xintan: "心惔",
	xintan_info: "出牌阶段限一次，你可以移去两张「焚」并选择一名角色，该角色失去1点体力。",
	fentian: "焚天",
	fentian_info: "锁定技，结束阶段开始时，若你的手牌数少于体力值，你须选择一名攻击范围内的角色，将其一张牌置于你的武将牌上，称为「焚」。锁定技，你的攻击范围+X（X为「焚」的数量）。",
	zhiri: "炙日",
	zhiri_info: `觉醒技，准备阶段开始时，若你的「焚」的数量不小于3，你减1点体力上限，然后获得技能${get.poptip("xintan")}。`,
	"#fentian1": "烈火燎原，焚天灭地！",
	"#fentian2": "骄阳似火，万物无生！",
	"#zhiri1": "好舒服，这太阳的力量！",
	"#zhiri2": "你以为这样就已经结束了？",
	"#hanba:die": "应龙，是你在呼唤我吗……",
	"#xintan1": "让心中之火慢慢吞噬你吧！哈哈哈哈哈哈……",
	"#xintan2": "人人心中都有一团欲望之火！",
};

export const characterTitle = {
	hanba: "如惔如焚",
};

export const characterIntro = {
	hanba: "中国古代神话传说中引起旱灾的怪物。《诗·大雅·云汉》：“旱魃为虐，如惔如焚。”",
};

export const rank = "c";

export const rarity = "junk";
