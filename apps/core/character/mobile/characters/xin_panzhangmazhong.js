import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_panzhangmazhong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xinduodao", "xinanjian"],
		names: "潘|璋-马|忠",
	},
};

export const skill = {
	//界潘璋马忠
	xinduodao: {
		audio: 2,
		trigger: { player: "damageEnd" },
		logTarget: "source",
		filter(event, player) {
			var source = event.source;
			if (!source) {
				return false;
			}
			var cards = source.getEquips(1);
			return cards.some(card => lib.filter.canBeGained(card, player, source));
		},
		prompt2(event, player) {
			var source = event.source;
			var cards = source.getEquips(1).filter(card => lib.filter.canBeGained(card, player, source));
			return "获得其装备区中的" + get.translation(cards);
		},
		check(event, player) {
			let es = event.source.getEquips(1).filter(card => {
				return lib.filter.canBeGained(card, player, event.source);
			});
			if (get.attitude(player, event.source) > 0) {
				return (
					es.reduce((acc, card) => {
						return acc + get.value(card, event.source);
					}, 0) < 0 || event.source.hasSkillTag("noe")
				);
			}
			return es.reduce((acc, card) => {
				return acc + get.value(card, player);
			}, 0);
		},
		async content(event, trigger, player) {
			var source = trigger.source;
			var cards = source.getEquips(1).filter(card => lib.filter.canBeGained(card, player, source));
			player.gain(cards, source, "give", "bySelf");
		},
	},
	xinanjian: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		forced: true,
		logTarget: "target",
		filter(event, player) {
			return event.card.name == "sha" && !player.inRangeOf(event.target);
		},
		async content(event, trigger, player) {
			const card = get.translation(trigger.card);
			const target = get.translation(trigger.target);
			const result = await player
				.chooseControl()
				.set("prompt", "暗箭：请选择一项")
				.set("choiceList", ["令" + target + "不能响应" + card, "令" + card + "对" + target + "的伤害值基数+1"])
				.set("ai", function () {
					var target = _status.event.getTrigger().target;
					var player = _status.event.player;
					var num = target.mayHaveShan(player, "use") ? 0 : 1;
					if (get.attitude(player, target) > 0) {
						num = 1 - num;
					}
					return num;
				})
				.forResult();
			if (result.index == 0) {
				game.log(player, "令", trigger.card, "不能被", trigger.target, "响应");
				trigger.directHit.push(trigger.target);
			} else {
				game.log(player, "令", trigger.card, "对", trigger.target, "的伤害+1");
				const id = trigger.target.playerid;
				const map = trigger.customArgs;
				if (!map[id]) {
					map[id] = {};
				}
				if (!map[id].extraDamage) {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.card || !arg.target || arg.card.name != "sha" || arg.target.inRange(player) || get.attitude(player, arg.target) > 0) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	xin_panzhangmazhong: "手杀界潘璋马忠",
	xin_panzhangmazhong_prefix: "手杀界",
	xinduodao: "夺刀",
	xinduodao_info: "当你受到伤害后，你可以获得伤害来源装备区里的武器牌。",
	xinanjian: "暗箭",
	xinanjian_info: "锁定技，当你使用【杀】指定目标后，若你不在目标角色攻击范围内，你选择一项：1. 令其无法响应此【杀】；2. 其受到此【杀】造成的伤害+1。",
	"#xinduodao1": "避其锋芒，夺其兵刃！",
	"#xinduodao2": "好兵器啊！哈哈哈！",
	"#xinanjian1": "看我一箭索命！",
	"#xinanjian2": "明枪易躲，暗箭难防！",
	"#xin_panzhangmazhong:die": "埋伏得这么好，怎会……",
};

export const characterTitle = {
	xin_panzhangmazhong: "擒龙伏虎",
};

export const rank = "bp";

export const rarity = "epic";
