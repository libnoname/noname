import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_caozhang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["rejiangchi"],
	},
};

export const skill = {
	//芙蓉，手杀界廖化，手杀界曹彰
	rejiangchi: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		direct: true,
		logAudio: index => (typeof index === "number" ? "rejiangchi" + index + ".mp3" : 2),
		async content(event, trigger, player) {
			const list = ["弃牌", "摸牌", "取消"];
			if (!player.countCards("he")) {
				list.remove("弃牌");
			}
			const result = await player
				.chooseControl(list, function () {
					var player = _status.event.player;
					if (list.includes("弃牌")) {
						if (player.countCards("h") > 3 && player.countCards("h", "sha") > 1) {
							return "弃牌";
						}
						if (player.countCards("h", "sha") > 2) {
							return "弃牌";
						}
					}
					if (!player.countCards("h", "sha")) {
						return "摸牌";
					}
					return "cancel2";
				})
				.set("prompt", get.prompt2("rejiangchi"))
				.forResult();
			player.logSkill("rejiangchi", null, null, null, [result.control == "弃牌" ? 2 : 1]);
			if (result.control == "弃牌") {
				await player.chooseToDiscard(true, "he").forResult();
				player.addTempSkill("jiangchi2", "phaseUseEnd");
			} else if (result.control == "摸牌") {
				await player.draw();
				player.addTempSkill("rejiangchi3", "phaseUseEnd");
			}
		},
	},
	rejiangchi3: {
		mod: {
			cardEnabled(card) {
				if (card.name == "sha") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	xin_caozhang: "手杀界曹彰",
	xin_caozhang_prefix: "手杀界",
	rejiangchi: "将驰",
	rejiangchi_info: "出牌阶段开始时，你可以选择一项：1、摸一张牌，若如此做，你本阶段内不能使用【杀】。 2、弃置一张牌，若如此做，此阶段你使用【杀】无距离限制且你可以额外使用一张【杀】。",
	"#rejiangchi1": "将飞翼伏，三军整肃。",
	"#rejiangchi2": "策马扬鞭，奔驰万里。",
	"#xin_caozhang:die": "黄须金甲，也难敌骨肉毒心！",
};

export const characterTitle = {
	xin_caozhang: "黄须儿",
};

export const rank = "bp";

export const rarity = "epic";
