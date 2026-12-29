import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["tyqixi", "tyfenwei"],
	},
};

export const skill = {
	//甘宁
	tyqixi: {
		audio: "qixi",
		inherit: "qixi",
		group: "tyqixi_nowuxie",
		subSkill: {
			nowuxie: {
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					if (event.card.name !== "guohe" || !get.is.convertedCard(event.card)) {
						return false;
					}
					return event.cards?.some(card => get.type(card) !== "basic");
				},
				direct: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
			},
		},
	},
	tyfenwei: {
		skillAnimation: true,
		animationColor: "wood",
		audio: "fenwei",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}
			if (get.type(event.card) !== "trick") {
				return false;
			}
			if (get.info(event.card).multitarget) {
				return false;
			}
			if (event.targets.length < 2) {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), [1, trigger.targets.length], (card, player, target) => _status.event.targets.includes(target))
				.set("ai", target => {
					const trigger = _status.event.getTrigger();
					if (game.phaseNumber > game.players.length * 2 && trigger.targets.length >= game.players.length - 1 && !trigger.excluded.includes(target)) {
						return -get.effect(target, trigger.card, trigger.player, _status.event.player);
					}
					return -1;
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.getParent().excluded.addArray(event.targets);
			const num = Math.max(1, player.getAllHistory("useSkill", evt => evt.skill === event.name).length - 1);
			const result = await player
				.chooseBool(`失去${num}点体力，或点取消失去【奋威】`)
				.set("choice", player.hp > num)
				.forResult();
			if (result.bool) {
				await player.loseHp(num);
			} else {
				await player.removeSkills(event.name);
			}
		},
	},
};

export const translate = {
	ty_ganning: "桃甘宁",
	ty_ganning_prefix: "桃",
	tyqixi: "奇袭",
	tyqixi_info: "你可以将一张黑色牌当【过河拆桥】使用：你使用非基本牌转化的【过河拆桥】不能被响应。",
	tyfenwei: "奋威",
	tyfenwei_info: "当一张锦囊牌指定两个或更多目标后，你可以失去X点体力或【奋威】，令此牌对其中任意名目标角色无效(X为“奋威”发动的次数且至少为1)。",
};

export const characterTitle = {
	ty_ganning: "锦帆英豪 ",
};

export const rank = "b";

export const rarity = "rare";
