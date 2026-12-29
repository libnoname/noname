import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_miheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdkuangcai", "stdshejian"],
	},
};

export const skill = {
	//祢衡
	stdkuangcai: {
		audio: "rekuangcai",
		mod: {
			cardUsable(card, player) {
				if (player.isPhaseUsing() && get.event().stdkuangcai < 2) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (player.isPhaseUsing() && get.event().stdkuangcai < 2) {
					return true;
				}
			},
		},
		forced: true,
		onChooseToUse(event) {
			const player = event.player;
			if (!game.online && !event.stdkuangcai && event.type == "phase") {
				event.set("stdkuangcai", player.getHistory("useCard", evt => evt.getParent("phaseUse") == event.getParent("phaseUse")).length);
			}
		},
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			return player.getHistory("useCard", evt => evt.getParent("phaseUse") == event.getParent("phaseUse")).indexOf(event) < 2;
		},
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat().card,
					name = trigger.card.name;
				if (typeof stat[name] == "number") {
					stat[name]--;
				}
			}
			player
				.when("useCardAfter")
				.filter(evt => evt == trigger)
				.step(async (event, trigger, player) => {
					if (player.hasHistory("sourceDamage", evt => evt.card === trigger.card)) {
						await player.draw();
					} else {
						await player.chooseToDiscard("he", true);
					}
				});
		},
	},
	stdshejian: {
		audio: "reshejian",
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player != player && event.targets.length == 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill, trigger.player), "h", 2, "chooseonly")
				.set("ai", card => {
					const eff = get.damageEffect(get.event().source, get.player(), get.player());
					if (eff > 0) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("source", trigger.player)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			const target = trigger.player;
			player
				.when({ global: "phaseJieshuBegin" })
				.filter(evt => evt.getParent("phase") === trigger.getParent("phase"))
				.step(async (event, trigger, player) => {
					if (target.isIn()) {
						player.line(target);
						await target.damage();
					}
				});
		},
	},
};

export const translate = {
	std_miheng: "标祢衡",
	std_miheng_prefix: "标",
	stdkuangcai: "狂才",
	stdkuangcai_info: "锁定技，出牌阶段你使用前两张牌无距离和次数限制，结算后若造成伤害你摸一张牌，否则弃置一张牌。",
	stdshejian: "舌剑",
	stdshejian_info: "当你成为其他角色使用牌的唯一目标后，你可以选择弃置两张手牌，然后其于本回合的结束阶段受到你造成的1点伤害。",
};

export const rank = "bm";

export const rarity = "rare";
