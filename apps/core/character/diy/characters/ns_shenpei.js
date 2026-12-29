import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_shenpei: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nshunji", "shibei"],
	},
};

export const skill = {
	nshunji: {
		enable: "phaseUse",
		viewAs: { name: "wanjian" },
		usable: 1,
		delay: 0,
		selectCard: 0,
		group: ["nshunji_damage", "nshunji_draw"],
		subSkill: {
			draw: {
				trigger: { player: "useCard" },
				silent: true,
				popup: false,
				filter(event) {
					return event.skill == "nshunji";
				},
				async content(event, trigger, player) {
					player.draw();
				},
			},
			damage: {
				trigger: { source: "damageBegin1" },
				filter(event) {
					return event.getParent(2).skill == "nshunji" && event.player?.isIn();
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					let result;
					const target = event.targets[0];
					if (player.hasCards("he")) {
						result = await target
							.discardPlayerCard(player, "混击", "he")
							.set("boolline", true)
							.set("prompt2", "弃置" + get.translation(player) + "的一张牌，或取消并摸一张牌")
							.forResult();
					} else {
						await target.draw();
						return;
					}
					if (!result?.bool) {
						await target.draw();
					}
				},
			},
		},
	},
};

export const translate = {
	ns_shenpei: "审配",
	nshunji: "混击",
	nshunji_info: "出牌阶段限一次，你可以摸一张牌，视为使用一张【万箭齐发】。此【万箭齐发】造成伤害时，受伤角色选择一项：①弃置你一张牌；②摸一张牌。",
};

export const characterTitle = {
	ns_shenpei: "#g戒除联盟",
};

export const rank = "bp";

export const rarity = "rare";
