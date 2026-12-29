import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_shendan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["draglianxiang", "dragpingmeng"],
	},
};

export const skill = {
	//申耽申仪
	draglianxiang: {
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.player !== player && player.countCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("he", get.prompt2(event.skill))
				.set("ai", card => {
					const player = get.player();
					const targets = game.filterPlayer(current => {
						if (get.attitude(player, current) <= 0) {
							return false;
						}
						const count = c => (c === player ? -1 : 0) + c.countCards("h");
						return !game.hasPlayer(currentx => count(currentx) > count(current));
					});
					if (targets.length) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			const targets = game.filterPlayer(current => current.isMaxHandcard());
			if (!targets.length) {
				return;
			}
			let target = targets[0];
			if (targets.length > 1) {
				const result = await player
					.chooseTarget("令场上手牌数最多的一名角色摸一张牌", true, (card, player, target) => target.isMaxHandcard())
					.set("ai", target => get.attitude(get.player(), target))
					.forResult();
				if (result.bool) {
					target = result.targets[0];
				}
			}
			player.line(target, "green");
			await target.draw();
		},
	},
	dragpingmeng: {
		trigger: {
			player: ["loseAfter", "useCard"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player) {
			if (player.countCards("h") >= player.maxHp) {
				return false;
			}
			if (event.name === "useCard") {
				return event.card.name === "sha";
			}
			if (player.countCards("h")) {
				return false;
			}
			const evt = event.getl(player);
			return evt?.player === player && evt?.hs?.length > 0;
		},
		async content(event, trigger, player) {
			const list = lib.group.slice().remove(player.group);
			const result = await player
				.chooseControl(list)
				.set("prompt", "平孟：请选择要变更为的势力")
				.set("ai", () => _status.event.choice)
				.set("choice", list.randomGet())
				.forResult();
			await player.changeGroup(result.control);
			if (player.countCards("h") < player.maxHp) {
				await player.drawTo(player.maxHp);
			}
			player.addTempSkill("dragpingmeng_effect");
		},
		subSkill: {
			effect: {
				trigger: {
					global: "phaseJieshuBegin",
				},
				direct: true,
				charlotte: true,
				async content(event, trigger, player) {
					const card = get.autoViewAs({ name: "sha", isCard: true });
					if (player.hasUseTarget(card)) {
						await player.chooseUseTarget(card);
					}
				},
			},
		},
		ai: {
			threaten: 0.8,
			effect: {
				player_use(card, player, target) {
					if (player.countCards("h") === 1) {
						return [1, 0.8];
					}
				},
				target(card, player, target) {
					if (get.tag(card, "loseCard") && target.countCards("h") === 1) {
						return 0.5;
					}
				},
			},
			noh: true,
			skillTagFilter(player, tag) {
				if (tag === "noh") {
					if (player.countCards("h") !== 1) {
						return false;
					}
				}
			},
		},
	},
};

export const translate = {
	drag_shendan: "龙申耽",
	drag_shendan_prefix: "龙",
	draglianxiang: "连降",
	draglianxiang_info: "你成为其他角色使用牌的目标时，可以弃置一张牌，然后令一名手牌数全场最多的角色摸一张牌。",
	dragpingmeng: "平孟",
	dragpingmeng_info: "你使用【杀】或失去最后的手牌时，可以变更势力并将手牌补至体力上限，然后当前回合结束阶段，你可视为使用一张【杀】。",
};

export const characterTitle = {
	drag_shendan: "败阵降曹",
};

export const rank = "bp";

export const rarity = "epic";
