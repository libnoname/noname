import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_mifangfushiren: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["fengshi"],
		names: "糜|芳-傅|士仁",
	},
};

export const skill = {
	//糜芳傅士仁
	fengshi: {
		audio: "mffengshi",
		audioname: ["sp_mifangfushiren"],
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			return event.targets.some(target => {
				return player.countCards("h") > target.countCards("h") && (target.hasCards("he") || player.hasDiscardableCards(player, "he"));
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool, targets } = await player
				.chooseTarget(get.prompt("fengshi"), "弃置你与一名目标角色的各一张牌，然后令" + get.translation(event.card) + "对其造成的伤害+1", (card, player, target) => {
					const targets = get.event().getTrigger().targets;
					if (!targets.includes(target)) {
						return false;
					}
					return player.countCards("h") > target.countCards("h") && target.hasCards("he");
				})
				.set("ai", target => {
					let trigger = get.event().getTrigger(),
						player = trigger.player;
					if (get.attitude(player, target) > 0) {
						return 0;
					}
					let eff = get.effect(player, { name: "guohe" }, player, get.event().player) + get.effect(target, { name: "guohe" }, player, get.event().player);
					if (get.tag(trigger.card, "damage")) {
						eff += get.effect(target, trigger.card, trigger.player, get.event().player);
					}
					return eff;
				})
				.forResult();
			if (bool) {
				const target = targets[0];
				player.logSkill("fengshi", target);
				if (player.hasDiscardableCards(player, "he")) {
					await player.chooseToDiscard("he", true);
				}
				if (target.hasCards("he")) {
					await player.discardPlayerCard(target, "he", true);
				}
				if (get.tag(trigger.card, "damage")) {
					var id = target.playerid;
					var map = trigger.getParent().customArgs;
					if (!map[id]) {
						map[id] = {};
					}
					if (typeof map[id].extraDamage != "number") {
						map[id].extraDamage = 0;
					}
					map[id].extraDamage++;
				}
			}
		},
		group: "fengshi_target",
		subSkill: {
			target: {
				trigger: { target: "useCardToTargeted" },
				filter(event, player) {
					if (event.player == event.target) {
						return false;
					}
					return event.player.countCards("h") > player.countCards("h") && (event.player.hasCards("he") || player.hasDiscardableCards(player, "he"));
				},
				audio: "mffengshi",
				audioname: ["sp_mifangfushiren"],
				logTarget(event, player) {
					return player == event.player ? event.target : event.player;
				},
				prompt2(event, player) {
					var target = lib.skill.dcmffengshi.logTarget(event, player);
					return "弃置你与" + get.translation(target) + "的各一张牌，然后令" + get.translation(event.card) + "的伤害+1";
				},
				check(event, player) {
					let viewer = get.event().player,
						user = event.player,
						target = event.target;
					if (get.attitude(player, target) > 0) {
						return 0;
					}
					let eff = get.effect(user, { name: "guohe" }, user, viewer) + get.effect(target, { name: "guohe" }, user, viewer);
					if (get.tag(event.card, "damage")) {
						eff += get.effect(target, event.card, player, viewer);
					}
					return eff > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					if (player.hasDiscardableCards(player, "he")) {
						await player.chooseToDiscard("he", true);
					}
					if (target.hasCards("he")) {
						await player.discardPlayerCard(target, "he", true);
					}
					if (get.tag(trigger.card, "damage")) {
						var id = player.playerid;
						var map = trigger.getParent().customArgs;
						if (!map[id]) {
							map[id] = {};
						}
						if (typeof map[id].extraDamage != "number") {
							map[id].extraDamage = 0;
						}
						map[id].extraDamage++;
					}
				},
			},
		},
	},
	dcmffengshi: {
		audio: "mffengshi",
		audioname: ["sp_mifangfushiren"],
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player, name) {
			if (event.player === event.target || event.targets.length !== 1) {
				return false;
			}
			return event.player.countCards("h") > event.target.countCards("h") && event.target.hasCards("he") && player.hasCard(card => lib.filter.cardDiscardable(card, player, "dcmffengshi"), "he");
		},
		logTarget(event, player) {
			return player === event.player ? event.target : event.player;
		},
		prompt2(event, player) {
			const target = lib.skill.dcmffengshi.logTarget(event, player);
			return `弃置你与${get.translation(target)}的各一张牌，然后令${get.translation(event.card)}的伤害+1`;
		},
		check(event, player) {
			const viewer = get.event().player;
			const user = event.player;
			const target = event.target;
			if (get.attitude(player, target) > 0) {
				return 0;
			}
			let eff = get.effect(user, { name: "guohe" }, user, viewer) + get.effect(target, { name: "guohe" }, user, viewer);
			if (get.tag(event.card, "damage")) {
				eff += get.effect(target, event.card, player, viewer);
			}
			return eff > 0;
		},
		async content(event, trigger, player) {
			if (get.tag(trigger.card, "damage")) {
				trigger.getParent().baseDamage++;
			}
			const target = lib.skill.dcmffengshi.logTarget(trigger, player);
			await player.chooseToDiscard({ position: "he", forced: true });
			await player.discardPlayerCard({ target, position: "he", forced: true });
		},
	},
	mffengshi: {
		audio: 2,
		audioname: ["sp_mifangfushiren"],
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		direct: true,
		preHidden: true,
		filter(event, player) {
			if (event.player === event.target || event.targets.length !== 1) {
				return false;
			}
			if (player !== event.player && !player.hasSkill("mffengshi")) {
				return false;
			}
			return event.player.countCards("h") > event.target.countCards("h") && event.target.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const source = trigger.player;
			const target = player === trigger.target ? trigger.player : trigger.target;
			const action = player === trigger.player ? "弃置自己的和该角色" : "令其弃置其与你的";
			let bool = 0;
			if (get.attitude(trigger.player, player) <= 0) {
				let effect = get.effect(trigger.player, { name: "guohe" }, player, trigger.player) + get.effect(trigger.target, { name: "guohe" }, player, trigger.player);
				if (get.tag(trigger.card, "damage")) {
					effect += get.effect(trigger.target, trigger.card, trigger.player, trigger.player);
				}
				bool = effect > 0;
			}
			const next = trigger.player
				.chooseBool({
					prompt: `是否对${get.translation(trigger.target)}发动【锋势】？`,
					prompt2: `${action}的各一张牌，然后令${get.translation(trigger.card)}的伤害+1`,
					ai: () => get.event().bool,
				})
				.set("bool", bool);
			if (player === next.player) {
				next.setHiddenSkill("mffengshi");
			}
			const result = await next.forResult();
			if (!result.bool) {
				return;
			}

			if (player === source) {
				player.logSkill("mffengshi", target);
			} else {
				player.logSkill("mffengshi");
				source.line(player, "green");
			}
			if (get.tag(trigger.card, "damage")) {
				trigger.getParent().baseDamage++;
			}
			await player.chooseToDiscard({
				position: "he",
				forced: true,
			});
			if (target.countDiscardableCards(player, "he") > 0) {
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
		},
	},
};

