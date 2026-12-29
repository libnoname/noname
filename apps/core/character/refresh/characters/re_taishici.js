import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_taishici: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["tianyi", "hanzhan"],
		names: "太史|慈",
	},
};

export const skill = {
	hanzhan: {
		audio: 2,
		trigger: {
			global: "chooseToCompareBegin",
		},
		filter(event, player) {
			if (player == event.player) {
				return true;
			}
			if (event.targets) {
				return event.targets.includes(player);
			}
			return player == event.target;
		},
		logTarget(event, player) {
			if (player != event.player) {
				return event.player;
			}
			return event.targets || event.target;
		},
		prompt2(event, player) {
			return "令其改为使用随机的手牌进行拼点";
		},
		check(trigger, player) {
			var num = 0;
			var targets = player == trigger.player ? (trigger.targets ? trigger.targets.slice(0) : [trigger.target]) : [trigger.player];
			while (targets.length) {
				var target = targets.shift();
				if (target.getCards("h").length > 1) {
					num -= get.attitude(player, target);
				}
			}
			return num > 0;
		},
		async content(event, trigger, player) {
			const targets = player == trigger.player ? (trigger.targets ? trigger.targets.slice(0) : [trigger.target]) : [trigger.player];
			if (!trigger.fixedResult) {
				trigger.fixedResult = {};
			}
			for (const target of targets) {
				const hs = target.getCards("h");
				if (hs.length) {
					trigger.fixedResult[target.playerid] = hs.randomGet();
				}
			}
		},
		group: "hanzhan_gain",
		subfrequent: ["gain"],
	},
	hanzhan_gain: {
		trigger: {
			global: "chooseToCompareAfter",
		},
		audio: "hanzhan",
		sourceSkill: "hanzhan",
		filter(event, player) {
			if (event.preserve) {
				return false;
			}
			if (player != event.player && player != event.target && (!event.targets || !event.targets.includes(player))) {
				return false;
			}
			for (var i of event.lose_list) {
				if (Array.isArray(i[1])) {
					for (var j of i[1]) {
						if (get.name(j, i[0]) == "sha" && get.position(j, true) == "o") {
							return true;
						}
					}
				} else {
					var j = i[1];
					if (get.name(j, i[0]) == "sha" && get.position(j, true) == "o") {
						return true;
					}
				}
			}
			return false;
		},
		frequent: true,
		prompt2(event, player) {
			var cards = [],
				max = 0;
			for (var i of event.lose_list) {
				if (Array.isArray(i[1])) {
					for (var j of i[1]) {
						if (get.name(j, i[0]) == "sha" && get.position(j, true) == "o") {
							var num = get.number(j, i[0]);
							if (num > max) {
								cards = [];
								max = num;
							}
							if (num == max) {
								cards.push(j);
							}
						}
					}
				} else {
					var j = i[1];
					if (get.name(j, i[0]) == "sha" && get.position(j, true) == "o") {
						var num = get.number(j, i[0]);
						if (num > max) {
							cards = [];
							max = num;
						}
						if (num == max) {
							cards.push(j);
						}
					}
				}
			}
			return "获得" + get.translation(cards);
		},
		async content(event, trigger, player) {
			const cards = [];
			let max = 0;
			for (const entry of trigger.lose_list) {
				const owner = entry[0];
				const item = entry[1];
				if (Array.isArray(item)) {
					for (const j of item) {
						if (get.name(j, owner) === "sha" && get.position(j, true) === "o") {
							const num = get.number(j, owner);
							if (num > max) {
								cards.length = 0;
								max = num;
							}
							if (num === max) {
								cards.push(j);
							}
						}
					}
				} else {
					const j = item;
					if (get.name(j, owner) === "sha" && get.position(j, true) === "o") {
						const num = get.number(j, owner);
						if (num > max) {
							cards.length = 0;
							max = num;
						}
						if (num === max) {
							cards.push(j);
						}
					}
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
	},
};

export const translate = {
	re_taishici: "界太史慈",
	re_taishici_prefix: "界",
	hanzhan: "酣战",
	hanzhan_gain: "酣战",
	hanzhan_info: "①当你发起拼点时，或成为拼点的目标时，你可以令对方选择拼点牌的方式改为随机选择一张手牌。②当你拼点结束后，你可以获得本次拼点的拼点牌中点数最大的【杀】。",
	"#hanzhan1": "伯符，且与我一战！",
	"#hanzhan2": "与君酣战，快哉快哉！",
	"#re_taishici:die": "无妄之灾，难以避免……",
	"#tianyi_re_taishici1": "天降大任，速战解围！",
	"#tianyi_re_taishici2": "义不从之，天必不佑！",
};

export const characterTitle = {
	re_taishici: "信义笃烈",
};

export const rank = "b";

export const rarity = "rare";
