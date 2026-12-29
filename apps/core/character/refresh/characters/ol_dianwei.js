import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dianwei: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olqiangxi", "olninge"],
	},
};

export const skill = {
	//典韦
	olqiangxi: {
		audio: "qiangxi",
		audioname: ["ol_dianwei", "boss_lvbu3"],
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			if (player.hp < 1 && !player.hasCard(card => lib.skill.olqiangxi.filterCard(card), "he")) {
				return false;
			}
			return game.hasPlayer(current => lib.skill.olqiangxi.filterTarget(null, player, current));
		},
		filterCard(card) {
			return get.subtype(card) == "equip1";
		},
		position: "he",
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			var stat = player.getStat()._olqiangxi;
			return !stat || !stat.includes(target);
		},
		selectCard() {
			if (_status.event.player.hp < 1) {
				return 1;
			}
			return [0, 1];
		},
		async content(event, trigger, player) {
			const { cards, target } = event;

			var stat = player.getStat();
			if (!stat._olqiangxi) {
				stat._olqiangxi = [];
			}
			stat._olqiangxi.push(target);
			if (!cards.length) {
				await player.damage("nosource", "nocard");
			}
			await target.damage("nocard");
		},
		ai: {
			damage: true,
			order: 8,
			result: {
				player(player, target) {
					if (ui.selected.cards.length) {
						return 0;
					}
					if (player.hp >= target.hp) {
						return -0.9;
					}
					if (player.hp <= 2) {
						return -10;
					}
					return get.damageEffect(player, player, player);
				},
				target(player, target) {
					if (!ui.selected.cards.length) {
						if (player.hp < 2) {
							return 0;
						}
						if (player.hp == 2 && target.hp >= 2) {
							return 0;
						}
						if (target.hp > player.hp) {
							return 0;
						}
					}
					return get.damageEffect(target, player, target);
				},
			},
			threaten: 1.5,
		},
	},
	olninge: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (player != event.player && player != event.source) {
				return false;
			}
			return event.player.getHistory("damage").indexOf(event) == 1;
		},
		logTarget: "player",
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			await player.discardPlayerCard(trigger.player, true, "ej");
		},
	},
};

export const translate = {
	ol_dianwei: "界典韦",
	ol_dianwei_prefix: "界",
	olqiangxi: "强袭",
	olqiangxi_info: `出牌阶段限两次。你可以弃置一张武器牌或受到1点无来源伤害，然后对一名本回合内未成为过此技能目标的其他角色造成1点伤害。`,
	olninge: "狞恶",
	olninge_info: "锁定技，当一名角色A于一回合内第二次受到伤害后，若A或伤害来源为你，则你摸一张牌，然后弃置其装备区或判定区内的一张牌。",
	"#olninge1": "古之恶来，今之典韦！",
	"#olninge2": "宁为刀俎，不为鱼肉。",
	"#ol_dianwei:die": "为将者，怎可徒手而亡？",
	"#qiangxi_ol_dianwei1": "典韦来也，谁敢一战。",
	"#qiangxi_ol_dianwei2": "双戟青罡，百死无生！",
};

export const characterTitle = {
	ol_dianwei: "临危横贯",
};

export const rank = "b";

export const rarity = "rare";
