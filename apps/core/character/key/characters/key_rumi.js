import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_rumi: {
		sex: "female",
		group: "key",
		hp: 3,
		maxHp: 4,
		skills: ["rumi_shuwu"],
		names: "七濑|留美",
	},
};

export const skill = {
	//七濑留美
	rumi_shuwu: {
		mod: {
			cardUsable(card) {
				if (card.name == "sha") {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card.name == "sha") {
					return true;
				}
			},
		},
		trigger: { player: "useCard2" },
		filter(event, player) {
			let card = event.card;
			let info = get.info(card);
			if (info.type != "trick" || info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(current => {
						return !event.targets.includes(current) && lib.filter.targetEnabled2(card, player, current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		autodelay: true,
		async cost(event, trigger, player) {
			let prompt2 = "为" + get.translation(trigger.card) + "增加一个目标";
			const result = await player
				.chooseTarget(get.prompt(event.skill), function (card, player, target) {
					player = _status.event.player;
					return !_status.event.targets.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
				})
				.set("prompt2", prompt2)
				.set("ai", target => {
					let trigger = _status.event.getTrigger();
					let player = _status.event.player;
					return get.effect(target, trigger.card, player, player);
				})
				.set("card", trigger.card)
				.set("targets", trigger.targets)
				.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			trigger.targets.addArray(event.targets);
			game.log(event.targets, "也成为了", trigger.card, "的目标");
		},
		group: "rumi_shuwu2",
	},
	rumi_shuwu2: {
		trigger: { player: "phaseUseEnd" },
		forced: true,
		filter(event, player) {
			if (player.hp <= 3) {
				return true;
			}
			if (
				player.getHistory("useCard", function (evt) {
					return evt.card.name == "sha" && evt.addCount !== false && evt.getParent("phaseUse") == event;
				}).length <= 1
			) {
				return true;
			}
			if (
				player.getHistory("sourceDamage", function (evt) {
					return get.type(evt.card, null, false) == "trick" && evt.getParent("phaseUse") == event;
				}).length == 0
			) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			let num = 0;
			if (player.hp <= 3) {
				num++;
			}
			if (
				player.getHistory("useCard", function (evt) {
					return evt.card.name == "sha" && evt.addCount !== false && evt.getParent("phaseUse") == trigger;
				}).length <= 1
			) {
				num++;
			}
			if (
				player.getHistory("sourceDamage", function (evt) {
					return get.type(evt.card, null, false) == "trick" && evt.getParent("phaseUse") == trigger;
				}).length == 0
			) {
				num++;
			}
			await player.draw(num);
			player.addTempSkill("rumi_shuwu3");
			player.addMark("rumi_shuwu3", num, false);
		},
	},
	rumi_shuwu3: {
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("rumi_shuwu3");
			},
		},
		onremove: true,
	},
};

export const translate = {
	key_rumi: "七濑留美",
	rumi_shuwu: "淑武",
	rumi_shuwu2: "淑武",
	rumi_shuwu_info: "锁定技，你使用【杀】无距离和次数限制，你使用普通锦囊牌选择目标后，可增加一个目标。出牌阶段结束时，你令X=0，且每满足一项便令X+1：①你于本阶段内使用【杀】的次数不大于1。②你于本阶段内未使用锦囊牌造成过伤害。③你的体力值不大于3。你摸X张牌，且本回合手牌上限+X。",
};

export const rank = "bp";

export const rarity = "epic";
