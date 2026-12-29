import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_shenyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["draglianxiang", "dragpanfeng"],
	},
};

export const skill = {
	dragpanfeng: {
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
			let targetGroup = game.findPlayer(current => {
				if (current.group === player.group) {
					return false;
				}
				return !game.hasPlayer(currentx => {
					if (currentx.group === player.group) {
						return false;
					}
					return get.damageEffect(currentx, player, player) > get.damageEffect(current, player, player);
				});
			})?.[0]?.group;
			if (!list.includes(targetGroup)) {
				targetGroup = list.randomGet();
			}
			const result = await player
				.chooseControl(list)
				.set("prompt", "叛封：请选择要变更为的势力")
				.set("ai", () => _status.event.choice)
				.set("choice", targetGroup)
				.forResult();
			await player.changeGroup(result.control);
			if (player.countCards("h") < player.maxHp) {
				await player.drawTo(player.maxHp);
			}
			const targets = game.filterPlayer(cur => cur.group === player.group);
			if (!targets.length) {
				return;
			}
			if (targets.length === 1) {
				const target = targets[0];
				player.line(target, "green");
				await target.damage(player);
				return;
			}
			const result2 = await player
				.chooseTarget("对一名与你势力相同的角色造成1点伤害", true, (card, player, target) => target.group === player.group)
				.set("ai", target => get.damageEffect(target, get.player(), get.player()))
				.forResult();
			if (result2.bool) {
				const target = result2.targets[0];
				player.line(target, "green");
				await target.damage(player);
			}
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
	drag_shenyi: "龙申仪",
	drag_shenyi_prefix: "龙",
	dragpanfeng: "叛封",
	dragpanfeng_info: "你使用【杀】或失去最后的手牌时，可以变更势力并将手牌补至体力上限，然后对一名与你势力相同的角色造成1点伤害。",
};

export const characterTitle = {
	drag_shenyi: "背汉顺曹",
};

export const rank = "bm";

export const rarity = "rare";
