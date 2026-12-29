import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twyanqin", "twbaobian"],
		names: "夏侯|霸",
	},
};

export const skill = {
	twyanqin: {
		trigger: { player: "phaseBegin" },
		async cost(event, trigger, player) {
			const list = [];
			if (player.group !== "wei") {
				list.push("wei2");
			}
			if (player.group !== "shu") {
				list.push("shu2");
			}
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					ai: () => list.randomGet(),
					prompt: get.prompt2(event.skill),
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data.slice(0, 3);
			player.changeGroup(group);
		},
		ai: {
			combo: "twbaobian",
		},
	},
	twbaobian: {
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			var card = event.card;
			if (!card || (card.name != "sha" && card.name != "juedou")) {
				return false;
			}
			return event.player.group == player.group || event.player.countCards("h") > event.player.hp;
		},
		check(event, player) {
			var att = get.attitude(player, event.player);
			if (event.player.group == player.group) {
				return att > 0;
			}
			return att < 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (target.group === player.group) {
				trigger.cancel();
				const num = target.maxHp - target.countCards("h");
				if (num) {
					target.draw(num);
				}
			} else {
				player.discardPlayerCard({
					target,
					position: "h",
					forced: true,
					selectButton: target.countCards("h") - target.hp,
					allowChooseAll: true,
				});
			}
		},
	},
};

export const translate = {
	tw_xiahouba: "TW夏侯霸",
	tw_xiahouba_prefix: "TW",
	twyanqin: "姻亲",
	twyanqin_info: "准备阶段，你可以将势力变更为魏或蜀。",
	twbaobian: "豹变",
	twbaobian_info: "当你使用【杀】或【决斗】造成伤害时，若目标角色的势力与你相同，则你可以防止此伤害，然后其将手牌数补充至与体力值相同。若不同且其手牌数大于体力值，则你可以将其手牌弃置至与其体力值相同。",
};

export const characterTitle = {
	tw_xiahouba: "弃魏投蜀",
};

export const characterFilter = {
	tw_xiahouba(mode) {
		return mode != "guozhan";
	},
};

export const rank = "bp";

export const rarity = "epic";
