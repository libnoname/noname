import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lifeng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["tunchu", "shuliang"],
	},
};

export const skill = {
	tunchu: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		frequent: true,
		preHidden: true,
		locked: false,
		filter(event, player) {
			if (event.numFixed || player.getExpansions("tunchu").length) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			player.addTempSkill("tunchu_choose", "phaseDrawAfter");
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		mod: {
			cardEnabled(card, player) {
				if (player.getExpansions("tunchu").length && card.name == "sha") {
					return false;
				}
			},
		},
		subSkill: {
			choose: {
				trigger: { player: "phaseDrawEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.removeSkill("tunchu_choose");
					const nh = player.countCards("h");
					if (nh) {
						const result = await player
							.chooseCard("h", [1, nh], "将任意张手牌置于你的武将牌上", "allowChooseAll")
							.set("ai", function (card) {
								var player = _status.event.player;
								var count = game.countPlayer(function (current) {
									return get.attitude(player, current) > 2 && current.hp - current.countCards("h") > 1;
								});
								if (ui.selected.cards.length >= count) {
									return -get.value(card);
								}
								return 5 - get.value(card);
							})
							.forResult();
						if (result.bool) {
							const next = player.addToExpansion(result.cards, player, "giveAuto");
							next.gaintag.add("tunchu");
							await next;
						}
					}
				},
			},
		},
	},
	shuliang: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return player.getExpansions("tunchu").length > 0 && event.player.countCards("h") < event.player.hp && event.player.isIn();
		},
		async content(event, trigger, player) {
			const goon = get.attitude(player, trigger.player) > 0;
			const result = await player
				.chooseCardButton(get.prompt("shuliang", trigger.player), player.getExpansions("tunchu"))
				.set("ai", function () {
					if (_status.event.goon) {
						return 1;
					}
					return 0;
				})
				.set("goon", goon)
				.forResult();
			if (result.bool) {
				player.logSkill("shuliang", trigger.player);
				await player.loseToDiscardpile(result.links);
				await trigger.player.draw(2);
			}
		},
		ai: { combo: "tunchu" },
	},
};

export const translate = {
	tunchu: "屯储",
	tunchu_info: "摸牌阶段，若你没有「粮」，你可以多摸两张牌。若如此做，摸牌阶段结束时，你可以将任意张手牌置于你的武将上，称为「粮」，只要你的武将牌上有「粮」，你便不能使用【杀】。",
	shuliang: "输粮",
	shuliang_info: "一名角色的结束阶段开始时，若其手牌数少于体力值，你可以移去一张「粮」，然后该角色摸两张牌。",
	"#tunchu1": "屯粮事大，暂不与尔等计较。",
	"#tunchu2": "屯粮待战，莫动刀枪。",
	"#shuliang1": "将军驰劳，酒肉慰劳。",
	"#shuliang2": "将军，牌来了。",
	"#lifeng:die": "吾，有负丞相重托……",
};

export const rank = "bp";

export const rarity = "legend";
