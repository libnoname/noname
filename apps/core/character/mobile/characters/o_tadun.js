import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_tadun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["youlve", "lianxi"],
	},
};

export const skill = {
	// OP蹋顿
	youlve: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player, triggername) {
			return event.getl?.(player)?.cards2?.length;
		},
		filter(event, player) {
			if (_status.currentPhase == player || !player.countDiscardableCards(player, "he")) {
				return false;
			}
			return event.getParent(3).name != "youlve";
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseToDiscard("he", true, "游掠：请弃置一张牌").set("ai", card => {
				const player = get.player();
				if (get.name(card) == "sha" && player.hasValueTarget({ name: "sha" }, false) && player.hasSkill("lianxi")) {
					return 10;
				}
				return 6 - get.value(card);
			});
		},
		group: "youlve_draw",
		subSkill: {
			draw: {
				audio: "youlve",
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				getIndex(event, player, triggername) {
					return event.getg?.(player)?.length;
				},
				filter(event, player) {
					if (_status.currentPhase != player) {
						return false;
					}
					return event.getParent(2).name != "youlve_draw";
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw("nodelay");
				},
			},
		},
	},
	lianxi: {
		audio: 2,
		mod: {
			ignoredHandcard(card, player) {
				if (get.name(card) == "sha") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && get.name(card) == "sha") {
					return false;
				}
			},
		},
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard" || !player.hasUseTarget({ name: "sha", isCard: true }, false)) {
				return false;
			}
			return event.getl?.(player)?.cards2?.some(card => get.name(card) == "sha");
		},
		direct: true,
		locked: false,
		async content(event, trigger, player) {
			await player.chooseUseTarget({ name: "sha", isCard: true }, false, "nodistance", get.prompt(event.name), "你可以视为使用一张无距离和任何次数限制的【杀】").set("logSkill", event.name);
		},
	},
};

export const translate = {
	o_tadun: "缘蹋顿",
	o_tadun_prefix: "缘",
	youlve: "游掠",
	youlve_info: "锁定技，当你于回合内不以此法获得一张牌时，你摸一张牌；当你于回合外不以此法失去一张牌时，你弃置一张牌。",
	lianxi: "连袭",
	lianxi_info: "【杀】不计入你的手牌上限；当你的【杀】因弃置进入弃牌堆时，你可以视为使用一张无距离和任何次数限制的【杀】。",
	"#youlve1": "秋高马肥，正宜南下！",
	"#youlve2": "追兵在即，吾等还需亲身上阵！",
	"#lianxi1": "尔等孤军深入，真乃自投死路！",
	"#lianxi2": "汉室衰落，乌桓当兴！",
	"#o_tadun:die": "袁氏误我啊！",
};

export const rank = "am";

export const rarity = "epic";
