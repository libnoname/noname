import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scs_sunzhang: {
		sex: "male",
		group: "qun",
		hp: 0,
		skills: ["scszimou"],
		isUnseen: true,
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	//孙璋
	scszimou: {
		audio: 1,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			var evt = event.getParent("phaseUse");
			if (!evt || evt.player != player) {
				return false;
			}
			var num = player.getHistory("useCard", evtx => evtx.getParent("phaseUse") == evt).length;
			return num == 2 || num == 4 || num == 6;
		},
		async content(event, trigger, player) {
			var evt = trigger.getParent("phaseUse");
			var num = player.getHistory("useCard", evtx => evtx.getParent("phaseUse") == evt).length;
			var cards = [];
			if (num == 2) {
				var card = get.cardPile2(card => {
					return ["jiu", "xionghuangjiu"].includes(card.name);
				});
				if (card) {
					cards.push(card);
				}
			} else if (num == 4) {
				var card = get.cardPile2(card => {
					return card.name == "sha";
				});
				if (card) {
					cards.push(card);
				}
			} else if (num == 6) {
				var card = get.cardPile2(card => {
					return card.name == "juedou";
				});
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
};

export const translate = {
	scs_sunzhang: "孙璋",
	scszimou: "自谋",
	scszimou_info: "锁定技，出牌阶段，当你使用第二/四/六张牌时，你从牌堆中获得一张【酒】/【杀】/【决斗】。",
	"#scszimou1": "在宫里当差，还不是为这利字！",
};

export const characterTitle = {
	scs_sunzhang: "半身执礼",
};

export const rank = "bp";

export const rarity = "rare";
