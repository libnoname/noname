import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_gongsunzan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsbjiaodi", "olsbbaojing"],
		names: "公孙|瓒",
	},
};

export const skill = {
	//OL谋公孙
	olsbjiaodi: {
		audio: 3,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return event.card.name === "sha" && event.isFirstTarget && event.targets.length === 1;
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const { target } = trigger,
				num = target.getAttackRange() - player.getAttackRange();
			if (num <= 0) {
				trigger.getParent().baseDamage++;
				await player.gainPlayerCard(target, "h", true);
			}
			if (num >= 0) {
				await player.discardPlayerCard(target, "hej", true);
				const evt = trigger.getParent();
				if (
					game.hasPlayer(target => {
						return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
					})
				) {
					const result = await player
						.chooseTarget(
							(card, player, target) => {
								const { evt } = get.event();
								return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
							},
							get.translation(event.name) + "：为" + get.translation(trigger.card) + "额外指定一个目标",
							true
						)
						.set("evt", evt)
						.set("ai", target => {
							const player = get.player(),
								{ evt } = get.event();
							return get.effect(target, evt.card, evt.player, player);
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						const { targets } = result;
						player.line(targets, "yellow");
						trigger.targets.addArray(targets);
						trigger.getParent().triggeredTargets1.addArray(targets);
						game.log(targets, "成为了", trigger.card, "的额外目标");
					}
				}
			}
		},
		mod: { attackRange: player => player.getHp() },
	},
	olsbbaojing: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => target !== player);
		},
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			let { index } = await player
				.chooseControl(" +1 ", "-1")
				.set("ai", () => {
					const player = get.player(),
						{ target } = get.event().getParent();
					return get.attitude(player, target) > 0 ? 0 : 1;
				})
				.set("prompt", "令" + get.translation(target) + "的攻击范围+1或-1")
				.forResult();
			if (typeof index === "number") {
				index = Math.sign(0.5 - index);
				player.popup((index > 0 ? "+" : "") + index);
				target.addSkill("olsbbaojing_effect");
				if (!target.storage["olsbbaojing_effect"][player.playerid]) {
					target.storage["olsbbaojing_effect"][player.playerid] = 0;
				}
				target.storage["olsbbaojing_effect"][player.playerid] += index;
				target.markSkill("olsbbaojing_effect");
			}
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					if (get.attitude(player, target) < 0) {
						return 1 / (target.getAttackRange() + 1);
					}
					return target.getAttackRange();
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				init: (player, skill) => (player.storage[skill] = player.storage[skill] || {}),
				onremove: true,
				intro: {
					markcount(storage = {}) {
						const num = Object.keys(storage).reduce((sum, i) => sum + storage[i], 0);
						if (!num) {
							return num;
						}
						return (num > 0 ? "+" : "") + num.toString();
					},
					content(storage = {}) {
						const num = Object.keys(storage).reduce((sum, i) => sum + storage[i], 0);
						if (!num) {
							return "攻击范围无变化";
						}
						return "攻击范围" + (num > 0 ? "+" : "") + num;
					},
				},
				mod: {
					attackRange(player, num) {
						const storage = player.storage["olsbbaojing_effect"] || {};
						const numx = Object.keys(storage).reduce((sum, i) => sum + storage[i], 0);
						if (!numx) {
							return;
						}
						const sum = num + numx;
						if (numx > 0 || sum >= 1) {
							return sum;
						}
					},
				},
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return player.storage?.["olsbbaojing_effect"]?.[event.player.playerid];
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					delete player.storage[event.name][target.playerid];
					player[Object.keys(player.storage[event.name]).length ? "markSkill" : "removeSkill"](event.name);
				},
			},
		},
	},
};

export const translate = {
	ol_sb_gongsunzan: "OL谋公孙瓒",
	ol_sb_gongsunzan_prefix: "OL谋",
	olsbjiaodi: "剿狄",
	olsbjiaodi_info: "锁定技。①你的攻击范围视为你的体力值。②当你使用【杀】指定唯一目标时，若其攻击范围：小于等于你，你令此牌造成的伤害+1，获得其一张手牌；大于等于你，你弃置其区域一张牌，选择一名角色作为此牌的额外目标。",
	olsbbaojing: "保京",
	olsbbaojing_info: "出牌阶段限一次，你可以令一名其他角色的攻击范围+1或-1（至多减至1）直到你的下个出牌阶段开始。",
	"#olsbjiaodi1": "犯强汉者，虽远必诛！",
	"#olsbjiaodi2": "非我族类，其心必异！",
	"#olsbjiaodi3": "异族贼寇，安敢犯我汉家疆土！",
	"#olsbbaojing1": "凭你袁本初，还破不了这易京城！",
	"#olsbbaojing2": "人在城在，吾誓与此城共存亡！",
	"#olsbbaojing3": "众志为城，白马为垛，必让尔等有犯无回！",
	"#ol_sb_gongsunzan:die": "将军离魂灭，白马啸西风……",
};

export const characterTitle = {
	ol_sb_gongsunzan: "辽海龙吟",
};

export const rank = "am";

export const rarity = "rare";
