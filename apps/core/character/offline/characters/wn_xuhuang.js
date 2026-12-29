import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wn_zhuying", "wn_chiyuan"],
	},
};

export const skill = {
	//徐晃
	wn_zhuying: {
		audio: 2,
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return !event.player.getHistory("useCard", evt => evt.targets?.includes(player)).length;
		},
		forced: true,
		marktext: "驻",
		intro: {
			name: "驻",
			content: "mark",
		},
		async content(event, trigger, player) {
			player.addMark(event.name, 1);
		},
		ai: { combo: "wn_chiyuan" },
	},
	wn_chiyuan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasMark("wn_zhuying") && game.hasPlayer(current => current !== player);
		},
		filterTarget: lib.filter.notMe,
		selectTarget() {
			const player = get.player();
			return [1, player.countMark("wn_zhuying")];
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.removeMark("wn_zhuying", 1, false);
			target.addMark("wn_zhuying", 1, false);
			game.log(player, "将一个“驻”标记交给了", target);
		},
		ai: {
			combo: "wn_zhuying",
			order: 9,
			result: {
				target(player, target) {
					if (ui.selected.targets?.length || player.countMark("wn_zhuying") <= 1) {
						return 0;
					}
					return Math.max(0, 3 - target.countMark("wn_zhuying"));
				},
			},
		},
		group: "wn_chiyuan_effect",
		subSkill: {
			effect: {
				audio: "wn_chiyuan",
				trigger: {
					global: "damageBegin3",
				},
				filter(event, player) {
					return event.player.hasMark("wn_zhuying");
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseToDiscard("he", get.prompt(event.skill, trigger.player), "弃置一张牌并选择一项：<br>1.防止此伤害并移去一个“驻”；<br>2.对伤害来源造成1点伤害。")
						.set("ai", card => {
							const { eff } = get.event();
							if (eff > 0) {
								return eff * 1.2 - get.value(card);
							}
							return 0;
						})
						.set(
							"eff",
							(() => {
								const source = trigger.source ?? trigger.player;
								let eff = -get.damageEffect(trigger.player, source, player, trigger.nature);
								if (trigger.source?.isIn()) {
									eff = Math.max(eff, get.damageEffect(trigger.source, player, player));
								}
								return eff;
							})()
						)
						.set("chooseonly", true)
						.forResult();
					event.result.targets = [trigger.player];
				},
				async content(event, trigger, player) {
					const {
						cards,
						targets: [target],
					} = event;
					await player.discard(cards);
					const result = trigger.source?.isIn()
						? await player
								.chooseButton(
									[
										"驰援：请选择一项",
										[
											[
												["defend", `防止此伤害并移去${get.translation(target)}一个“驻”`],
												["attack", `对${get.translation(trigger.source)}造成1点伤害`],
											],
											"textbutton",
										],
									],
									true
								)
								.set("ai", button => {
									const player = get.player();
									const trigger = get.event().getTrigger();
									if (button.link === "defend") {
										return -get.damageEffect(trigger.player, trigger.source, player, trigger.nature);
									}
									return get.damageEffect(trigger.source, player, player);
								})
								.forResult()
						: {
								bool: true,
								links: ["defend"],
							};
					if (result?.bool && result?.links?.length) {
						if (result.links[0] === "defend") {
							trigger.cancel();
							target.removeMark("wn_zhuying", 1);
						} else if (trigger.source?.isIn()) {
							player.line(trigger.source);
							await trigger.source.damage(player);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	wn_xuhuang: "渭南徐晃",
	wn_xuhuang_prefix: "渭南",
	wn_zhuying: "驻营",
	wn_zhuying_info: "一名角色的结束阶段，若其本回合未使用牌指定你为目标，你获得一个“驻”。",
	wn_chiyuan: "驰援",
	wn_chiyuan_info: "①出牌阶段，你可以交给任意名角色各一个“驻”。②有“驻”的角色受到伤害时，你可以弃置一张牌并选择一项：1.防止此伤害，移去其一个“驻”；2.对伤害来源造成1点伤害。",
};

export const characterTitle = {
	wn_xuhuang: "乘虚渡江",
};

export const rank = "bp";

export const rarity = "rare";
