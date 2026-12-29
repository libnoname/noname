import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_yangwan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["spmingxuan", "new_spxianchou"],
	},
};

export const skill = {
	//手杀杨婉
	spmingxuan: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		filter(event, player) {
			const list = player.getStorage("spmingxuan");
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(current => {
					return current !== player && !list.includes(current);
				})
			);
		},
		async content(event, trigger, player) {
			const suits = player
				.getCards("h")
				.map(card => get.suit(card, player))
				.toUniqued();
			const targets = game.filterPlayer(current => {
				return current !== player && !player.getStorage(event.name).includes(current);
			});
			const numx = Math.min(suits.length, targets.length);
			const result = await player
				.chooseCard({
					position: "h",
					forced: true,
					selectCard: [1, numx],
					prompt: `瞑昡：请选择至多${get.cnNumber(numx)}张花色各不相同的手牌`,
					filterCard: (card, player) => ui.selected.cards.every(cardx => get.suit(cardx, player) !== get.suit(card, player)),
				})
				.set("complexCard", true)
				.set("ai", card => 6 - get.value(card))
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			const cards = result.cards.randomSort();
			const targets2 = targets.randomGets(cards.length).sortBySeat();
			player.line(targets2, "green");
			const gain_list = targets2.map((target, index) => {
				return [target, cards[index]];
			});
			await game
				.loseAsync({
					gain_list,
					player,
					cards,
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
			await game.delayx();
			let num = 0;
			for (const target of targets2) {
				if (!target.isIn()) {
					continue;
				}
				const result2 = await target
					.chooseToUse({
						filterCard: (card, player, event) => {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.filterCard(card, player, event);
						},
						prompt: `对${get.translation(player)}使用一张杀，否则交给其一张牌，且其摸一张牌`,
					})
					.set("targetRequired", true)
					.set("complexSelect", true)
					.set("complexTarget", true)
					.set("filterTarget", (card, player, target) => {
						if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.filterTarget(card, player, target);
					})
					.set("sourcex", player)
					.set("addCount", false)
					.forResult();
				if (result2?.bool) {
					num++;
					player.markAuto(event.name, target);
				} else {
					num--;
					const hs = target.getCards("he");
					if (!hs.length) {
						continue;
					}
					const result = await target.chooseToGive({ target: player, position: "he", forced: true }).forResult();
					await player.draw();
				}
				if (Math.abs(num) === targets2.length) {
					const result2 = await player
						.chooseTarget({ prompt: "是否令一名未被记录的角色视为使用一张杀？", filterTarget: (card, player, target) => get.event().targetx.includes(target) })
						.set(
							"targetx",
							game.filterPlayer(current => {
								return !player.getStorage(event.name).includes(current);
							})
						)
						.set("ai", target => {
							const player = get.player();
							const card = new lib.element.VCard({ name: "sha", isCard: true });
							return target.getUseValue(card) * get.attitude(player, target);
						})
						.forResult();
					if (result2?.bool) {
						const target = result2.targets[0];
						const card = new lib.element.VCard({ name: "sha", isCard: true });
						if (target.hasUseTarget(card)) {
							await target.chooseUseTarget({ card, forced: true, addCount: false });
						}
					}
				}
			}
		},
		intro: { content: "已被$使用过杀" },
	},
	spxianchou: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return (
				event.source?.isIn() &&
				event.source !== player &&
				game.hasPlayer(current => {
					return current !== player && current !== event.source;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => {
						const { source } = get.event().getTrigger();
						return target !== player && target !== source;
					},
				})
				.set("ai", target => {
					const card = new lib.element.VCard({ name: "sha", isCard: true });
					const { source } = get.event().getTrigger();
					if (get.attitude(target, get.player()) <= 0) {
						return 0;
					}
					return get.effect(source, card, target, get.player()) * Math.sqrt(target.countCards("he"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const result = await target
				.chooseToDiscard({ position: "he", prompt: `是否弃置一张牌，视为对${get.translation(trigger.source)}使用一张【杀】？` })
				.set("ai", card => {
					return get.event().goon - get.value(card);
				})
				.set(
					"goon",
					(() => {
						let eff = get.recoverEffect(player, target, target);
						if (target.canUse(card, trigger.source, false)) {
							eff += get.effect(trigger.source, card, target, target);
						}
						return eff;
					})()
				)
				.forResult();
			if (!result?.bool || !target.canUse(card, trigger.source, false)) {
				return;
			}
			const next = target.useCard({ card, targets: [trigger.source], addCount: false });
			await next;
			if (
				target.hasHistory("sourceDamage", evt => {
					return evt.card === next.card && evt.getParent("useCard") === next;
				})
			) {
				await target.draw();
				await player.recover();
			}
		},
	},
	new_spxianchou: {
		audio: "spxianchou",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return (
				event.source?.isIn() &&
				event.source !== player &&
				game.hasPlayer(current => {
					return current !== player && current !== event.source;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => {
						const { source } = get.event().getTrigger();
						return target !== player && target !== source;
					},
				})
				.set("ai", target => {
					const card = new lib.element.VCard({ name: "sha", isCard: true });
					const { source } = get.event().getTrigger();
					if (get.attitude(target, get.player()) <= 0) {
						return 0;
					}
					return get.effect(source, card, target, get.player());
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			if (!target.canUse(card, trigger.source, false)) {
				return;
			}
			const result = await target
				.chooseBool({ prompt: `是否视为对${get.translation(trigger.source)}使用一张杀？` })
				.set("choice", get.effect(trigger.source, card, target, target) + get.recoverEffect(player, player, target) > 0)
				.forResult();
			if (!result?.bool) {
				return;
			}
			const next = target.useCard({ card, targets: [trigger.source], addCount: false });
			await next;
			if (
				target.hasHistory("sourceDamage", evt => {
					return evt.card === next.card && evt.getParent("useCard") === next;
				})
			) {
				await player.recover();
				await target.draw();
			}
		},
	},
};

export const translate = {
	sp_yangwan_prefix: "谋",
	sp_yangwan: "谋杨婉",
	spmingxuan: "瞑眩",
	spmingxuan_info: "锁定技，出牌阶段开始时，你须选择至多X张花色各不相同的手牌（X为未被此技能记录的其他角色数），将这些牌随机交给这些角色中的等量角色。然后这些角色依次选择一项：1.对你使用一张【杀】，然后你记录其；2.交给你一张牌，然后你摸一张牌。若这些角色均选择了同一项，你可令一名未被记录的角色视为使用一张【杀】。",
	spxianchou: "陷仇",
	spxianchou_info: "当你受到其他角色造成的伤害后，你可选择一名不为伤害来源的其他角色。该角色可以弃置一张牌，视为对伤害来源使用一张【杀】（无距离限制）。若其因此【杀】造成了伤害，其摸一张牌，你回复1点体力。",
	new_spxianchou: "陷仇",
	new_spxianchou_info: "当你受到其他角色造成的伤害后，你可选择一名不为伤害来源的其他角色。该角色可以视为对伤害来源使用一张【杀】（无距离限制）。若其因此【杀】造成了伤害，则你回复1点体力，其摸一张牌。",
	"#spmingxuan1": "闻汝节行俱佳，今特设宴相请。",
	"#spmingxuan2": "百闻不如一见，夫人果真非凡。",
	"#spxianchou1": "夫君勿忘，杀妻害子之仇！",
	"#spxianchou2": "吾母子之仇，便全靠夫君来报了！",
	"#sp_yangwan:die": "引狗入寨，悔恨交加……",
};

export const characterTitle = {
	sp_yangwan: "迷计惑心",
};

export const rank = "b";

export const rarity = "rare";
