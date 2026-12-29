import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_luotong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["renzheng", "jinjian"],
	},
};

export const skill = {
	//骆统
	renzheng: {
		audio: 2,
		trigger: { global: ["damageCancelled", "damageZero", "damageAfter"] },
		forced: true,
		filter(event, player, name) {
			if (name === "damageCancelled") {
				return true;
			}
			for (const i of event.change_history) {
				if (i < 0) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			player.draw(2);
		},
	},
	jinjian: {
		audio: 2,
		trigger: { source: "damageBegin1" },
		logTarget: "player",
		filter(event, player) {
			return !event.jinjian_source2 && !player.hasSkill("jinjian_source2");
		},
		prompt2: "令即将对其造成的伤害+1",
		check(event, player) {
			return (
				get.attitude(player, event.player) < 0 &&
				!event.player.hasSkillTag("filterDamage", null, {
					player: player,
					card: event.card,
				})
			);
		},
		async content(event, trigger, player) {
			trigger.jinjian_source = true;
			trigger.num++;
			player.addTempSkill("jinjian_source2");
		},
		group: "jinjian_player",
		subSkill: {
			player: {
				audio: "jinjian",
				trigger: { player: "damageBegin4" },
				filter(event, player) {
					return !event.jinjian_player2 && !player.hasSkill("jinjian_player2");
				},
				prompt2: "令即将受到的伤害-1",
				async content(event, trigger, player) {
					trigger.jinjian_player = true;
					trigger.num--;
					player.addTempSkill("jinjian_player2");
				},
			},
			source2: {
				trigger: { source: "damageBegin1" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !event.jinjian_source;
				},
				async content(event, trigger, player) {
					trigger.num--;
					trigger.jinjian_source2 = true;
					player.removeSkill("jinjian_source2");
				},
				marktext: " -1 ",
				intro: {
					content: "下次造成的伤害-1",
				},
			},
			player2: {
				trigger: { player: "damageBegin3" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return !event.jinjian_player;
				},
				async content(event, trigger, player) {
					trigger.num++;
					trigger.jinjian_player2 = true;
					player.removeSkill("jinjian_player2");
				},
				marktext: " +1 ",
				intro: {
					content: "下次受到的伤害+1",
				},
			},
		},
		ai: {
			maixie_defend: true,
			threaten: 0.9,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					//if(target.hujia) return;
					if (player._jinjian_tmp) {
						return;
					}
					if (_status.event.getParent("useCard", true) || _status.event.getParent("_wuxie", true)) {
						return;
					}
					if (get.tag(card, "damage")) {
						if (target.hasSkill("jinjian_player2")) {
							return [1, -2];
						} else {
							if (get.attitude(player, target) > 0) {
								return [0, 0.2];
							}
							if (get.attitude(player, target) < 0 && !player.hasSkillTag("damageBonus")) {
								let sha = player.getCardUsable({ name: "sha" });
								player._jinjian_tmp = true;
								let num = player.countCards("h", card => {
									if (card.name === "sha") {
										if (sha === 0) {
											return false;
										} else {
											sha--;
										}
									}
									return get.tag(card, "damage") && player.canUse(card, target) && get.effect(target, card, player, player) > 0;
								});
								delete player._jinjian_tmp;
								if (player.hasSkillTag("damage")) {
									num++;
								}
								if (num < 2) {
									return [0, 0.8];
								}
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	dc_luotong: "骆统",
	renzheng: "仁政",
	renzheng_info: "锁定技，当有伤害被防止时，或伤害值发生过减少的伤害事件结算结束后，你摸两张牌。",
	jinjian: "进谏",
	jinjian_info: "①当你造成伤害时，你可令此伤害+1，然后你本回合内下一次造成的伤害-1且不触发〖进谏①〗。②当你受到伤害时，你可令此伤害-1。然后你于本回合内下一次受到的伤害+1且不触发〖进谏②〗。",
	"#renzheng1": "仁政如水，可润万物。",
	"#renzheng2": "为官一任，当造福一方。",
	"#jinjian1": "臣代天子牧民，闻苛自当谏之。",
	"#jinjian2": "为将者死战，为臣者死谏！",
	"#dc_luotong:die": "而立之年，奈何早逝……",
};

export const characterTitle = {
	dc_luotong: "蹇谔匪躬",
};

export const rank = "b";

export const rarity = "rare";