export const translate = {
	sp_mifangfushiren: "糜芳傅士仁",
	mffengshi: "锋势",
	mffengshi_info: "当你使用牌指定唯一目标后，或成为其他角色使用牌的唯一目标后，若此牌使用者的手牌数大于此牌目标的手牌数，则此牌的使用者可令你弃置自己和对方的各一张牌，并令此牌的伤害值+1。",
	dcmffengshi: "锋势",
	dcmffengshi_info: "当你使用牌指定唯一目标后，或成为其他角色使用牌的唯一目标后，若此牌使用者的手牌数大于此牌目标的手牌数，则你可弃置自己和对方的各一张牌，并令此牌的伤害值+1。",
	fengshi: "锋势",
	fengshi_info: "当你使用牌指定第一个目标后，你可弃置你与其中一名手牌数小于你的目标角色的各一张牌，并令此牌对其造成的伤害+1；当你成为其他角色使用牌的目标后，若你的手牌数小于其，则你可以弃置你与其的各一张牌，并令此牌对你造成的伤害+1。",
	"#sp_mifangfushiren:die": "愧对将军……",
	"#mffengshi_sp_mifangfushiren1": "锋芒之锐，势不可挡！",
	"#mffengshi_sp_mifangfushiren2": "势须砥砺，就其锋芒。",
};

export const characterTitle = {
	sp_mifangfushiren: "进退维谷",
};

export const rank = "bm";

export const rarity = "rare";
