import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xiangle", "olfangquan", "olruoyu"],
		isZhugong: true,
	},
};

export const skill = {
	sishu: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const att = get.attitude(get.player(), target);
					if (target.countMark("sishu2") % 2 == 1) {
						return -att;
					}
					return att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill("sishu_reverse");
			target.addMark("sishu_reverse", 1, false);
		},
		subSkill: {
			reverse: {
				charlotte: true,
				onremove: true,
				marktext: "思",
				intro: {
					name: "思蜀",
					content: "本局游戏内计算【乐不思蜀】的效果时反转#次",
				},
				trigger: {
					player: "judgeBefore",
				},
				filter(event, player) {
					return event.card?.name == "lebu";
				},
				firstDo: true,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.judgeFromSishu = trigger.judge;
					trigger.judge = function (card) {
						const { player, judgeFromSishu } = this;
						let result = judgeFromSishu(card);
						if (player.countMark("sishu_reverse") % 2 == 1) {
							result *= -1;
						}
						return result;
					};
				},
			},
		},
	},
	sishu2: {
		charlotte: true,
		marktext: "思",
		intro: {
			name: "思蜀",
			content: "本局游戏内计算【乐不思蜀】的效果时反转#次",
		},
		mod: {
			judge(player, result) {
				if (_status.event.cardname == "lebu" && player.countMark("sishu2") % 2 == 1) {
					if (result.bool == false) {
						result.bool = true;
					} else {
						result.bool = false;
					}
				}
			},
		},
	},
	olruoyu: {
		skillAnimation: true,
		animationColor: "fire",
		audio: 2,
		juexingji: true,
		zhuSkill: true,
		keepSkill: true,
		derivation: ["rejijiang", "sishu"],
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			if (!player.hasZhuSkill("olruoyu")) {
				return false;
			}
			return player.isMinHp();
		},
		async content(event, trigger, player) {
			// step 0
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			// step 1
			if (player.hp < 3) {
				await player.recover(3 - player.hp);
			}
			player.addSkills(["sishu", "rejijiang"]);
		},
	},
	olfangquan: {
		audio: 2,
		audioname2: { shen_caopi: "olfangquan_shen_caopi" },
		trigger: { player: "phaseUseBefore" },
		filter(event, player) {
			return player.countCards("h") > 0 && !player.hasSkill("olfangquan3");
		},
		direct: true,
		async content(event, trigger, player) {
			// step 0
			var fang = player.countMark("olfangquan2") == 0 && player.hp >= 2 && player.countCards("h") <= player.hp + 2;
			const result = await player
				.chooseBool(get.prompt2("olfangquan"))
				.set("ai", function () {
					if (!_status.event.fang) {
						return false;
					}
					return game.hasPlayer(function (target) {
						if (target.hasJudge("lebu") || target == player) {
							return false;
						}
						if (get.attitude(player, target) > 4) {
							return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1) > 0;
						}
						return false;
					});
				})
				.set("fang", fang)
				.forResult();
			// step 1
			if (result.bool) {
				player.logSkill("olfangquan");
				trigger.cancel();
				player.addTempSkill("olfangquan2");
				player.addMark("olfangquan2", 1, false);
			}
		},
	},
	olfangquan2: {
		trigger: { player: "phaseDiscardBegin" },
		forced: true,
		popup: false,
		audio: false,
		onremove: true,
		sourceSkill: "olfangquan",
		async content(event, trigger, player) {
			// step 0
			event.count = player.countMark(event.name);
			player.removeMark(event.name, event.count, false);
			while (event.count > 0) {
				// step 1
				event.count--;
				const result = await player
					.chooseToDiscard("是否弃置一张手牌并令一名其他角色进行一个额外回合？")
					.set("logSkill", "olfangquan")
					.set("ai", card => {
						return 20 - get.value(card);
					})
					.forResult();
				// step 2
				if (result.bool) {
					const result2 = await player
						.chooseTarget(true, "请选择进行额外回合的目标角色", lib.filter.notMe)
						.set("ai", target => {
							if (target.hasJudge("lebu")) {
								return -1;
							}
							if (get.attitude(player, target) > 4) {
								return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1);
							}
							return -1;
						})
						.forResult();
					// step 3
					if (result2.bool) {
						var target = result2.targets[0];
						player.line(target, "fire");
						target.markSkillCharacter("olfangquan", player, "放权", "进行一个额外回合");
						target.insertPhase();
						target.addSkill("olfangquan3");
					}
				} else {
					break;
				}
			}
		},
	},
	olfangquan3: {
		trigger: { player: ["phaseAfter", "phaseCancelled"] },
		forced: true,
		popup: false,
		audio: false,
		sourceSkill: "olfangquan",
		async content(event, trigger, player) {
			player.unmarkSkill("olfangquan");
			player.removeSkill("olfangquan3");
		},
	},
};

export const translate = {
	ol_liushan: "界刘禅",
	ol_liushan_prefix: "界",
	olfangquan: "放权",
	olfangquan_info: "出牌阶段开始前，你可以跳过此阶段。若如此做，弃牌阶段开始时，你可以弃置一张手牌，令一名其他角色进行一个额外回合。",
	olruoyu: "若愚",
	olruoyu_info: `主公技，觉醒技，准备阶段，若你的体力值为全场最少，则你加1点体力上限，将体力回复至3点，然后获得技能${get.poptip("sishu")}和${get.poptip("rejijiang")}。`,
	sishu: "思蜀",
	sishu_info: "出牌阶段开始时，你可以选择一名角色。该角色本局游戏内【乐不思蜀】的判定效果反转。",
	"#olfangquan1": "蜀汉有相父在，我可安心。",
	"#olfangquan2": "这些事情，你们安排就好。",
	"#olruoyu1": "若愚故泰，巧骗众人。",
	"#olruoyu2": "愚昧者，非真傻也。",
	"#ol_liushan:die": "将军英勇，我……我投降……",
	"#sishu1": "蜀乐乡土，怎不思念？",
	"#sishu2": "思乡心切，徘徊惶惶。",
	"#xiangle_ol_liushan1": "嘿嘿嘿，还是玩耍快乐。",
	"#xiangle_ol_liushan2": "美好的日子，应该好好享受。",
	"#jijiang1_ol_liushan1": "爱卿爱卿，快来护驾！",
	"#jijiang1_ol_liushan2": "将军快替我，拦下此贼！",
};

export const characterTitle = {
	ol_liushan: "蜀后主",
};

export const rank = "bp";

export const rarity = "rare";
