import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["new_repaoxiao", "twxuhe"],
		dieAudios: ["re_zhangfei"],
		tempname: ["re_zhangfei"],
	},
};

export const skill = {
	//张飞
	twxuhe: {
		audio: "retishen",
		trigger: { player: "shaMiss" },
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			const result = await target
				.chooseControl({
					choiceList: [`受到${get.translation(player)}对你造成的1点伤害`, `令${get.translation(player)}使用的下一张牌对你造成的伤害+2`],
					ai: () => {
						const target = _status.event.player;
						const player = _status.event.getParent().player;
						if (target.hp <= 3 && target.hp > 1 && player.countCards("hs", card => get.tag(card, "damage") && player.canUse(card, target)) > 0) {
							return 0;
						}
						return 1;
					},
				})
				.forResult();
			if (result.index === 0) {
				player.line(target, "fire");
				await target.damage();
			} else {
				target.line(player, "fire");
				player.storage.twxuhe_damage = target;
				trigger.getParent().twxuhe = true;
				player.addTempSkill("twxuhe_damage");
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: { content: "本回合使用的下一张牌对$造成伤害时，此伤害+2" },
				trigger: {
					source: "damageBegin1",
					player: "useCardAfter",
				},
				direct: true,
				filter(event, player) {
					if (event.name === "useCard") {
						return !event.twxuhe;
					}
					if (!event.card) {
						return false;
					}
					const evt = event.getParent(2);
					const history = player.getHistory("useCard");
					return evt.name === "useCard" && history[history.indexOf(evt) - 1].twxuhe;
				},
				async content(event, trigger, player) {
					if (trigger.name !== "useCard") {
						trigger.num += 2;
					}
					player.removeSkill("twxuhe_damage");
				},
			},
		},
	},
};

export const translate = {
	tw_zhangfei: "TW张飞",
	tw_zhangfei_prefix: "TW",
	twxuhe: "虚吓",
	twxuhe_info: "当你使用的【杀】被【闪】抵消时，你可以令其选择一项：1.受到你造成的1点伤害；2.本回合你使用的下一张牌对其造成伤害时，此伤害+2。",
};

export const characterTitle = {
	tw_zhangfei: "据水断桥",
};

export const rank = "bp";

export const rarity = "rare";
