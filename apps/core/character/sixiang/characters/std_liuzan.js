import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_liuzan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stdfenyin"],
	},
};

export const skill = {
	//留赞
	stdfenyin: {
		audio: "fenyin",
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += 2;
			player.addTempSkill("stdfenyin_discard");
		},
		subSkill: {
			discard: {
				mod: {
					aiOrder(player, card, num) {
						if (typeof card == "object" && player == _status.currentPhase) {
							var evt = player.getLastUsed();
							if (evt && evt.card && get.color(evt.card) != "none" && get.color(card) != "none" && get.color(evt.card) != get.color(card)) {
								return num + 10;
							}
						}
					},
				},
				audio: "stdfenyin",
				trigger: { player: "useCard" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					if (!player.countCards("he")) {
						return false;
					}
					if (_status.currentPhase != player) {
						return false;
					}
					var color2 = get.color(event.card);
					var evt = player.getLastUsed(1);
					if (!evt) {
						return false;
					}
					var color1 = get.color(evt.card);
					return color1 && color2 && color1 != "none" && color2 != "none" && color1 == color2;
				},
				async content(event, trigger, player) {
					await player.chooseToDiscard("he", true);
				},
			},
		},
	},
};

export const translate = {
	std_liuzan: "标留赞",
	std_liuzan_prefix: "标",
	stdfenyin: "奋音",
	stdfenyin_info: "摸牌阶段，你可以额外摸两张牌；若如此做，本回合你使用牌时，若此牌颜色与你使用的上一张牌颜色相同，你须弃置一张牌。",
};

export const characterTitle = {
	std_liuzan: "抗音而歌",
};

export const rank = "a";

export const rarity = "epic";
