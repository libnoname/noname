import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdzenhui", "stdchuyi"],
	},
};

export const skill = {
	//孙鲁班
	stdzenhui: {
		audio: "rechanhui",
		trigger: { player: "useCard2" },
		filter(event, player) {
			if (!event.targets?.length) {
				return false;
			}
			const card = event.card;
			if (card.name != "sha" && get.type2(card) != "trick") {
				return false;
			}
			return game.hasPlayer(current => {
				return current != player && !event.targets.includes(current);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (player == target) {
						return false;
					}
					const evt = _status.event.getTrigger();
					return !evt.targets.includes(target);
				})
				.set("ai", target => {
					const trigger = _status.event.getTrigger(),
						player = _status.event.player;
					let eff = 0;
					for (let current of trigger.targets) {
						eff += get.effect(current, trigger.card, target, player);
					}
					return eff > get.event().original;
				})
				.set(
					"original",
					(function () {
						let eff = 0;
						for (let cur of trigger.targets) {
							eff += get.effect(cur, trigger.card, player, player);
						}
						return eff;
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			trigger.player = target;
			game.log(target, "成为了", trigger.card, "的使用者");
		},
	},
	stdchuyi: {
		audio: "xinzenhui",
		trigger: {
			global: "damageBegin1",
		},
		round: 1,
		filter(event, player) {
			if (!event.source || !event.source.isIn() || event.source == player) {
				return false;
			}
			return player.inRange(event.player);
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0 && get.damageEffect(event.player, event.source, player, event.nature) > 0;
		},
		prompt2(event, player) {
			return `令${get.translation(event.source)}对${get.translation(event.player)}造成的伤害+1(当前伤害值：${event.num})`;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
};

export const translate = {
	std_sunluban: "标孙鲁班",
	std_sunluban_prefix: "标",
	stdzenhui: "谮毁",
	stdzenhui_info: "当你使用【杀】或锦囊牌时，你可以令一名非目标角色成为此牌使用者。",
	stdchuyi: "除异",
	stdchuyi_info: "每轮限一次，当一名其他角色对你攻击范围内的一名角色造成伤害时，你可令此伤害+1。",
};

export const characterTitle = {
	std_sunluban: "倚虎弄权",
};

export const rank = "a";

export const rarity = "epic";
