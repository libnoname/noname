import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	meituizhishen: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["dcshentui", "dcxurui"],
		names: "null|null",
	},
};

export const skill = {
	//美腿之神
	dcshentui: {
		mod: {
			attackRange(player, num) {
				return num + player.countMark("dcshentui");
			},
			targetInRange(card, player) {
				if (get.name(card, false) == "sha" && get.number(card, false) > player.getAttackRange()) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (get.name(card, false) == "sha" && get.number(card, false) < player.getAttackRange()) {
					return Infinity;
				}
			},
		},
		intro: {
			markcount: "mark",
			content: "攻击范围+#",
		},
		markimage: "image/card/attackRange.png",
		usable: 1,
		enable: "phaseUse",
		async content(event, trigger, player) {
			player.addMark(event.name, 1, false);
			const card = get.autoViewAs({ name: "sha", isCard: true });
			if (player.hasUseTarget(card, void 0, false)) {
				await player.chooseUseTarget(card, true, false);
			}
		},
		ai: {
			order: 4,
			result: {
				player(player, target) {
					return player.hasValueTarget({ name: "sha", isCard: true }, void 0, false) ? 1 : 0;
				},
			},
		},
		group: ["dcshentui_effect"],
		subSkill: {
			effect: {
				trigger: {
					player: "useCard1",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					const num = get.number(event.card);
					return event.card.name == "sha" && typeof num == "number" && num != player.getAttackRange();
				},
				async content(event, trigger, player) {
					const num = player.getAttackRange();
					const number = get.number(trigger.card);
					if (number < num) {
						trigger.directHit.addArray(game.players);
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = player.getStat().card,
								name = trigger.card.name;
							if (typeof stat[name] == "number") {
								stat[name]--;
							}
							game.log(trigger.card, "不计入次数");
						}
					} else if (number > num) {
						trigger.baseDamage += 1;
					}
				},
			},
		},
	},
	dcxurui: {
		trigger: {
			player: "phaseEnd",
		},
		forced: true,
		filter(event, player) {
			return !player.hasHistory("sourceDamage");
		},
		async content(event, trigger, player) {
			await player.draw(Math.min(5, player.getAttackRange()));
		},
	},
};

export const translate = {
	meituizhishen: "美腿之神",
	dcshentui: "伸腿",
	dcshentui_info: "出牌阶段限一次，你可令你的攻击范围+1并视为使用一张【杀】，你使用点数小于攻击范围的【杀】不限次数且不可响应，使用点数大于攻击范围的【杀】不限距离且伤害+1。",
	dcxurui: "蓄锐",
	dcxurui_info: "锁定技，你的回合结束时，若你本回合未造成伤害，你摸攻击范围张牌（至多为5）。",
};

export const characterTitle = {
	meituizhishen: "气球",
};

export const rank = "bm";

export const rarity = "rare";
