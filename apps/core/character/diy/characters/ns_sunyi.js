import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_sunyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["nsguolie"],
	},
};

export const skill = {
	nsguolie: {
		trigger: { player: "phaseDrawBefore" },
		check(event, player) {
			var h1 = player.getUseValue({ name: "sha" }, false);
			var h2 = player.getUseValue({ name: "guohe" });
			return (
				player.countCards("h", function (card) {
					if (get.color(card) == "red") {
						return h1 > 0;
					}
					return h2 > 0;
				}) > 2
			);
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.addTempSkill("nsguolie2");
		},
	},
	nsguolie2: {
		mod: {
			cardname(card, player) {
				var color = get.color(card, player);
				if (color == "red") {
					return "sha";
				}
				if (color == "black") {
					return "guohe";
				}
			},
			cardnature() {
				return false;
			},
			cardUsable() {
				return Infinity;
			},
			targetInRange() {
				return true;
			},
		},
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		sourceSkill: "nsguolie",
		filter(event, player) {
			var cards = [];
			game.getGlobalHistory("cardMove", function (evt) {
				if (evt.player == player) {
					return;
				}
				for (var i of evt.cards) {
					if (get.position(i, true) == "d") {
						cards.push(i);
					}
				}
			});
			return cards.length > 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			game.getGlobalHistory("cardMove", function (evt) {
				if (evt.player == player) {
					return;
				}
				if (evt.name == "cardsDiscard" && evt.parent.name == "orderingDiscard") {
					return;
				}
				for (var i of evt.cards) {
					if (get.position(i, true) == "d") {
						cards.push(i);
					}
				}
			});
			await player.gain(cards, "gain2");
		},
	},
};

export const translate = {
	ns_sunyi: "孙翊",
	nsguolie: "果烈",
	nsguolie2: "果烈",
	nsguolie_info: "摸牌阶段开始前，你可跳过此阶段。若如此做，你的红色牌均视为【杀】，黑色牌均视为【过河拆桥】且均无视距离与次数直到回合结束，且结束阶段，你获得本回合从你以外的区域内进入弃牌堆的所有牌。",
};

export const characterTitle = {
	ns_sunyi: "#g无民氏4251",
};

export const rank = "bp";

export const rarity = "epic";
