import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_zhoucang: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 5,
		skills: ["dragzhongyong"],
	},
};

export const skill = {
	//龙周仓
	dragzhongyong: {
		audio: "mobilezhongyong",
		trigger: {
			global: "useCardToTarget",
		},
		filter(event, player) {
			if (event.target.group !== player.group || event.targets?.includes(player)) {
				return false;
			}
			if (event.player === event.target) {
				return false;
			}
			if (!["trick", "basic"].includes(get.type2(event.card))) {
				return false;
			}
			return lib.filter.targetEnabled(event.card, event.player, player);
		},
		check(event, player) {
			const type = get.type2(event.card);
			if (get.tag(event.card, "damage") && player.hp <= (type === "trick" ? 2 : 1)) {
				return false;
			}
			if (type === "trick" && player.hp <= 1) {
				return false;
			}
			return get.effect(event.target, event.card, event.player, player) <= get.effect(player, event.card, event.player, player) + 1;
		},
		usable(skill, player) {
			return 1 + player.getDamagedHp();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			const type = get.type2(trigger.card);
			const evt = trigger.getParent();
			evt.triggeredTargets2.remove(target);
			evt.targets.remove(target);
			evt.targets.push(player);
			if (type === "basic") {
				await target.draw();
			} else {
				await player.loseHp();
			}
		},
	},
};

export const translate = {
	drag_zhoucang: "龙周仓",
	drag_zhoucang_prefix: "龙",
	dragzhongyong: "忠勇",
	dragzhongyong_info: "每回合限X+1次，与你势力相同的角色成为另一名角色使用牌的目标时，若此牌为：基本牌，你可令其摸一张牌；锦囊牌：你可失去1点体力，然后你代替其成为此牌目标（X为你已损失的体力值）。",
};

export const characterTitle = {
	drag_zhoucang: "忠烈舍身",
};

export const rank = "bm";

export const rarity = "rare";
