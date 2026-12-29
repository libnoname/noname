import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps1059_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["tiandu", "psqizuo"],
	},
};

export const skill = {
	//官盗S系列郭嘉·一版
	psqizuo: {
		trigger: { global: ["damageBegin1", "damageBegin3"] },
		filter(event, player, name) {
			return (name === "damageBegin1" && event.source && event.source.isIn() && player.inRange(event.source)) || (name === "damageBegin3" && event.player && event.player.isIn() && player.inRange(event.player));
		},
		direct: true,
		async content(event, trigger, player) {
			const name = event.triggername;
			const source = get.translation(trigger.source);
			const target = get.translation(trigger.player);
			const num = trigger.num;
			const targetx = trigger[name === "damageBegin1" ? "source" : "player"];
			const description = name === "damageBegin1" ? `${source}即将对${target}造成${num}点伤害` : `${target}即将受到${source}造成的${num}点伤害`;
			const effect = get.damageEffect(trigger.player, trigger.source, player);
			const goon =
				(effect > 5 &&
					!trigger.player.hasSkillTag("filterDamage", null, {
						player,
						card: trigger.card,
					})) ||
				effect < -5;
			const discardResult = await player
				.chooseToDiscard({
					prompt: get.prompt("psqizuo", targetx),
					prompt2: `${description}，是否弃置一张牌并判定，若结果颜色与此牌相同，你可以令此伤害+1或-1？`,
					position: "he",
				})
				.set("ai", card => {
					if (_status.event.goon) {
						return 5.25 - get.value(card) + (get.color(card) === get.color(_status.pileTop) ? 0.75 : 0);
					}
					return 0;
				})
				.set("goon", goon)
				.set("logSkill", ["psqizuo", targetx])
				.forResult();
			if (!discardResult.bool) {
				return;
			}
			event.color = get.color(discardResult.cards[0], player);
			const judgeResult = await player.judge(card => (get.color(card) === _status.event.getParent("psqizuo").color ? 1 : 0)).forResult();
			if (!judgeResult.bool) {
				return;
			}
			const controlResult = await player
				.chooseControl("+1", "-1", "cancel2")
				.set("prompt", "是否令此伤害+1或-1？")
				.set("ai", () => (_status.event.eff < 0 ? 1 : 0))
				.set("eff", get.damageEffect(trigger.player, trigger.source, player))
				.forResult();
			if (controlResult.index === 0) {
				trigger.num++;
				player.popup(" +1 ", "fire");
				game.log(player, "令此伤害+1");
			} else if (controlResult.index === 1) {
				trigger.num--;
				player.popup(" -1 ", "water");
				game.log(player, "令此伤害-1");
			}
		},
		ai: {
			threaten: 0.8,
		},
	},
};

export const translate = {
	ps1059_guojia: "★郭嘉",
	ps1059_guojia_prefix: "★",
	psqizuo: "奇佐",
	psqizuo_info: "当你攻击范围内的角色造成或受到伤害时，你可以弃置一张牌并判定，若此牌颜色与结果相同，你可以令此伤害+1或-1。",
};

export const characterTitle = {
	ps1059_guojia: "破晓逐辰",
};

export const rank = "ap";

export const rarity = "legend";
