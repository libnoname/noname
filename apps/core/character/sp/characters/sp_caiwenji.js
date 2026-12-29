import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_caiwenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["chenqing", "mozhi"],
	},
};

export const skill = {
	chenqing: {
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			return event.player.hp <= 0 && game.hasPlayer(current => current != player && current != event.player);
		},
		round: 1,
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target != player && target != get.event().targetx;
				})
				.set("ai", target => {
					const { player, targetx } = get.event();
					if (get.attitude(player, targetx) > 0) {
						const att1 = get.attitude(target, player);
						const att2 = get.attitude(target, targetx);
						const att3 = get.attitude(player, target);
						if (att3 < 0) {
							return 0;
						}
						return att1 / 2 + att2 + att3;
					}
					return 0;
				})
				.set("targetx", target)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await target.draw(4);
			if (!target.countCards("he", card => lib.filter.cardDiscardable(card, target, "chenqing"))) {
				return;
			}
			const { player: tosave } = trigger;
			const att = get.attitude(target, tosave);
			const hastao = target.countCards("hs", card => target.canSaveCard(card, tosave)) >= 1 - tosave.hp;
			const result = await target
				.chooseToDiscard(4, true, "he")
				.set("ai", card => {
					const { hastao, att } = get.event();
					if (!hastao && att > 0) {
						const suit = get.suit(card);
						for (let i = 0; i < ui.selected.cards.length; i++) {
							if (get.suit(ui.selected.cards[i]) == suit) {
								return -4 - get.value(card);
							}
						}
					}
					if (att < 0 && ui.selected.cards.length == 3) {
						const suit = get.suit(card);
						for (let i = 0; i < ui.selected.cards.length; i++) {
							if (get.suit(ui.selected.cards[i]) == suit) {
								return -get.value(card);
							}
						}
						return -10 - get.value(card);
					}
					return -get.value(card);
				})
				.set("hastao", hastao)
				.set("att", att)
				.forResult();
			if (result?.cards?.length === 4) {
				const suits = result.cards.map(card => get.suit(card)).toUniqued();
				const tao = get.autoViewAs({ name: "tao", isCard: true });
				if (suits.length == 4 && lib.filter.cardSavable(tao, target, tosave)) {
					await target.useCard(tao, tosave);
				}
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.5,
		},
	},
	mozhi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getHistory("useCard", evt => evt.isPhaseUsing() && ["basic", "trick"].includes(get.type(evt.card))).length > 0 && player.countCards("hs") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			let count = 2;
			let history = player.getHistory("useCard", evt => evt.isPhaseUsing() && ["basic", "trick"].includes(get.type(evt.card)));
			while (count-- && history.length && player.countCards("hs")) {
				let card = history.shift().card;
				card = { name: card.name, nature: card.nature };
				if (player.hasUseTarget(card, true, true)) {
					const name = `${event.name}_backup`;
					game.broadcastAll(
						(name, card) => {
							lib.skill[name].viewAs = card;
						},
						name,
						card
					);
					const next = player.chooseToUse();
					next.logSkill = event.name;
					next.set("openskilldialog", `默识：将一张手牌当${get.translation(card)}使用`);
					next.set("norestore", true);
					next.set("_backupevent", name);
					next.set("custom", {
						add: {},
						replace: { window() {} },
					});
					next.backup(name);
					const result = await next.forResult();
					if (!result?.bool) {
						break;
					}
				} else {
					break;
				}
			}
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				selectCard: 1,
				position: "hs",
				popname: true,
				log: false,
			},
		},
	},
};

export const translate = {
	sp_caiwenji: "SP蔡琰",
	sp_caiwenji_prefix: "SP",
	chenqing: "陈情",
	chenqing_info: "每轮限一次，当一名角色处于濒死状态时，你可以令另一名其他角色摸四张牌，然后其弃置四张牌。若其以此法弃置的四张牌花色各不相同，则视为该角色对濒死的角色使用一张【桃】。",
	mozhi: "默识",
	mozhi_info: "结束阶段，你可以将一张手牌当做你本回合出牌阶段内使用的第一张基本或普通锦囊牌使用。然后你可以将一张手牌当做你本回合出牌阶段内使用的第二张基本或普通锦囊牌使用（以此法使用的牌须满足使用的限制）。",
	"#chenqing1": "陈生死离别之苦，悲乱世之跌宕。",
	"#chenqing2": "乱世陈情，字字血泪！",
	"#mozhi1": "博闻强识，不辱才女之名。",
	"#mozhi2": "今日默书，方恨千卷诗书未能全记。",
	"#sp_caiwenji:die": "命运……弄人……",
};

export const characterTitle = {
	sp_caiwenji: "金璧之才",
};

export const rank = "b";

export const rarity = "rare";
