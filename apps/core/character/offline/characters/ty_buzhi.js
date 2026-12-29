import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_buzhi: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["tyhongde", "tydingpan"],
	},
};

export const skill = {
	//buzhi
	tyhongde: {
		audio: "hongde",
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			let num = event.getl(player).cards2.length;
			if (event.getg) {
				num = Math.max(num, event.getg(player).length);
			}
			return num > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					const name = get.attitude(player, target) > 0 ? "draw" : "guohe_copy2";
					return get.effect(target, { name: name }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.chooseControl("摸一张牌", "弃置一张牌")
				.set("prompt", `令${get.translation(target)}执行一项`)
				.set("target", target)
				.set("ai", () => {
					const player = get.player();
					const target = get.event().target;
					const eff1 = get.effect(target, { name: "guohe_copy2" }, player, player);
					const eff2 = get.effect(target, { name: "draw" }, player, player);
					if (eff1 > eff2) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result.index === 0) {
				await target.draw();
			} else if (target.countCards("he")) {
				await target.chooseToDiscard("he", true);
			}
		},
	},
	tydingpan: {
		audio: "dingpan",
		enable: "phaseUse",
		usable(skill, player) {
			return get.event().tydingpan?.length;
		},
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("e"));
		},
		filterTarget(event, player, target) {
			return target.countCards("e");
		},
		onChooseToUse(event) {
			if (event.type !== "phase" || game.online) {
				return;
			}
			const list = [];
			const player = event.player;
			player.getHistory("useCard", evt => {
				list.add(get.type2(evt.card));
			});
			event.set("tydingpan", list);
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.draw();
			let goon = get.damageEffect(target, player, target) >= 0;
			if (!goon && target.hp >= 4 && get.attitude(player, target) < 0) {
				const es = target.getCards("e");
				goon = es.some(card => get.equipValue(card, target) >= 8);
			}
			const result = await target
				.chooseControl(() => {
					if (_status.event.goon) {
						return "选项二";
					}
					return "选项一";
				})
				.set("goon", goon)
				.set("prompt", "定叛")
				.set("choiceList", [`令${get.translation(player)}弃置你两张牌`, "获得你装备区内的所有牌并受到1点伤害"])
				.forResult();
			if (result.index === 0) {
				await player.discardPlayerCard(target, "he", Math.min(target.countCards("he"), 2), true);
			} else {
				await target.gain(target.getCards("e"), "gain2");
				await target.damage();
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (get.damageEffect(target, player, target) >= 0) {
						return 2;
					}
					const att = get.attitude(player, target);
					if (att === 0) {
						return 0;
					}
					const es = target.getCards("e");
					if (att > 0 && (target.countCards("h") > 2 || target.needsToDiscard(1))) {
						return 0;
					}
					if (es.length === 1 && att > 0) {
						return 0;
					}
					for (const card of es) {
						const val = get.equipValue(card, target);
						if (val <= 4) {
							if (att > 0) {
								return 1;
							}
						} else if (val >= 7) {
							if (att < 0) {
								return -1;
							}
						}
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ty_buzhi: "桃步骘",
	ty_buzhi_prefix: "桃",
	tyhongde: "弘德",
	tyhongde_info: "当你一次性获得或失去至少两张牌后，你可以令一名角色摸一张牌或弃一张牌。",
	tydingpan: "定叛",
	tydingpan_info: "出牌阶段限X次，你可以令一名装备区有牌的角色摸一张牌并选择一项：1.令你弃置其两张牌：2.获得其装备区里的所有牌，然后你对其造成1点伤害(X为你本回合使用过的牌的类型数）。",
};

export const characterTitle = {
	ty_buzhi: "积跬靖边",
};

export const rank = "bp";

export const rarity = "rare";
