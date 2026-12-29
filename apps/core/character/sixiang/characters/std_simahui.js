import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_simahui: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdjianjie", "stdchenghao"],
		names: "司马|徽",
	},
};

export const skill = {
	//四象封印·白虎
	//司马徽
	stdjianjie: {
		audio: "jianjie",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 3], (card, player, target) => {
					return target.countCards("he");
				})
				.set("ai", target => get.attitude(get.player(), target) * target.countCards("he"))
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const map = new Map();
			for (const target of targets) {
				const result = await player.choosePlayerCard(target, `请选择${get.translation(target)}要展示的牌`, "he", true).forResult();
				if (result?.cards?.length) {
					map.set(target, result.cards[0]);
				}
			}
			await player
				.showCards(Array.from(map.values()), get.translation(player) + "发动了【荐杰】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						button.node.gaintag.innerHTML = target.getName();
					}
				})
				.set("delay_time", Math.max(2.5, map.size));
			await game.doAsyncInOrder(targets, async (target, index) => {
				const card = map.get(target);
				let vcard;
				switch (get.color(card, target)) {
					case "red":
						vcard = get.autoViewAs({ name: "huogong" }, [card]);
						break;
					case "black":
						vcard = get.autoViewAs({ name: "tiesuo" }, [card]);
						break;
					default:
						return;
				}
				return target.chooseUseTarget(vcard, [card], false);
			});
		},
	},
	stdchenghao: {
		audio: "xinfu_chenghao",
		trigger: { global: "damageBegin3" },
		usable: 1,
		filter(event, player) {
			return event.hasNature();
		},
		check: () => true,
		async content(event, trigger, player) {
			const cards = get.cards(1, true);
			await player.viewCards("称好：牌堆顶的一张牌", cards);
			const result = await player
				.chooseTarget(`将${get.translation(cards)}交给一名角色`, true)
				.set("ai", function (target) {
					const att = get.attitude(_status.event.player, target);
					if (_status.event.enemy) {
						return -att;
					} else if (att > 0) {
						return att / (1 + target.countCards("h"));
					} else {
						return att / 100;
					}
				})
				.set("enemy", get.value(cards[0], player, "raw") < 0)
				.forResult();
			if (result?.targets?.length) {
				const [target] = result.targets;
				player.line(target, "green");
				await target.gain(cards, "draw");
			}
		},
	},
};

export const translate = {
	std_simahui: "标司马徽",
	std_simahui_prefix: "标",
	stdjianjie: "荐杰",
	stdjianjie_info: "准备阶段，你可展示至多三名角色各一张牌，这些角色依次可以将展示的红色/黑色牌当做【火攻】/【铁索连环】使用。",
	stdchenghao: "称好",
	stdchenghao_info: "每回合限一次，有角色受到属性伤害时，你可观看牌堆顶的一张牌，然后将之交给任意角色。",
};

export const rank = "bm";

export const rarity = "rare";
