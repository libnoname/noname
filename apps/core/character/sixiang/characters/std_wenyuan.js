import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wenyuan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["stdkengqiang", "stdshangjue"],
	},
};

export const skill = {
	//文鸳
	stdkengqiang: {
		audio: "dckengqiang",
		usable: 1,
		trigger: { player: "useCard" },
		filter(event, player) {
			return get.is.damageCard(event.card);
		},
		async cost(event, trigger, player) {
			const list = [`摸两张牌`, `失去1点体力，令${get.translation(trigger.card)}伤害+1`];
			const eff1 = get.effect(player, { name: "wuzhong" }, player, player);
			const eff2 = get.effect(player, { name: "losehp" }, player, player) + Math.max(trigger.targets.map(target => get.damageEffect(target, player, player)));
			const result = await player
				.chooseControl("cancel2")
				.set("choiceList", list)
				.set("prompt", get.prompt2(event.skill))
				.set("choice", eff1 >= eff2 ? 0 : 1)
				.forResult();
			if (result?.control != "cancel2") {
				event.result = { bool: true, cost_data: result.index };
			}
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			if (index == 0) {
				await player.draw(2);
			} else if (index == 1) {
				await player.loseHp();
				game.log(trigger.card, "造成的伤害+1");
				trigger.baseDamage++;
			}
		},
	},
	stdshangjue: {
		audio: "dcshangjue",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		trigger: { player: "dying" },
		check: () => true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(player.maxHp);
			if (player.hasSkill("stdkengqiang", null, null, false)) {
				const result = await player.chooseBool(`殇决：是否失去〖铿锵〗重置此技能`).set("choice", false).forResult();
				if (result?.bool) {
					await player.removeSkills("stdkengqiang");
					player.restoreSkill(event.name);
				}
			}
		},
	},
};

export const translate = {
	std_wenyuan: "标文鸳",
	std_wenyuan_prefix: "标",
	stdkengqiang: "铿锵",
	stdshangjue: "殇决",
	stdkengqiang_info: "每回合限一次，当你使用伤害牌时，你可以选择一项：1.摸两张牌；2.失去1点体力，令此牌伤害+1。",
	stdshangjue_info: `限定技，当你进入濒死状态时，你可以将体力回复至体力上限，然后你可以失去${get.poptip("stdkengqiang")}令此技能视为未发动过。`,
};

export const characterTitle = {
	std_wenyuan: "揾泪红袖",
};

export const rank = "bm";

export const rarity = "rare";
