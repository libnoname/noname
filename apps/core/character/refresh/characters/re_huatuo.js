import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_huatuo: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jijiu", "new_reqingnang"],
	},
};

export const skill = {
	new_reqingnang: {
		subSkill: {
			off: {
				sub: true,
			},
		},
		audio: 2,
		enable: "phaseUse",
		filterCard: true,
		check(card) {
			var player = _status.event.player;
			if (
				game.countPlayer(function (current) {
					return get.recoverEffect(current, player, player) > 0 && get.attitude(player, current) > 2;
				}) > 1 &&
				get.color(card) == "black" &&
				player.countCards("h", { color: "red" }) > 0
			) {
				return 3 - get.value(card);
			}
			return 9 - get.value(card);
		},
		filterTarget(card, player, target) {
			if (target.hp >= target.maxHp || target.hasSkill("new_reqingnang_off")) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			target.addTempSkill("new_reqingnang_off");
			if (get.color(cards[0]) == "black") {
				player.tempBanSkill("new_reqingnang");
			}
			await target.recover();
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (target.hp == 1) {
						return 5;
					}
					if (player == target && player.countCards("h") > player.hp) {
						return 5;
					}
					return 2;
				},
			},
			threaten: 2,
		},
	},
};

export const translate = {
	re_huatuo: "界华佗",
	re_huatuo_prefix: "界",
	new_reqingnang: "青囊",
	new_reqingnang_info: `出牌阶段，你可以弃置一张手牌，令一名本回合内未成为过此技能的目标的角色回复1点体力。若你弃置的是黑色牌，则你本回合内不能再发动此技能。`,
	"#new_reqingnang1": "舒活筋络，方解病痛之苦。",
	"#new_reqingnang2": "悬丝诊脉，顽疾可医。",
	"#re_huatuo:die": "生老病死，命不可违……",
	"#jijiu_re_huatuo1": "妙手仁心，药到病除。",
	"#jijiu_re_huatuo2": "救死扶伤，悬壶济世。",
};

export const characterTitle = {
	re_huatuo: "药到病除",
};

export const rank = "b";

export const rarity = "rare";
