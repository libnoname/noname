import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_ehuan: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["psdiwan", "pssuiluan", "psconghan"],
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	//鄂焕
	psdiwan: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha" && event.isFirstTarget;
		},
		frequent: true,
		usable: 1,
		async content(event, trigger, player) {
			player.draw(trigger.targets.length);
		},
	},
	pssuiluan: {
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (player.group !== "qun" || event.card.name !== "sha") {
				return false;
			}
			return game.countPlayer(target => !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target)) > 1;
		},
		groupSkill: "qun",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					get.prompt2(event.skill),
					(card, player, target) => {
						const event = get.event().getTrigger();
						return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
					},
					2
				)
				.set("ai", target => {
					const player = get.event().player;
					const event = get.event().getTrigger();
					return get.effect(target, event.card, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.targets.addArray(event.targets);
			player.addTempSkill("pssuiluan_effect");
			trigger.card.pssuiluan = true;
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: ["useCardAfter", "damageEnd"] },
				filter(event, player) {
					if (event.name === "damage") {
						return player.group !== "shu" && event.getParent(4).name === "pssuiluan_effect";
					}
					return event.card.pssuiluan && (event.targets || []).some(i => i.isIn());
				},
				forced: true,
				popup: false,
				forceDie: true,
				async content(event, trigger, player) {
					if (trigger.name === "damage") {
						await player.changeGroup("shu");
						return;
					}
					const targets = trigger.targets.filter(i => i.isIn()).sortBySeat();
					for (const target of targets) {
						await target
							.chooseToUse(
								(card, player, event, ...args) => {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard(card, player, event, ...args);
								},
								`随乱：是否对${get.translation(player)}使用一张【杀】？`
							)
							.set("filterTarget", (card, player, target, ...args) => {
								if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
									return false;
								}
								return lib.filter.filterTarget(card, player, target, ...args);
							})
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("complexTarget", true)
							.set("sourcex", player);
					}
				},
			},
		},
	},
	psconghan: {
		trigger: { global: "damageSource" },
		filter(event, player) {
			if (player.group !== "shu" || !event.source || !event.player.isIn()) {
				return false;
			}
			return event.source.getSeatNum() === 1 && (player.hasSha() || (_status.connectMode && player.countCards("hs")));
		},
		direct: true,
		groupSkill: "shu",
		seatRelated: true,
		clearTime: true,
		async content(event, trigger, player) {
			player
				.chooseToUse(
					(card, player, event, ...args) => {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard(card, player, event, ...args);
					},
					get.prompt2("psconghan", trigger.player)
				)
				.set("filterTarget", (card, player, target, ...args) => {
					if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.filterTarget(card, player, target, ...args);
				})
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("logSkill", ["psconghan", trigger.player])
				.set("sourcex", trigger.player);
		},
	},
};

export const translate = {
	yj_ehuan: "鄂焕",
	psdiwan: "敌万",
	psdiwan_info: "每回合限一次，当你使用【杀】指定第一个目标后，你可以摸X张牌（X为此牌指定的目标数）。",
	pssuiluan: "随乱",
	pssuiluan_info: "群势力技。你使用【杀】可以额外指定两个目标，若如此做，此牌结算完毕后，所有目标角色可依次对你使用一张【杀】，你以此法受到伤害后，将势力变更至蜀。",
	psconghan: "从汉",
	psconghan_info: "蜀势力技。一号位造成伤害后，你可以对受伤角色使用一张【杀】。",
};

export const characterTitle = {
	yj_ehuan: "牙门勇将",
};

export const rank = "bp";

export const rarity = "rare";
