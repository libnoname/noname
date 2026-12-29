import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangyì: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["oldianjun", "olkangrui"],
	},
};

export const skill = {
	//张翼
	oldianjun: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		forced: true,
		async content(event, trigger, player) {
			await player.damage("nosource");
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
		ai: {
			combo: "olkangrui",
			halfneg: true,
		},
	},
	olkangrui: {
		audio: 2,
		init: () => {
			game.addGlobalSkill("olkangrui_ai");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("olkangrui", null, null, false), true)) {
				game.removeGlobalSkill("olkangrui_ai");
			}
		},
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player == _status.currentPhase && event.player.getHistory("damage").indexOf(event) == 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("cancel2")
				.set("choiceList", ["令" + get.translation(trigger.player) + "回复1点体力，且造成伤害时本回合手牌上限为0", "令" + get.translation(trigger.player) + "于本回合下次造成的伤害+1，且造成伤害时本回合手牌上限为0"])
				.set("prompt", get.prompt("olkangrui", trigger.player))
				.set("ai", () => {
					return _status.event.choice;
				})
				.set(
					"choice",
					(function () {
						if (get.attitude(player, trigger.player) <= 0) {
							return "cancel2";
						}
						if (!trigger.player.isDamaged()) {
							return "选项二";
						}
						var list = [];
						if (trigger.player.hp + trigger.player.countCards("hs", "tao") <= 2) {
							list.push("选项一");
						}
						if (
							trigger.player.hasCard(card => {
								if (!get.tag(card, "damage")) {
									return false;
								}
								if (
									game.hasPlayer(current => {
										return (
											get.effect(current, card, trigger.player, player) > 0 &&
											trigger.player.canUse(card, current) &&
											!current.hasSkillTag("filterDamage", null, {
												player: trigger.player,
												card: card,
											})
										);
									}, "hs")
								) {
									return true;
								}
							})
						) {
							list.push("选项二");
						}
						if (list.length) {
							return list.randomGet();
						}
						return "选项一";
					})()
				)
				.forResult();
			if (result.control != "cancel2") {
				player.logSkill("olkangrui", trigger.player);
				await player.draw();
				if (result.index == 0) {
					await trigger.player.recover();
					trigger.player.addTempSkill("olkangrui_nil");
				} else {
					trigger.player.addTempSkill("olkangrui_add");
					trigger.player.addMark("olkangrui_add", 1, false);
				}
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.5,
		},
		subSkill: {
			add: {
				trigger: { source: "damageBegin1" },
				charlotte: true,
				forced: true,
				onremove: ["olkangrui_add", "olkangrui_nil"],
				filter(event, player) {
					return player.hasMark("olkangrui_add");
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark("olkangrui_add");
					player.removeMark("olkangrui_add", player.countMark("olkangrui_add"), false);
					player.storage.olkangrui_nil = true;
					game.log(player, "本回合手牌上限基数为", "#g0");
				},
				mod: {
					maxHandcardBase(player, num) {
						if (player.storage.olkangrui_nil) {
							return 0;
						}
					},
				},
			},
			nil: {
				trigger: { source: "damageBegin1" },
				charlotte: true,
				forced: true,
				onremove: true,
				filter(event, player) {
					return !player.storage.olkangrui_nil;
				},
				async content(event, trigger, player) {
					player.storage.olkangrui_nil = true;
					game.log(player, "本回合手牌上限基数为", "#g0");
				},
				mod: {
					maxHandcardBase(player, num) {
						if (player.storage.olkangrui_nil) {
							return 0;
						}
					},
				},
			},
			ai: {
				trigger: { player: "dieAfter" },
				filter: () => {
					return !game.hasPlayer(i => i.hasSkill("olkangrui", null, null, false), true);
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("olkangrui_ai");
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (target != player || !get.tag(card, "damage")) {
								return;
							}
							var list = game.filterPlayer(current => current.hasSkill("olkangrui") && get.attitude(current, player) > 0);
							var history = player.getHistory("damage");
							if (!list.length || history.length != 0) {
								return;
							}
							return [1, 2];
						},
					},
				},
			},
		},
	},
};

export const translate = {
	ol_zhangyì: "OL张翼",
	ol_zhangyì_prefix: "OL",
	oldianjun: "殿军",
	oldianjun_info: "锁定技，回合结束时，你受到1点无来源伤害，然后执行一个额外的出牌阶段。",
	olkangrui: "亢锐",
	olkangrui_info: "当一名角色于其回合内首次受到伤害后，你可以摸一张牌并选择一项：1.令其回复1点体力；2.令其于本回合下次造成的伤害+1。然后当其于本回合造成伤害时，其本回合手牌上限基数为0。",
	"#oldianjun1": "大将军勿忧，翼可领后军。",
	"#oldianjun2": "诸将速行，某自领军殿后。",
	"#olkangrui1": "尔等魍魉，愿试吾剑之利乎？",
	"#olkangrui2": "诸君鼓力，克复中原指日可待！",
	"#ol_zhangyì:die": "伯约不见疲惫之国力乎？",
};

export const characterTitle = {
	ol_zhangyì: "亢锐怀忠",
};

export const rank = "bp";

export const rarity = "rare";
