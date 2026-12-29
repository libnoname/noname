import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mobilejingce"],
	},
};

export const skill = {
	//界郭笨
	mobilejingce: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			var num = 0;
			game.getGlobalHistory("cardMove", function (evt) {
				if (evt.name != "cardsDiscard") {
					return;
				}
				var evtx = evt.getParent();
				if (evtx.name != "orderingDiscard") {
					return false;
				}
				var evt2 = evtx.relatedEvent || evtx.getParent();
				if (evt2 && (evt2.name == "useCard" || evt2.name == "respond")) {
					num += evt.cards.length;
				}
			});
			return num >= player.hp;
		},
		async content(event, trigger, player) {
			player.draw(2);
		},
		group: "mobilejingce_count",
		intro: {
			content(num, player) {
				if (num == 0) {
					return "一张都没有？就这？";
				}
				if (num < player.hp) {
					return "才" + get.cnNumber(num) + "张？就这？";
				}
				return "卧槽，牛逼啊，居然" + get.cnNumber(num) + "张了！";
			},
		},
	},
	mobilejingce_count: {
		trigger: {
			global: ["cardsDiscardEnd", "phaseBefore"],
			player: "phaseAfter",
		},
		silent: true,
		firstDo: true,
		sourceSkill: "mobilejingce",
		filter(evt, player) {
			if (evt.name == "phase") {
				return true;
			}
			if (player != _status.currentPhase) {
				return false;
			}
			var evtx = evt.getParent();
			if (evtx.name != "orderingDiscard") {
				return false;
			}
			var evt2 = evtx.relatedEvent || evtx.getParent();
			return evt2 && (evt2.name == "useCard" || evt2.name == "respond");
		},
		async content(event, trigger, player) {
			if (trigger.name == "phase") {
				player.unmarkSkill("mobilejingce");
			} else {
				var num = 0;
				game.getGlobalHistory("cardMove", function (evt) {
					if (evt.name != "cardsDiscard") {
						return;
					}
					var evtx = evt.getParent();
					if (evtx.name != "orderingDiscard") {
						return false;
					}
					var evt2 = evtx.relatedEvent || evtx.getParent();
					if (evt2 && (evt2.name == "useCard" || evt2.name == "respond")) {
						num += evt.cards.length;
					}
				});
				player.storage.mobilejingce = num;
				player.markSkill("mobilejingce");
			}
		},
	},
};

export const translate = {
	xin_guohuai: "手杀界郭淮",
	xin_guohuai_prefix: "手杀界",
	mobilejingce: "精策",
	mobilejingce_info: "结束阶段，若此回合因使用或打出而置入弃牌堆的牌的数量不小于你的体力值，则你可以摸两张牌。",
	"#mobilejingce1": "得一寸，进一尺。",
	"#mobilejingce2": "良策佐君王，率征万精兵。",
	"#xin_guohuai:die": "穷寇莫追……",
};

export const characterTitle = {
	xin_guohuai: "垂问秦雍",
};

export const rank = "b";

export const rarity = "rare";
