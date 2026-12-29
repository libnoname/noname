import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhuran: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["mobiledanshou"],
	},
};

export const skill = {
	//手杀界朱然
	//设计师你改技能有瘾🐴
	mobiledanshou: {
		trigger: { global: "phaseJieshuBegin" },
		audio: 2,
		direct: true,
		filter(event, player) {
			if (player == event.player) {
				return false;
			}
			var num = event.player.getHistory("useCard", function (evt) {
				return evt.targets.includes(player);
			}).length;
			return num == 0 || (event.player.isIn() && num <= player.countCards("he"));
		},
		async content(event, trigger, player) {
			const num = trigger.player.getHistory("useCard", function (evt) {
				return evt.targets.includes(player);
			}).length;
			event.num = num;
			if (num == 0) {
				let bool;
				if (player.hasSkill("mobiledanshou")) {
					bool = true;
				} else {
					const result = await player.chooseBool("是否发动【胆守】摸一张牌？", lib.translate.mobiledanshou_info).forResult();
					bool = result.bool;
				}
				if (bool) {
					player.logSkill("mobiledanshou");
					await player.draw();
				}
				return;
			}
			const result2 = await player
				.chooseToDiscard(num, get.prompt("mobiledanshou", trigger.player), "弃置" + get.translation(num) + "张牌并对其造成1点伤害", "he")
				.set("ai", function (card) {
					if (!_status.event.goon) {
						return 0;
					}
					var num = _status.event.getParent().num;
					if (num == 1) {
						return 8 - get.value(card);
					}
					if (num == 2) {
						return 6.5 - get.value(card);
					}
					return 5 - get.value(card);
				})
				.set("goon", get.damageEffect(trigger.player, player, player) > 0)
				.set("logSkill", ["mobiledanshou", trigger.player])
				.forResult();
			if (result2.bool) {
				player.addExpose(0.2);
				await trigger.player.damage();
			}
		},
	},
};

export const translate = {
	xin_zhuran: "手杀界朱然",
	xin_zhuran_prefix: "手杀界",
	mobiledanshou: "胆守",
	mobiledanshou_info: "一名其他角色的结束阶段开始时，若X：为0，你摸一张牌；不等于0，你可弃置X张牌并对其造成1点伤害（X为其本回合内使用的目标包含你的牌的数量）。",
	"#mobiledanshou1": "此诚危难，我定当竭尽全力！",
	"#mobiledanshou2": "大丈夫屈伸有道，不在一时胜负。",
	"#xin_zhuran:die": "大耳贼就在眼前，快追……",
};

export const characterTitle = {
	xin_zhuran: "不动之督",
};

export const rank = "bp";

export const rarity = "epic";
