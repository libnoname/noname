import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kano: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kano_liezhen", "kano_poyu"],
		names: "雾岛|佳乃",
	},
};

export const skill = {
	//雾岛佳乃
	kano_liezhen: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getHistory("useCard").length > 0;
		},
		frequent: true,
		async cost(event, trigger, player) {
			let history = player.getHistory("useCard");
			if (history.length > 1) {
				let type = get.type2(history[0].card, false);
				for (let i = 1; i < history.length; i++) {
					if (get.type2(history[i].card, false) != type) {
						const result = await player
							.chooseButton(["列阵：是否视为使用其中一种牌？", [["kano_paibingbuzhen"].concat(get.zhinangs()), "vcard"]])
							.set("filterButton", button => {
								return _status.event.player.hasUseTarget({
									name: button.link[2],
									isCard: true,
								});
							})
							.set("ai", button => {
								return _status.event.player.getUseValue({
									name: button.link[2],
									isCard: true,
								});
							})
							.forResult();
						if (result.bool) {
							event.result = {
								bool: true,
								cost_data: {
									links: result.links,
								},
							};
						}
						return;
					}
				}
			}
			let str = _status.renku.length ? "获得仁库中的所有牌" : "摸两张牌";
			event.result = await player.chooseBool(get.prompt(event.skill), str).set("frequentSkill", event.skill).forResult();
		},
		async content(event, trigger, player) {
			const result = event.cost_data;
			if (!result || !result.links.length) {
				if (_status.renku.length) {
					const cards = _status.renku.slice(0);
					await player.gain(cards, "gain2", "fromRenku");
				} else {
					player.draw(2);
				}
			} else {
				player.chooseUseTarget(result.links[0][2], true);
			}
		},
		init(player) {
			player.storage.renku = true;
		},
	},
	kano_poyu: {
		trigger: { target: "useCardToTargeted" },
		charlotte: true,
		filter(event, player) {
			return _status.renku.length > 0 && (event.card.name == "sha" || (get.type(event.card) == "trick" && get.tag(event.card, "damage") > 0));
		},
		check(trigger, player) {
			return get.effect(player, trigger.card, trigger.player, player) < 0;
		},
		async content(event, trigger, player) {
			const judgeResult = await player.judge().forResult();
			const bool = (() => {
				const type = get.type2(judgeResult.card.name);
				for (const i of _status.renku) {
					if (get.suit(i) == judgeResult.suit || get.type2(i) == type) {
						return true;
					}
				}
				return false;
			})();
			if (!bool) {
				return;
			}
			const result = await player
				.chooseButton(["是否移去一张牌，令" + get.translation(trigger.card) + "对你无效？", _status.renku])
				.set("types", [judgeResult.suit, get.type2(judgeResult.card.name)])
				.set("filterButton", button => {
					const types = _status.event.types;
					return get.suit(button.link, false) == types[0] || get.type2(button.link, false) == types[1];
				})
				.set("ai", () => 1)
				.forResult();
			if (result.bool) {
				const card = result.links[0];
				player.$throw(card, 1000);
				game.cardsDiscard(card).fromRenku = true;
				game.log(player, "将", card, "置入了弃牌堆");
				trigger.excluded.add(player);
				game.updateRenku();
			}
		},
		init(player) {
			player.storage.renku = true;
		},
	},
};

export const translate = {
	key_kano: "雾岛佳乃",
	kano_liezhen: "列阵",
	kano_liezhen_info: `结束阶段，若你本回合内使用过牌且这些牌的类型：不均相同，你可视为使用${get.poptip("kano_paibingbuzhen")}或${get.poptip("rule_zhinang")}；均相同，你获得仁库中的所有牌（没有则改为摸两张牌）。`,
	kano_poyu: "破羽",
	kano_poyu_info: "异能技，当你成为【杀】或伤害性锦囊牌的目标后，若仁库中有牌，你可判定。然后你可从仁库中移去一张与此牌类型或花色相同的牌，令此牌对你无效。",
	kano_poyu_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rarity = "epic";
