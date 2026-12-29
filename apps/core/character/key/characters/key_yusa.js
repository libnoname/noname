import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yusa: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["yusa_yanyi", "yusa_misa", "dualside"],
		dualSideCharacter: "key_misa",
		names: "黑羽|柚咲",
	},
};

export const skill = {
	//西森柚咲&黑羽美砂
	yusa_yanyi: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return get.distance(player, target) <= player.hp;
		},
		selectTarget() {
			return [1, Math.max(_status.event.player.getAttackRange())];
		},
		line: "thunder",
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			if (target.isHealthy()) {
				player.draw();
				return;
			} else {
				let name = get.translation(player);
				result = await target
					.chooseControl()
					.set("choiceList", ["令" + name + "摸一张牌", "回复1点体力，然后交给" + name + "一张牌"])
					.set("ai", () => {
						return 1;
					})
					.forResult();
			}
			if (result && result.index == 0) {
				player.draw();
				return;
			} else if (result) {
				target.recover();
			}
			if (target != player && target.countCards("he") > 0) {
				const cardResult = await target.chooseCard("交给" + get.translation(player) + "一张牌", "he", true).forResult();
				result = cardResult;
			} else {
				return;
			}
			if (result && result.cards) {
				target.give(result.cards, player, "giveAuto");
			}
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					return target.isHealthy() ? 1 : 0;
				},
				target(player, target) {
					if (target.isHealthy()) {
						return 0;
					}
					return get.recoverEffect(target, player, target);
				},
			},
		},
	},
	yusa_misa: {
		charlotte: true,
		trigger: { player: "useSkillAfter" },
		filter(event, player) {
			return event.skill == "yusa_yanyi" && !player.storage.dualside_over && Array.isArray(player.storage.dualside);
		},
		async content(event, trigger, player) {
			await player.turnOver();
		},
		ai: {
			combo: "yusa_yanyi",
		},
	},
};

export const translate = {
	key_yusa: "西森柚咲",
	//如果对自己发动【问咒】，则自己可以响应这些牌。但其他角色发动【问咒】时，该角色自己并不能响应
	yusa_yanyi: "演艺",
	yusa_yanyi_info: "出牌阶段限一次，你可以指定至多X名与你距离不大于你的体力值的角色。这些角色选择一项：①令你摸一张牌。②回复1点体力，然后交给你一张牌。（X为你的攻击范围且至少为1）",
	yusa_misa: "通灵",
	yusa_misa_info: `当你发动的${get.poptip("yusa_yanyi")}结算完成之后，你可以将武将牌翻面。`,
};

export const rank = "am";

export const rarity = "epic";
