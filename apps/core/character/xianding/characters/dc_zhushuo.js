import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhushuo: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["dczsshuhe", "dcjilie"],
	},
};

export const skill = {
	//朱铄
	dczsshuhe: {
		audio: 2,
		trigger: { global: "useCard" },
		usable: 1,
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			return get.is.damageCard(event.card);
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) > 0) {
				return true;
			}
			let eff = 2;
			if (event.targets) {
				for (const target of event.targets) {
					eff += get.effect(target, event.card, event.player, player);
				}
			}
			return eff <= 0;
		},
		async content(event, trigger, player) {
			const card = get.cardPile2(card => card.name === "jiu");
			if (card) {
				await player.gain(card, "gain2");
			}
			let eff = -1;
			if (trigger.targets) {
				for (const target of trigger.targets) {
					eff += get.effect(target, trigger.card, trigger.player, trigger.player);
				}
			}
			const result = await trigger.player
				.chooseBool()
				.set("prompt", "疏和")
				.set("prompt2", `令${get.translation(trigger.card)}无效并视为使用一张【酒】，或点取消令${get.translation(player)}摸一张牌`)
				.set("choice", eff < 0)
				.forResult();
			if (result.bool) {
				trigger.targets.length = 0;
				trigger.all_excluded = true;
				game.log(trigger.card, "被无效了");
				const card = { name: "jiu", isCard: true };
				if (trigger.player.hasUseTarget(card)) {
					const next = trigger.player.chooseUseTarget(card, false, true);
					event.next.remove(next);
					trigger.after.push(next);
				}
			} else {
				await player.draw();
			}
		},
	},
	dcjilie: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		selectCard: [1, Infinity],
		complexCard: true,
		ignoreMod: true,
		filter(event, player) {
			return player.hasCards("he", card => lib.skill.dcjilie.filterCard(card, player));
		},
		filterCard(card, player) {
			return lib.filter.cardDiscardable(card, player, "dcjilie");
		},
		check(card) {
			const player = get.player();
			const suit = get.suit(card, player);
			const value = get.value(card);
			if (ui.selected.cards.some(selected => get.suit(selected, player) === suit)) {
				return -value;
			}
			return 7 - value;
		},
		async content(event, trigger, player) {
			let num = event.cards.map(card => get.suit(card, player)).toUniqued().length * 2;
			while (num > 0) {
				num--;
				const judgeResult = await player.judge({ judge: card => (get.name(card) === "sha" ? 10 : -1) }).forResult();
				if (judgeResult?.name !== "sha") {
					continue;
				}
				const card = get.autoViewAs({ name: "sha", nature: get.nature(judgeResult.card, false), isCard: true }, []);
				if (player.hasUseTarget(card, undefined, false)) {
					await player.chooseUseTarget({ card, forced: true, addCount: false }).set("oncard", () => {
						// 此时基础伤害为 1，本次用牌尚未计入历史。
						_status.event.baseDamage += player.countHistory("useCard", evt => evt.card.name === "sha");
					});
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (!player.hasCards("he", card => get.value(card) < 7 && lib.skill.dcjilie.filterCard(card, player))) {
						return 0;
					}
					return player.hasValueTarget({ name: "sha", isCard: true }, undefined, false) ? 1 : 0;
				},
			},
		},
	},
};

export const translate = {
	dc_zhushuo: "朱铄",
	dczsshuhe: "疏和",
	dczsshuhe_info: "每回合限一次，其他角色使用伤害牌时，你可以从牌堆获得一张【酒】，令其选择一项：1.令此牌无效并视为使用一张不计入次数限制的【酒】；2.令你摸一张牌。",
	dcjilie: "急烈",
	dcjilie_info: "出牌阶段限一次，你可以弃置任意张牌，弃置牌中每有一种花色便进行两次判定。若判定结果为【杀】，你视为使用此【杀】（此【杀】伤害为本回合你使用【杀】的次数）。",
	"#dczsshuhe1": "今日以酒会友，切莫伤了和气。",
	"#dczsshuhe2": "吾恃三分薄面，诸君且一饮而尽！",
	"#dcjilie1": "吾言不听，吾剑听否！",
	"#dcjilie2": "再戏同僚，休怪此剑不认故交！",
	"#dc_zhushuo:die": "气煞我也，气煞我也！",
};

export const characterTitle = {
	dc_zhushuo: "醇浆遏斗",
};

export const rank = "bp";

export const rarity = "rare";
