import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caoxiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olqianju", "olqingxi"],
	},
};

export const skill = {
	//界曹休
	olqianju: {
		audio: 2,
		mod: {
			globalFrom(from, to, distance) {
				return distance - from.getDamagedHp();
			},
			cardUsable(card, player, num) {
				if (card.name == "sha" && !game.hasPlayer(target => target != player && !player.inRange(target))) {
					return num + 1;
				}
			},
		},
	},
	olqingxi: {
		audio: 2,
		trigger: {
			source: "damageBegin1",
		},
		filter(event, player) {
			return event.card?.name == "sha" && event.getParent(evt => evt.name == "useCard" && evt.card == event.card, true)?.targets?.includes(event.player);
		},
		logTarget: "player",
		check(event, player) {
			return get.damageEffect(event.player, player, player) > 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let result;
			if (player.getEquips(1).length > 0) {
				result = { index: 2 };
			} else if (!target.hasDiscardableCards(target, "he") || !player.getAttackRange()) {
				result = { index: 1 };
			} else {
				result = await target
					.chooseControl({
						choiceList: [`弃置${get.cnNumber(player.getAttackRange())}张牌`, `此次伤害+1`],
						choice: (() => {
							if (target.hp == 1) {
								return 0;
							}
							if (player.getAttackRange() > 2) {
								return 1;
							}
							return 0;
						})(),
						prompt: `${get.translation(player)}对你发动了【倾袭】，请选择一项`,
					})
					.forResult();
			}
			if (typeof result.index !== "number") {
				return;
			}
			if (result.index % 2 == 0) {
				await target
					.chooseToDiscard({
						forced: true,
						position: "he",
						selectCard: player.getAttackRange(),
					})
					.forResult();
			}
			if (result.index > 0) {
				trigger.num++;
			}
			if (result.index == 2) {
				await player.modedDiscard({ cards: player.getEquips(1) });
			}
		},
	},
};

export const translate = {
	ol_caoxiu: "OL界曹休",
	ol_caoxiu_prefix: "OL界",
	olqianju: "千驹",
	olqianju_info: "锁定技，你每损失1点体力，你计算与其他角色的距离便-1。若全场角色均在你的攻击范围内，你出牌阶段使用【杀】的次数+1。",
	olqingxi: "倾袭",
	olqingxi_info: "当你使用【杀】对目标角色造成伤害时，你可令其选择一项：1.弃置你攻击范围张牌；2.此【杀】对其伤害+1。若你的装备区有武器牌，则改为其依次执行这两项，然后弃置此牌。",
	"#olqingxi1": "策马倾出，奔袭破敌。",
	"#olqingxi2": "尽遣骁锐，倾袭敌军。",
	"#ol_caoxiu:die": "贾梁道，汝何迟也！",
};

export const characterTitle = {
	ol_caoxiu: "千里骐骥",
};

export const rank = "bm";

export const rarity = "rare";
