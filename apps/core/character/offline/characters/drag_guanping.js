import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_guanping: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["draglongyin", "dragjiezhong"],
	},
};

export const skill = {
	//龙关平
	draglongyin: {
		audio: "relongyin",
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			if (event.card.name !== "sha" || !event.player.isPhaseUsing()) {
				return false;
			}
			if (get.color(event.card) !== "red") {
				return false;
			}
			return true;
		},
		usable: 1,
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const result = (await player.draw().forResult()).cards;
			if (!result) {
				return;
			}
			await player.showCards(result, `${get.translation(player)}发动了【龙吟】`);
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = trigger.player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
			if (get.color(result[0]) === get.color(trigger.card)) {
				trigger.effectCount++;
			}
		},
	},
	dragjiezhong: {
		audio: "jiezhong",
		trigger: {
			global: "phaseZhunbeiBegin",
		},
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		check(event, player) {
			if (event.player === player) {
				return !game.hasPlayer(current => get.attitude(player, current) >= 0 && current !== player);
			}
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await trigger.player.draw(player.hp);
			if (trigger.player !== player) {
				player.when({ global: "roundStart" }).step(async () => {
					player.restoreSkill("dragjiezhong");
				});
			}
		},
	},
};

export const translate = {
	drag_guanping: "龙关平",
	drag_guanping_prefix: "龙",
	draglongyin: "龙吟",
	draglongyin_info: "每回合限一次，一名角色于其出牌阶段内使用红色【杀】时，你可以摸一张牌并展示之，令此【杀】不计入使用次数；若你展示的牌与其使用的【杀】颜色相同，你令此【杀】额外结算一次。",
	dragjiezhong: "竭忠",
	dragjiezhong_info: "限定技，一名角色的准备阶段，你可以令其摸你体力值张牌；若该角色不为你，下一轮开始时此技能视为未发动过。",
};

export const characterTitle = {
	drag_guanping: "青龙出水",
};

export const rank = "bm";

export const rarity = "rare";
