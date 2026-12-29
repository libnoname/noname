import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_caoxiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["qianju", "xinqingxi"],
	},
};

export const skill = {
	// 界曹休
	xinqingxi: {
		audio: 2,
		usable: 1,
		trigger: { source: "damageBegin1" },
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		filter(event, player) {
			return event.player != player;
		},
		async content(event, trigger, player) {
			var num = Math.max(1, 4 - get.distance(player, trigger.player));
			if (trigger.player.countCards("h") < num) {
				trigger.num++;
				return;
			}
			const result = await trigger.player
				.chooseToDiscard(num, "弃置" + get.cnNumber(num) + "张手牌，或令" + get.translation(player) + "对你造成的此伤害+1")
				.set("ai", function (card) {
					var player = _status.event.player;
					if (player.hp == 1) {
						if (get.type(card) == "basic") {
							return 8 - get.value(card);
						} else {
							return 10 - get.value(card);
						}
					} else {
						if (num > 2) {
							return 0;
						}
						return 8 - get.value(card);
					}
				})
				.forResult();
			if (!result.bool) {
				trigger.num++;
			}
		},
	},
};

export const translate = {
	xin_caoxiu: "手杀界曹休",
	xin_caoxiu_prefix: "手杀界",
	xinqingxi: "倾袭",
	xinqingxi_info: "每回合限一次。当你对其他角色造成伤害时，你可以令其选择一项：1.弃置X张手牌（X为4减去你至其的距离，至少为1）；2.令此伤害+1。",
	"#xinqingxi1": "此残兵败将，胜之若儿戏耳！",
	"#xinqingxi2": "有休在此，主公何虑？哈哈哈哈！",
	"#xin_caoxiu:die": "此战大败，休甚是羞惭啊……",
};

export const characterTitle = {
	xin_caoxiu: "龙光骐骥",
};

export const rank = "am";

export const rarity = "rare";
