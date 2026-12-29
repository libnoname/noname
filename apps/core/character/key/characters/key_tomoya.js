import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_tomoya: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["tomoya_shangxian", "tomoya_wangjin"],
		names: "冈崎|朋也",
	},
};

export const skill = {
	//冈崎朋也
	tomoya_shangxian: {
		trigger: { player: "phaseUseBegin" },
		mark: true,
		locked: true,
		intro: {
			content(s) {
				return "计算与其他角色的距离时始终从" + (s ? "顺" : "逆") + "时针计算";
			},
		},
		async content(event, trigger, player) {
			await player.draw();
			player.storage.tomoya_shangxian = !player.storage.tomoya_shangxian;
		},
		ai: {
			left_hand: true,
			right_hand: true,
			skillTagFilter(player, tag) {
				return Boolean(player.storage.tomoya_shangxian) === Boolean(tag === "left_hand");
			},
		},
	},
	tomoya_wangjin: {
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player != event.player && !player.hasSkill("tomoya_wangjin_" + player.inRange(event.player));
		},
		logTarget: "player",
		check(event, player) {
			let target = event.player;
			let bool = player.inRange(target);
			if (!bool) {
				if (target.hp > player.hp) {
					return get.effect(target, { name: "sha", isCard: true }, player, player) > 0;
				}
				let temp = target;
				while (true) {
					temp = temp.getNext();
					if (temp == target || temp == _status.roundStart) {
						return true;
					}
					if (temp == player) {
						continue;
					}
					if (temp.hp > player.hp && !player.inRange(temp) && get.effect(temp, { name: "sha", isCard: true }, player, player) > 0) {
						return false;
					}
				}
			}
			if (get.attitude(player, target) < 2) {
				return false;
			}
			if (target.hp < player.hp && !target.hasSkillTag("nogain")) {
				return true;
			}
			let temp = target;
			while (true) {
				temp = temp.getNext();
				if (temp == target || temp == _status.roundStart) {
					return true;
				}
				if (temp == player) {
					continue;
				}
				if (temp.hp < player.hp && player.inRange(temp) && get.attitude(player, target) >= 2 && !temp.hasSkillTag("nogain")) {
					return false;
				}
			}
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const bool = player.inRange(target);
			player.addTempSkill("tomoya_wangjin_" + bool, "roundStart");
			if (bool) {
				await target.draw();
			} else {
				await player.draw(2);
			}
			if (bool) {
				if (target.hp < player.hp) {
					await player.draw();
				} else {
					return;
				}
			} else {
				if (player.countDiscardableCards(target, "h") > 0) {
					await target.discardPlayerCard(player, "h", true);
				} else {
					return;
				}
			}
			if (bool) {
				const result = await player.chooseCard("h", "是否交给" + get.translation(target) + "一张牌？").forResult();
				if (result.bool) {
					player.give(result.cards, target);
				}
				return;
			}
			if (player.hp >= target.hp) {
				return;
			}
			const card = { name: "sha", isCard: true };
			if (player.canUse(card, target, false)) {
				await player.useCard(card, target, false);
			}
		},
		subSkill: {
			true: { charlotte: true },
			false: { charlotte: true },
		},
		ai: { expose: 0.2 },
	},
};

export const translate = {
	key_tomoya: "冈崎朋也",
	tomoya_shangxian: "伤弦",
	tomoya_shangxian_info: "锁定技，你计算与其他角色的距离时始终从逆时针方向计算。出牌阶段开始时，你可摸一张牌，并改变此方向。",
	tomoya_wangjin: "往今",
	tomoya_wangjin_info: "每项每轮各限一次。一名其他角色的回合结束时，若其：在你的攻击范围内，你可令其摸一张牌。若其的体力值小于你，则你摸一张牌，并可交给其一张牌。不在你的攻击范围内，则你摸两张牌，并令其弃置你的一张手牌。若其的体力值大于你，则你视为对其使用一张【杀】（无距离限制）。",
};

export const rank = "b";

export const rarity = "legend";
