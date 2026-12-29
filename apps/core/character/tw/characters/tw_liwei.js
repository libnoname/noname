import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_liwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twjiaohua"],
	},
};

export const skill = {
	//李遗
	twjiaohua: {
		audio: 2,
		trigger: { global: "gainAfter" },
		filter(event, player) {
			if (event.getParent().name != "draw") {
				return false;
			}
			if (event.player != player && !event.player.isMinHp()) {
				return false;
			}
			var cards = event.cards,
				list = ["basic", "trick", "equip"];
			for (var card of cards) {
				if (list.includes(get.type2(card))) {
					list.remove(get.type2(card));
				}
			}
			for (var type of event.player.getStorage("twjiaohua_gained")) {
				if (list.includes(type)) {
					list.remove(type);
				}
			}
			return list.length > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		prompt2(event, player) {
			var cards = event.cards,
				list = ["basic", "trick", "equip"];
			for (var card of cards) {
				if (list.includes(get.type2(card))) {
					list.remove(get.type2(card));
				}
			}
			for (var type of event.player.getStorage("twjiaohua_gained")) {
				if (list.includes(type)) {
					list.remove(type);
				}
			}
			var name = event.player == player ? "你" : get.translation(event.player);
			return (
				"令" +
				name +
				"从牌堆或弃牌堆中获得一张" +
				(event.player.isUnderControl(true)
					? list
							.map(i => get.translation(i) + "牌")
							.join("、")
							.replace(/(.*)、/, "$1或")
					: "本次未获得的类别的牌")
			);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.player.addTempSkill("twjiaohua_gained");
			const cards = trigger.cards;
			const list = ["basic", "trick", "equip"];
			for (const card of cards) {
				if (list.includes(get.type2(card))) {
					list.remove(get.type2(card));
				}
			}
			for (const type of trigger.player.getStorage("twjiaohua_gained")) {
				if (list.includes(type)) {
					list.remove(type);
				}
			}
			list.randomSort();
			const card = get.cardPile(card => {
				return list.includes(get.type2(card));
			});
			if (card) {
				trigger.player.gain({ cards: [card], animate: "gain2" });
				trigger.player.markAuto("twjiaohua_gained", [get.type2(card)]);
			}
		},
		subSkill: {
			gained: { onremove: true, charlotte: true },
		},
	},
};

export const translate = {
	tw_liwei: "TW李遗",
	tw_liwei_prefix: "TW",
	twjiaohua: "教化",
	twjiaohua_info: "当你或体力值最小的其他角色因摸牌而得到牌后，你可以令该角色从牌堆或弃牌堆中获得一张本次未获得的类别的牌（每种类别每回合限一次）。",
	"#twjiaohua1": "教民崇化，以定南疆。",
	"#twjiaohua2": "知礼数，崇王化，则民不复叛矣。",
	"#tw_liwei:die": "安南重任，万不可轻之……",
};

export const characterTitle = {
	tw_liwei: "伏被俞元",
};

export const rank = "ap";

export const rarity = "legend";
