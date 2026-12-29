import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_weiguan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbqingshi", "dcsbzaoji"],
	},
};

export const skill = {
	// 谋卫瓘
	dcsbqingshi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const evts = player.getHistory("lose", evt => (evt.relatedEvent || evt.getParent()) === event);
			if (evts && evts.length === 1 && evts[0].hs.length > 0) {
				if (!player.countCards("h", card => get.name(card, player) === "sha")) {
					return true;
				}
			}
		},
		async cost(event, trigger, player) {
			const list = game.filterPlayer(current => {
				if (current.hasHistory("damage")) {
					return false;
				}
				return player.canUse(get.autoViewAs({ name: "sha", isCard: true }), current, true, false);
			});
			if (!list.length) return false;
			const result = await player
				.chooseTarget({
					prompt: get.prompt("dcsbqingshi"),
					prompt: "视为对一名其他角色使用【杀】，若造成伤害，结束阶段其可以对你使用【杀】。",
					selectTarget: 1,
					list,
					filterTarget(card, player, target) {
						if (player === target) return false;
						return get.event().list.includes(target);
					},
					ai(target) {
						return get.effect(target, get.autoViewAs({ name: "sha", isCard: true }), player, player) + target.hasSha(null, true) * get.effect(player, get.autoViewAs({ name: "sha", isCard: true }), target, player);
					},
				})
				.forResult();
			if (result?.targets?.length) {
				event.result = {
					bool: true,
					cost_data: result.targets[0],
				};
			}
		},
		async content(event, trigger, player) {
			const target = event.cost_data;
			const useEvent = player.useCard({
				card: get.autoViewAs({ name: "sha", isCard: true }),
				targets: [target],
				addCount: false,
			});
			await useEvent;
			const victim = game.filterPlayer2(current => {
				return current.hasHistory("damage", evt => evt.card === useEvent.card);
			});
			if (victim.length) {
				player.addTempSkill("dcsbqingshi_sha");
				player.markAuto("dcsbqingshi_sha", victim);
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				trigger: { global: "phaseJieshuBegin" },
				direct: true,
				async content(event, trigger, player) {
					const enables = player
						.getStorage("dcsbqingshi_sha")
						.filter(current => current.isIn())
						.sortBySeat();
					if (!enables.length) return;
					game.doAsyncInOrder(enables, async current => {
						await current
							.chooseToUse(
								function (card, player, event) {
									if (get.name(card) !== "sha") {
										return false;
									}
									return lib.filter.filterCard.apply(this, arguments);
								},
								"清势：是否对" + get.translation(player) + "使用一张【杀】？"
							)
							.set("targetRequired", true)
							.set("complexSelect", true)
							.set("complexTarget", true)
							.set("filterTarget", function (card, player, target) {
								if (target != get.event().sourcex && !ui.selected.targets.includes(get.event().sourcex)) {
									return false;
								}
								return lib.filter.filterTarget.apply(this, arguments);
							})
							.set("sourcex", player);
					});
				},
			},
		},
	},
	dcsbzaoji: {
		audio: 2,
		trigger: { player: "damageEnd" },
		prompt2: "摸三张牌并弃置其中的【杀】",
		async content(event, trigger, player) {
			const { cards = [] } = await player.draw(3).forResult();
			const sha = cards.filter(card => get.name(card, player) === "sha");
			if (sha.length) {
				player.discard(sha);
			}
		},
		group: "dcsbzaoji_damage",
		subSkill: {
			damage: {
				trigger: { source: "damageBegin1" },
				direct: true,
				filter(event, player) {
					return player.countCards("h", card => get.name(card, player) === "sha");
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseToDiscard({
							prompt: `###${get.prompt("dcsbzaoji")}###弃置一张【杀】令伤害+1`,
							position: "h",
							selectCard: 1,
							logSkill: "dcsbzaoji",
							target: trigger.player,
							filterCard(card, player) {
								return get.name(card, player) === "sha";
							},
							ai(card) {
								return get.attitude(get.player(), get.event().target) <= 0;
							},
						})
						.forResult();
					if (result?.cards?.length) {
						trigger.num++;
					}
				},
			},
		},
	},
};

export const translate = {
	dc_sb_weiguan: "新杀谋卫瓘",
	dc_sb_weiguan_prefix: "新杀谋",
	dcsbqingshi: "清势",
	dcsbqingshi_info: "当你使用手牌结算后，若你的手牌里没有【杀】，你可以视为对此回合未受到伤害的一名其他角色使用一张【杀】，此回合结束阶段，此回合以此法受到伤害的角色可对你使用一张【杀】（不可叠加）。",
	dcsbzaoji: "造疾",
	dcsbzaoji_info: "当你受到伤害后，你可以摸三张牌，然后弃置其中的【杀】；当你造成伤害时，你可以弃置一张【杀】令此伤害+1。",
};

export const characterTitle = {
	dc_sb_weiguan: "明识清允",
};

export const rank = "bp";

export const rarity = "epic";
