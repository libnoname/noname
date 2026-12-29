import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 7,
		skills: ["yjtuicheng", "yjyaoling", "yjshicha", "yjyongquan"],
		isZhugong: true,
	},
};

export const skill = {
	//用间beta董卓
	yjtuicheng: {
		enable: "phaseUse",
		viewAs: { name: "tuixinzhifu", isCard: true },
		filterCard: () => false,
		selectCard: -1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("yjtuicheng");
			await player.loseHp();
		},
		ai: {
			effect: {
				player(card, player) {
					if (get.name(card) !== "tuixinzhifu" || _status.event.skill !== "yjtuicheng") {
						return;
					}
					if (player.hp < 3) {
						return "zeroplayertarget";
					}
					if (player.hasSkill("yjshicha") && !player.hasHistory("useSkill", evt => evt.skill === "yjtuicheng")) {
						return [1, 2];
					}
					return "zeroplayertarget";
				},
			},
		},
	},
	yjyaoling: {
		trigger: {
			player: "phaseUseEnd",
		},
		async cost(event, trigger, player) {
			const check = player.maxHp >= 2 && ((player.hasSkill("yjshicha") && !player.hasHistory("useSkill", evt => evt.skill === "yjtuicheng")) || (player.maxHp > 2 && player.getDamagedHp() > 1));
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("yjyaoling"),
					prompt2: "减1点体力上限，选择一名其他角色A和一名角色B，令A选择对B使用杀或被你弃牌",
					selectTarget: 2,
					filterTarget: (card, player, target) => {
						if (!ui.selected.targets.length) {
							return target !== player;
						}
						return ui.selected.targets[0].canUse("sha", target, false);
					},
					ai: target => {
						if (!get.event().check) {
							return -1;
						}
						const currentPlayer = _status.event.player;
						if (!ui.selected.targets.length) {
							return get.effect(target, { name: "guohe_copy2" }, currentPlayer, currentPlayer);
						}
						const firstTarget = ui.selected.targets[0];
						return get.effect(target, { name: "sha" }, firstTarget, currentPlayer) + 5;
					},
				})
				.set("targetprompt", ["打人", "被打"])
				.set("complexSelect", true)
				.set("check", check)
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			const firstTarget = targets[0];
			const secondTarget = targets[1];
			player.line2(targets);
			await player.loseMaxHp();
			const useResult = await firstTarget
				.chooseToUse({
					prompt: `耀令：对${get.translation(secondTarget)}使用一张杀，或令${get.translation(player)}弃置你的一张牌`,
					filterCard: (card, player, event) => {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard(card, player, event);
					},
					complexTarget: true,
					filterTarget: (card, player, target) => {
						const source = _status.event.sourcex;
						if (target !== source && !ui.selected.targets.includes(source)) {
							return false;
						}
						return lib.filter.filterTarget(card, player, target);
					},
				})
				.set("targetRequired", true)
				.set("sourcex", secondTarget)
				.forResult();
			if (!useResult.bool && firstTarget.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard({
					target: firstTarget,
					position: "he",
					forced: true,
				});
			}
		},
	},
	yjshicha: {
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		filter(event, player) {
			return !player.hasHistory("useSkill", evt => evt.skill === "yjtuicheng" || evt.skill === "yjyaoling");
		},
		async content(event, trigger, player) {
			player.addTempSkill("yjshicha_limit");
		},
		subSkill: {
			limit: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合手牌上限为1" },
				mod: {
					maxHandcard: () => 1,
				},
			},
		},
		ai: {
			neg: true,
		},
	},
	yjyongquan: {
		trigger: { player: "phaseJieshuBegin" },
		zhuSkill: true,
		filter(event, player) {
			return player.hasZhuSkill("yjyongquan") && game.hasPlayer(current => current !== player && player.hasZhuSkill(current) && current.group === "qun");
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player && player.hasZhuSkill(current) && current.group === "qun");
		},
		async content(event, trigger, player) {
			const targets = lib.skill.yjyongquan.logTarget(trigger, player);
			for (const target of targets) {
				const result = await target
					.chooseCard({
						prompt: `拥权：是否交给${get.translation(player)}一张牌？`,
						position: "he",
						ai: card => {
							if (_status.event.goon) {
								return 4.5 - get.value(card);
							}
							return 0;
						},
					})
					.set("goon", get.attitude(target, player) > 3)
					.forResult();
				if (!result.bool) {
					continue;
				}
				target.line(player);
				await target.give(result.cards, player);
			}
		},
	},
};

export const translate = {
	//什么？孙鲁班？谁会做这种离谱的东西
	yj_dongzhuo: "用间董卓",
	yj_dongzhuo_prefix: "用间",
	yjtuicheng: "推诚",
	yjtuicheng_info: "你可以失去1点体力并视为使用一张【推心置腹】。",
	yjyaoling: "耀令",
	yjyaoling_info: "出牌阶段结束时，你可以减1点体力上限并选择一名其他角色A和一名角色B，你令A选择一项：1.对B使用一张【杀】；2.你弃置其一张牌。",
	yjshicha: "失察",
	yjshicha_info: `锁定技，弃牌阶段开始时，若你本回合未发动过${get.poptip("yjtuicheng")}或${get.poptip("yjyaoling")}之一，你本回合的手牌上限为1。`,
	yjyongquan: "拥权",
	yjyongquan_info: "主公技，结束阶段，其他群势力角色依次可以交给你一张牌。",
};

export const characterTitle = {
	yj_dongzhuo: "专擅朝政",
};

export const rank = "c";

export const rarity = "junk";
