import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcshuangbi"],
	},
};

export const skill = {
	//孙策
	//双壁=100%技能周瑜+100%原画孙策
	dcshuangbi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			var num = game.countPlayer();
			var result = await player
				.chooseControl()
				.set("choiceList", ["摸" + get.cnNumber(num) + "张牌，本回合手牌上限+" + parseFloat(num), "弃置至多" + get.cnNumber(num) + "张牌，随机对其他角色造成等量火焰伤害", "视为使用至多" + get.cnNumber(num) + "张火【杀】或【火攻】"])
				.set("ai", () => {
					var player = _status.event.player,
						card = { name: "sha", nature: "fire" };
					if (!game.hasPlayer(target => player.canUse(card, target) && get.effect(target, card, player, player) > 0)) {
						return 0;
					}
					return 2;
				})
				.forResult();
			player.flashAvatar("dcshuangbi", ["re_zhouyu", "shen_zhouyu", "dc_sb_zhouyu"][result.index]);
			switch (result.index) {
				case 0:
					player.draw(num);
					player.addTempSkill("dcshuangbi_effect");
					player.addMark("dcshuangbi_effect", num, false);
					break;
				case 1:
					var result2 = await player
						.chooseToDiscard("双壁：弃置至多" + get.cnNumber(num) + "张牌，随机对其他角色造成等量火焰伤害", [1, num], "he")
						.set("ai", card => 1 / (get.value(card) || 0.5))
						.forResult();
					if (result2.bool) {
						var map = {},
							sum = result2.cards.length;
						var targets = game.filterPlayer(target => target != player);
						if (targets.length) {
							while (sum) {
								sum--;
								var target = targets.randomGet();
								player.line(target);
								target.damage(1, "fire");
								game.delayx();
							}
						}
					}
					break;
				case 2:
					while (num && game.hasPlayer(target => player.canUse({ name: "sha", nature: "fire" }, target) || player.canUse({ name: "huogong" }, target))) {
						num--;
						var list = [];
						if (game.hasPlayer(target => player.canUse({ name: "sha", nature: "fire" }, target))) {
							list.push(["基本", "", "sha", "fire"]);
						}
						if (game.hasPlayer(target => player.canUse({ name: "huogong" }, target))) {
							list.push(["锦囊", "", "huogong"]);
						}
						var result2 = await player
							.chooseButton(["双壁：请选择你要使用的牌", [list, "vcard"]])
							.set("ai", button => (button.link[2] == "sha" ? 1 : 0))
							.forResult();
						if (result2?.bool && result2.links?.length) {
							var card = {
								name: result2.links[0][2],
								nature: result2.links[0][3],
							};
							await player.chooseUseTarget(true, card, false);
						} else {
							break;
						}
					}
					break;
			}
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("dcshuangbi_effect");
					},
				},
			},
		},
	},
};

export const translate = {
	dc_sunce: "经典孙策",
	dc_sunce_prefix: "经典",
	dcshuangbi: "双璧",
	dcshuangbi_info: "出牌阶段限一次，你可以选择一项：①摸X张牌，本回合手牌上限+X；②弃置至多X张牌，随机对其他角色造成等量火焰伤害；③视为使用至多X张火【杀】或【火攻】（X为场上存活角色数）。",
};

export const characterTitle = {
	dc_sunce: "双剑合璧",
};

export const rank = "b";

export const rarity = "rare";
