import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanhai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["suoliang", "qinbao"],
	},
};

export const skill = {
	//管亥
	suoliang: {
		audio: 2,
		trigger: { source: "damageSource" },
		logTarget: "player",
		usable: 1,
		filter(event, player) {
			return event.player != player && event.player.maxHp > 0 && event.player.countCards("he") > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player.choosePlayerCard(target, true, "he", [1, target.maxHp], "选择" + get.translation(target) + "的至多" + get.cnNumber(target.maxHp) + "张牌").forResult();
			if (result.bool) {
				await player.showCards(result.cards, get.translation(player) + "对" + get.translation(target) + "发动了【索粮】");
				const cards = result.cards.filter(card => {
					const suit = get.suit(card, target);
					if (suit != "heart" && suit != "club") {
						return false;
					}
					return lib.filter.canBeGained(card, target, player);
				});
				if (cards.length) {
					await player.gain(cards, target, "giveAuto", "bySelf");
				} else {
					await target.modedDiscard(result.cards, player);
				}
			}
		},
	},
	qinbao: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return (
				(event.card.name == "sha" || get.type(event.card, null, false) == "trick") &&
				game.hasPlayer(function (current) {
					return current != player && current.countCards("h") >= player.countCards("h");
				})
			);
		},
		async content(event, trigger, player) {
			var hs = player.countCards("h");
			trigger.directHit.addArray(
				game.filterPlayer(function (current) {
					return current != player && current.countCards("h") >= hs;
				})
			);
		},
		ai: {
			threaten: 1.4,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg?.target) {
					return false;
				}
				return (
					player.countCards("h", function (card) {
						return !ui.selected.cards.includes(card);
					}) <= arg.target.countCards("h")
				);
			},
		},
	},
};

export const translate = {
	guanhai: "管亥",
	suoliang: "索粮",
	suoliang_info: "每回合限一次。当你对其他角色造成伤害后，你可以选择并展示其的至多X张牌（X为其体力上限且至多为5）。若这些牌中有♥或♣牌，则你获得这些牌；否则你弃置这些牌。",
	qinbao: "侵暴",
	qinbao_info: "锁定技，当你使用【杀】或普通锦囊牌时，你令所有手牌数不小于你的其他角色不能响应此牌。",
	"#suoliang1": "奉上万石粮草，吾便退兵！",
	"#suoliang2": "听闻北海富庶，特来借粮。",
	"#qinbao1": "赤箓护身，神鬼莫当。",
	"#qinbao2": "头裹黄巾，代天征伐。",
	"#guanhai:die": "这红脸汉子，为何如此眼熟……",
};

export const characterTitle = {
	guanhai: "掠地劫州",
};

export const characterIntro = {
	guanhai: "管亥（生卒年不详），青州黄巾军渠帅，率军侵略北海，围北海相孔融于都昌。孔融派遣太史慈突围而出，前往平原向刘备求援，刘备率军来到，击退管亥。《三国演义》中管亥在单挑中为关羽斩杀。",
};

export const rank = "bp";

export const rarity = "rare";
