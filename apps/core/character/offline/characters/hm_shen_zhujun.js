import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_zhujun: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_cheji", "hm_daicui", "hm_kuixiang"],
	},
};

export const skill = {
	//神朱儁
	hm_cheji: {
		usable: 1,
		enable: "phaseUse",
		filterCard: lib.filter.cardRecastable,
		selectCard: [1, Infinity],
		position: "he",
		discard: false,
		prompt: "重铸任意张牌，然后令一名其他角色重铸等量张手牌",
		filterTarget: lib.filter.notMe,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.recast(cards);
			const target = targets[0];
			const next = target.chooseCard(`选择重铸${cards.length}张牌`, "h", cards.length, true, (card, player) => player.canRecast(card), "allowChooseAll").set("ai", card => 6.5 - get.value(card));
			const result = await next.forResult();
			if (result.bool) {
				await target.recast(result.cards);
				const cardname = result.cards.map(c => c.name).unique();
				if (cardname.includes("sha")) {
					await target.damage("fire", player);
				}
				if (cardname.includes("shan") && target.hasUseTarget({ name: "sha", isCard: true })) {
					const next2 = player.chooseTarget(`撤击：请选择${get.translation(target)}使用【杀】的目标`, true);
					next2.set("filterTarget", (card, player, targetx) => lib.filter.filterTarget({ name: "sha", isCard: true }, get.event().target, targetx));
					next2.set("ai", targetx => get.effect(targetx, { name: "sha", isCard: true }, get.event().target, get.player()));
					next2.set("target", target);
					const result2 = await next2.forResult();
					if (result2.bool) {
						await target.chooseUseTarget({ name: "sha", isCard: true }, true, result2.targets);
					}
				}
				if (cardname.includes("tao")) {
					await game.asyncDraw([player, target], 2);
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
			threaten: 1.5,
		},
	},
	hm_daicui: {
		trigger: {
			global: "useCardToPlayered",
		},
		filter(event, player) {
			if (_status.currentPhase !== player || !get.discarded().length) {
				return false;
			}
			return event.card.name === "sha" && event.card.hasNature("linked");
		},
		forced: true,
		async content(event, trigger, player) {
			const { target } = trigger;
			const discarded = get.discarded();
			const min = Math.max(0, discarded.length);
			const next = target.chooseCard("he", [min, Infinity], true);
			next.set("prompt2", "置于武将牌上直到回合结束");
			const { bool, cards } = await next.forResult();
			if (bool) {
				target.addSkill("hm_daicui_expansion");
				target.addToExpansion("giveAuto", cards, target).gaintag.add("hm_daicui_expansion");
				trigger.getParent().baseDamage++;
			}
		},
		subSkill: {
			expansion: {
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return player.getExpansions("hm_daicui_expansion").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("hm_daicui_expansion");
					await player.gain(cards, "draw");
					game.log(player, `收回了${get.cnNumber(cards.length)}张“怠摧”牌`);
					player.removeSkill("hm_daicui_expansion");
				},
				intro: {
					markcount: "expansion",
					mark(dialog, storage, player) {
						const cards = player.getExpansions("hm_daicui_expansion");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return `共有${get.cnNumber(cards.length)}张牌`;
						}
					},
				},
			},
		},
	},
	hm_kuixiang: {
		trigger: {
			global: "dyingAfter",
		},
		prompt2(event, player) {
			return `对${get.translation(event.player.name)}造成1点伤害`;
		},
		filter(event, player) {
			if (event.player === player || !event.player.isIn()) {
				return false;
			}
			return !player.getStorage("hm_kuixiang_used").includes(event.player);
		},
		onremove(player) {
			player.removeSkill("hm_kuixiang_used");
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			player.addSkill("hm_kuixiang_used");
			player.markAuto("hm_kuixiang_used", [target]);
			await target.damage(player);
			if (
				game.getGlobalHistory("everything", evt => {
					if (evt.name !== "die" || evt.player !== target) {
						return false;
					}
					return evt.reason?.getParent() === event;
				}).length > 0 &&
				target.isDead()
			) {
				const next = player.chooseBool("〖溃降〗：是否摸三张牌？");
				const { bool } = await next.forResult();
				if (bool) {
					await player.draw(3);
				}
			}
		},
		subSkill: {
			used: {
				intro: {
					content: "已对$发动过〖溃降〗",
				},
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	hm_shen_zhujun: "汉末神朱儁",
	hm_shen_zhujun_prefix: "汉末神",
	hm_cheji: "撤击",
	hm_cheji_info: "出牌阶段限一次，你可以重铸任意张牌，然后令一名其他角色重铸等量张手牌，若其重铸的牌含：【杀】，你对其造成1点火焰伤害；【闪】，其对你指定的角色视为使用一张【杀】；【桃】，你与其各摸两张牌。",
	hm_daicui: "怠摧",
	hm_daicui_info: "锁定技，你的回合内，一名角色使用属性【杀】指定目标后，目标角色需将X张牌置于武将牌上直到回合结束，若如此做，此【杀】伤害+1（X为本回合进入过弃牌堆的牌）。",
	hm_kuixiang: "溃降",
	hm_kuixiang_info: "每名角色限一次，其他角色脱离濒死状态时，你可以对其造成1点伤害，若你杀死了该角色，你可以摸三张牌。",
};

export const characterTitle = {
	hm_shen_zhujun: "围师必阙",
};

export const rank = "a";

export const rarity = "legend";
