import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_tianfeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sijian", "dcsuishi"],
		dieAudios: ["tianfeng"],
	},
};

export const skill = {
	//田丰
	dcsuishi: {
		audio: "suishi",
		trigger: {
			global: ["dying", "dieAfter"],
		},
		forced: true,
		logAudio(event, player, name) {
			if (name === "dying") {
				return "suishi1.mp3";
			}
			return "suishi2.mp3";
		},
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			if (event.name === "dying") {
				return event.reason?.name === "damage" && event.reason.source?.group === player.group;
			}
			return event.player?.group === player.group && player.countCards("h");
		},
		async content(event, trigger, player) {
			if (trigger.name === "dying") {
				await player.draw();
			} else {
				await player.chooseToDiscard("h", [1, Infinity], true, "allowChooseAll").set("ai", card => {
					if (get.player().countCards("h") - ui.selected.cards.length > 1) {
						return 2 - get.value(card);
					}
					return 4 - get.value(card);
				});
			}
		},
		ai: {
			halfneg: true,
		},
	},
};

export const translate = {
	dc_tianfeng: "新杀田丰",
	dc_tianfeng_prefix: "新杀",
	dcsuishi: "随势",
	dcsuishi_info: "锁定技，其他角色进入濒死时，若伤害来源与你势力相同，你摸一张牌；其他角色死亡时，若其势力与你相同，你弃置至少一张手牌。",
};

export const characterTitle = {
	dc_tianfeng: "河北瑰杰",
};

export const rank = "b";

export const rarity = "rare";
