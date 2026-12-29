import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jiangqing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcshangyi", "dcniaoxiang"],
		dieAudios: ["jiangqin.mp3"],
	},
};

export const skill = {
	//蒋钦
	dcshangyi: {
		audio: "shangyi",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.dcshangyi.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player;
		},
		async content(event, trigger, player) {
			const target = event.target;
			await target.viewHandcards(player);
			if (!target.countCards("h")) {
				return;
			}
			await player.discardPlayerCard(target, "h", [1, 2], "visible", `是否弃置${get.translation(target)}不同花色的黑色牌至多各一张？`).set("filterButton", button => {
				if (get.color(button.link) !== "black") {
					return false;
				}
				return ui.selected.buttons?.every(buttonx => {
					return get.suit(buttonx.link) !== get.suit(button.link);
				});
			});
		},
		ai: {
			order: 6,
			result: {
				player: 0.5,
				target(player, target) {
					if (!target.countCards("h")) {
						return 1;
					}
					return -2;
				},
			},
		},
	},
	dcniaoxiang: {
		audio: "zniaoxiang",
		trigger: { player: "useCardToPlayered" },
		forced: true,
		filter(event, player) {
			if (!event.target.inRange(player)) {
				return false;
			}
			return event.card.name === "sha" && !event.getParent().directHit.includes(event.target);
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const id = trigger.target.playerid;
			const map = trigger.getParent().customArgs;
			if (!map[id]) {
				map[id] = {};
			}
			if (typeof map[id].shanRequired === "number") {
				map[id].shanRequired++;
			} else {
				map[id].shanRequired = 2;
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg.target.inRange(player)) {
					return false;
				}
				if (arg.card.name !== "sha" || arg.target.countCards("h", "shan") > 1) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	dc_jiangqing: "新杀蒋钦",
	dc_jiangqing_prefix: "新杀",
	dcshangyi: "尚义",
	dcshangyi_info: "出牌阶段限一次，你可以令一名其他角色观看你的手牌，然后你观看其手牌并可以弃置其中不同花色的黑色牌至多各一张。",
	dcniaoxiang: "鸟翔",
	dcniaoxiang_info: "锁定技，你使用【杀】指定目标后，若你在其攻击范围内，其需要额外使用一张【闪】来抵消此【杀】。",
	"#jiangqin:die": "竟……破我阵法……",
};

export const characterTitle = {
	dc_jiangqing: "祁奚之器",
};

export const rank = "b";

export const rarity = "rare";
