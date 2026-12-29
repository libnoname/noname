import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_rin: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["rin_baoqiu"],
		names: "枣|铃",
	},
};

export const skill = {
	//枣铃
	rin_baoqiu: {
		mod: {
			attackRange(rin, ball) {
				return ball + 2;
			},
		},
		trigger: { player: "useCardToPlayered" },
		forced: true,
		logTarget: "target",
		filter(event, player) {
			return event.card.name == "sha";
		},
		line: { color: [194, 117, 92] },
		async content(event, trigger, player) {
			const result = await player
				.judge(function () {
					return 0;
				})
				.forResult();
			const target = trigger.target;
			const map = trigger.customArgs;
			const id = target.playerid;
			if (!map[id]) {
				map[id] = {};
			}
			if (result.color == "red") {
				if (!map[id].extraDamage) {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
			}
			if (result.color == "black") {
				trigger.directHit.add(target);
			}
			if (result.suit == "spade" || result.suit == "heart") {
				const evt = trigger.getParent();
				if (evt.addCount !== false) {
					evt.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				}
				await player.draw();
			}
			if (result.suit == "diamond" || result.suit == "club") {
				target.addTempSkill("fengyin");
				if (target.countDiscardableCards(player, "he") > 0) {
					await player.discardPlayerCard(target, "he", true);
				}
			}
		},
	},
};

export const translate = {
	//该武将国战模式下不可用
	key_rin: "枣铃",
	rin_baoqiu: "暴球",
	rin_baoqiu_info: "锁定技，你的攻击范围+2。当你使用【杀】指定目标后，你进行判定。若结果：为红色，此【杀】对其的伤害值基数+1；为黑色，其无法闪避此【杀】；为♠/♥，此【杀】不计入使用次数限制且你摸一张牌；为♦/♣，目标角色的所有非锁定技失效直到回合结束，且你弃置其一张牌。",
};

export const rank = "am";

export const rarity = "epic";
