import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["keji", "qinxue", "rebotu"],
	},
};

export const skill = {
	rebotu: {
		audio: "botu",
		trigger: { player: "phaseEnd" },
		frequent: true,
		filter(event, player) {
			if (player.countMark("rebotu_used") >= Math.min(3, game.countPlayer())) {
				return false;
			}
			var suits = [];
			game.getGlobalHistory("cardMove", function (evt) {
				if (suits.length >= 4) {
					return;
				}
				if (evt.name == "lose") {
					if (evt.position == ui.discardPile) {
						for (var i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				} else {
					if (evt.name == "cardsDiscard") {
						for (var i of evt.cards) {
							suits.add(get.suit(i, false));
						}
					}
				}
			});
			return suits.length >= 4;
		},
		async content(event, trigger, player) {
			player.addTempSkill("rebotu_used", "roundStart");
			player.addMark("rebotu_used", 1, false);
			player.insertPhase();
		},
		group: "rebotu_mark",
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
			mark: {
				trigger: {
					global: ["loseAfter", "cardsDiscardAfter"],
					player: "phaseAfter",
				},
				forced: true,
				firstDo: true,
				silent: true,
				filter(event, player) {
					if (event.name == "phase") {
						return true;
					}
					if (player != _status.currentPhase) {
						return false;
					}
					if (event.name == "lose") {
						return event.position == ui.discardPile;
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name == "phase") {
						player.unmarkSkill("rebotu_mark");
						return;
					}
					const suits = [];
					game.getGlobalHistory("cardMove", evt => {
						if (suits.length >= 4) {
							return false;
						}
						if (evt.name == "lose") {
							if (evt.position == ui.discardPile) {
								for (const c of evt.cards) {
									suits.add(get.suit(c, false));
								}
							}
						} else if (evt.name == "cardsDiscard") {
							for (const c of evt.cards) {
								suits.add(get.suit(c, false));
							}
						}
						return false;
					});
					player.storage.rebotu_mark = suits;
					player.markSkill("rebotu_mark");
				},
				intro: {
					onunmark: true,
					content: "本回合已有$花色的牌进入过弃牌堆",
				},
			},
		},
	},
	botu: {
		audio: 2,
		trigger: { player: "phaseAfter" },
		frequent: true,
		filter(event, player) {
			var history = player.getHistory("useCard", function (evt) {
				return evt.isPhaseUsing();
			});
			var suits = [];
			for (var i = 0; i < history.length; i++) {
				var suit = get.suit(history[i].card);
				if (suit) {
					suits.add(suit);
				}
			}
			return suits.length == 4;
		},
		async content(event, trigger, player) {
			player.insertPhase();
		},
	},
	qinxue: {
		skillAnimation: true,
		animationColor: "wood",
		audio: 2,
		juexingji: true,
		derivation: "gongxin",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		forced: true,
		filter(event, player) {
			if (player.countCards("h") >= player.hp + 2) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const { name } = event;
			player.awakenSkill(name);
			await player.loseMaxHp();
			await player.chooseDrawRecover(2, true);
			await player.addSkills("gongxin");
		},
	},
};

export const translate = {
	re_lvmeng: "界吕蒙",
	re_lvmeng_prefix: "界",
	qinxue: "勤学",
	qinxue_info: `觉醒技，准备阶段或结束阶段开始时，若你的手牌数减体力值大于1，则你减1点体力上限，回复1点体力或摸两张牌，获得技能${get.poptip("gongxin")}。`,
	botu: "博图",
	botu_info: "回合结束时，若你本回合出牌阶段内使用的牌包含四种花色，则你可以进行一个额外回合。",
	rebotu: "博图",
	rebotu_info: "每轮限X次。回合结束时，若本回合内置入弃牌堆的牌中包含至少四种花色，则你可获得一个额外的回合。（X为存活角色数且至多为3）",
	"#qinxue1": "勤以修身，学以报国。",
	"#qinxue2": "兵书熟读，了然于胸。",
	"#botu1": "今日起兵，渡江攻敌！",
	"#botu2": "时机已到，全军出击！",
	"#re_lvmeng:die": "你，给我等着！",
	"#keji_re_lvmeng1": "蓄力待时，不争首功。",
	"#keji_re_lvmeng2": "最好的机会，还在等着我。",
	"#gongxin_re_lvmeng1": "哼，早知如此。",
	"#gongxin_re_lvmeng2": "洞若观火，运筹帷幄。",
};

export const characterTitle = {
	re_lvmeng: "士别三日",
};

export const rank = "b";

export const rarity = "rare";
