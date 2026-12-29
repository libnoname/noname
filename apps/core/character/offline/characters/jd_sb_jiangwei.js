import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jdsbtiaoxin", "jdsbzhiji"],
		dieAudios: ["sb_jiangwei"],
	},
};

export const skill = {
	//九鼎-姜维
	jdsbtiaoxin: {
		audio: "sbtiaoxin",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		filterTarget: lib.filter.notMe,
		selectTarget() {
			return [1, get.player().getHp()];
		},
		multiline: true,
		async content(event, trigger, player) {
			const target = event.target;
			const { bool } = await target
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					`挑衅：对${get.translation(player)}使用一张杀，或令其获得你一张牌`
				)
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("sourcex", player)
				.forResult();
			if (!target.countGainableCards(player, "he")) {
				return;
			}
			if (!bool || (bool && !target.hasHistory("sourceDamage", evt => evt.getParent(4) === event))) {
				await player.gainPlayerCard(target, "he", true);
			}
		},
		ai: {
			threaten: 1.2,
			order: 4,
			expose: 0.2,
			result: {
				target(player, target) {
					if (target.countGainableCards(player, "he") === 0) {
						return 0;
					}
					return -1;
				},
				player(player, target) {
					if (!target.canUse("sha", player)) {
						return 0;
					}
					if (target.countCards("h") === 0) {
						return 0;
					}
					if (target.countCards("h") === 1) {
						return -0.1;
					}
					if (player.hp <= 2) {
						return -2;
					}
					if (player.countCards("h", "shan") === 0) {
						return -1;
					}
					return -0.5;
				},
			},
		},
	},
	jdsbzhiji: {
		audio: "sbzhiji",
		trigger: {
			player: "dying",
		},
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(2);
			await player.loseMaxHp();
			await player.addSkills("jdsbbeifa");
			if (player.isMinHandcard()) {
				await player.draw(2);
			}
		},
		derivation: "jdsbbeifa",
	},
	jdsbbeifa: {
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, Infinity],
		check(card) {
			if (ui.selected.cards.length > 2) {
				return 0;
			}
			const player = get.player();
			if (game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && current.getCards("h").some(cardx => get.name(cardx) === get.name(card)))) {
				return 1;
			}
			return 7.5 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const cards = event.cards;
			const num = cards.length;
			const names = cards.map(card => get.name(card)).toUniqued();
			if (!game.hasPlayer(current => current !== player && current.countCards("h"))) {
				return;
			}
			const { targets } = await player
				.chooseTarget(`北伐：令一名其他角色展示${num}张手牌`, true, (card, player, target) => target !== player && target.countCards("h"))
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target) * (1 + target.countCards("h"));
				})
				.forResult();
			if (!targets || !targets.length) {
				return;
			}
			const target = targets[0];
			const { cards: showCards } = await target
				.chooseCard("h", Math.min(num, target.countCards("h")), true, `选择${get.translation(num)}张手牌展示`)
				.set("ai", card => {
					const player = get.player();
					const goon = get.event().goon;
					const names = get.event().names;
					if (goon) {
						if (names.includes(get.name(card))) {
							return 10;
						}
						return 7.5 - get.value(card);
					}
					if (names.includes(get.name(card))) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.set("goon", get.attitude(target, player) > 0)
				.set("names", names)
				.forResult();
			if (!showCards || !showCards.length) {
				return;
			}
			await target.showCards(showCards);
			while (showCards.some(card => names.includes(get.name(card)) && player.hasUseTarget(get.autoViewAs({ name: "sha" }, [card]), false, false))) {
				const { links } = await player
					.chooseButton(["北伐：将其中一张牌当【杀】使用", showCards])
					.set("filterButton", button => {
						const player = get.player();
						const card = button.link;
						if (!get.event().names.includes(get.name(card))) {
							return false;
						}
						return player.hasUseTarget(get.autoViewAs({ name: "sha" }, [card]), false, false);
					})
					.set("ai", button => get.value(button.link))
					.set("names", names)
					.forResult();
				if (!links || !links.length) {
					break;
				}
				showCards.removeArray(links);
				const card = links[0];
				const cardx = {
					name: "sha",
					cards: [card],
				};
				await player.chooseUseTarget(cardx, [card], true, false);
			}
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					if (!game.hasPlayer(current => get.effect(current, { name: "sha" }, player, player) > 0)) {
						return 0;
					}
					const names = player
						.getCards("he")
						.map(card => get.name(card))
						.toUniqued();
					if (game.hasPlayer(current => current !== player && get.attitude(player, current) > 0 && current.getCards("h").some(card => names.includes(get.name(card))))) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	jd_sb_jiangwei: "九鼎姜维",
	jd_sb_jiangwei_prefix: "九鼎",
	jdsbtiaoxin: "挑衅",
	jdsbtiaoxin_info: "出牌阶段限一次。你可以选择至多X名角色（X为你的体力值），令这些角色选择一项：1.对你使用一张无距离限制的【杀】，此【杀】结算结束后，若此【杀】未造成伤害，你获得其一张牌；2.你获得其一张牌。",
	jdsbzhiji: "志继",
	jdsbzhiji_info: `觉醒技，当你进入濒死状态时，你回复体力至2点，减少1点体力上限，获得${get.poptip("jdsbbeifa")}，然后若你的手牌数为全场最少，你摸两张牌。`,
	jdsbbeifa: "北伐",
	jdsbbeifa_info: "出牌阶段，你可以弃置任意张手牌，然后令一名其他角色展示等量张手牌。若如此做，你可以将其展示牌中与你弃置牌中牌名相同的牌当无次数限制的【杀】使用，然后你可以重复此流程。",
};

export const characterTitle = {
	jd_sb_jiangwei: "妙算神谟",
};

export const rank = "bp";

export const rarity = "rare";
