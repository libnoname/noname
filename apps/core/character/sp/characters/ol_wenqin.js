import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wenqin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olguangao", "olhuiqi"],
	},
};

export const skill = {
	//OL文钦
	olguangao: {
		audio: 2,
		trigger: {
			global: "useCard2",
		},
		filter(event, player) {
			var card = event.card;
			if (card.name != "sha") {
				return false;
			}
			if (event.player == player) {
				return game.hasPlayer(current => {
					return current.isIn() && !event.targets.includes(current) && player.canUse(card, current);
				});
			}
			return event.player.isIn() && !event.targets.includes(player) && event.player.canUse(card, player);
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			if (trigger.player == player) {
				result = await player
					.chooseTarget(get.prompt("olguangao"), "为" + get.translation(trigger.card) + "额外指定一个目标。然后若你手牌数为偶数，你摸一张牌并令此牌对任意目标无效。", (card, player, target) => {
						return !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target);
					})
					.set("sourcex", trigger.targets)
					.set("ai", function (target) {
						var player = _status.event.player;
						if (player.countCards("h") % 2 == 0) {
							return true;
						}
						var eff = get.effect(target, _status.event.card, player, player);
						if (
							player.hasSkill("olxieju") &&
							player.isPhaseUsing() &&
							!player.getStat().skill.olxieju &&
							get.attitude(player, target) > 0 &&
							!game.hasGlobalHistory("useCard", evt => {
								return evt.targets && evt.targets.includes(target);
							})
						) {
							return 6 + eff;
						}
						return eff;
					})
					.set("card", trigger.card)
					.forResult();
			} else {
				result = await trigger.player
					.chooseBool("是否发动" + get.translation(player) + "的【犷骜】？", "令其成为" + get.translation(trigger.card) + "的额外目标。然后若其手牌数为偶数，其摸一张牌并令此牌对任意目标无效。")
					.set("ai", () => {
						return _status.event.bool;
					})
					.set(
						"bool",
						(function () {
							var att = get.attitude(trigger.player, player);
							if (player.countCards("h") % 2 == 0) {
								if (att > 0) {
									return true;
								}
								return false;
							}
							if (get.effect(player, trigger.card, trigger.player, trigger.player) > 0) {
								return true;
							}
							return false;
						})()
					)
					.forResult();
			}
			if (result.bool) {
				let target = result.targets && result.targets[0];
				if (!target) {
					target = player;
					trigger.player.logSkill("olguangao", player);
				} else {
					player.logSkill("olguangao", target);
				}
				trigger.targets.add(target);
				await game.delayex();
			} else {
				event.finish();
				return;
			}
			if (player.countCards("h") % 2 == 0) {
				await player.draw();
				const result2 = await player
					.chooseTarget("犷骜：令此杀对其任意个目标无效", [1, Infinity], (card, player, target) => {
						return _status.event.targetsx.includes(target);
					})
					.set("ai", target => {
						const evt = _status.event.getTrigger(),
							player = _status.event.player;
						return -get.effect(target, evt.card, evt.player, player);
					})
					.set("targetsx", trigger.targets)
					.forResult();
				if (result2.bool) {
					player.line(result2.targets);
					trigger.excluded.addArray(result2.targets);
				}
			} else {
				event.finish();
				return;
			}
		},
	},
	olhuiqi: {
		audio: 2,
		trigger: {
			global: "phaseEnd",
		},
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "thunder",
		derivation: "olxieju",
		filter(event, player) {
			const targets = [];
			game.getGlobalHistory("useCard", evt => {
				if (evt.targets?.length) {
					targets.addArray(evt.targets);
				}
			});
			return targets.length == 3 && targets.includes(player);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.isDamaged()) {
				await player.recover();
			}
			await player.addSkills("olxieju");
			player.insertPhase();
		},
	},
	olxieju: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return event.olxieju?.length;
		},
		onChooseToUse(event) {
			if (!event.olxieju && !game.online) {
				const targets = [];
				game.getGlobalHistory("useCard", evt => {
					if (evt.targets?.length) {
						targets.addArray(evt.targets);
					}
				});
				event.set("olxieju", targets);
			}
		},
		filterTarget(card, player, target) {
			return get.event().olxieju.includes(target) && target.hasUseTarget({ name: "sha" }, true, false);
		},
		selectTarget: [1, Infinity],
		async content(event, trigger, player) {
			await event.target.chooseUseTarget({ name: "sha" }, "偕举：视为使用一张【杀】", true, false);
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					var val = target.getUseValue({ name: "sha" }, true);
					return Math.sign(val);
				},
			},
		},
	},
};

export const translate = {
	ol_wenqin: "文钦",
	olguangao: "犷骜",
	olguangao_info: "当你/其他角色使用【杀】时，你/该角色可以额外指定一个目标/你为目标（有距离限制）。然后若你的手牌数为偶数，你摸一张牌并令此牌对任意目标无效（可不选）。",
	olhuiqi: "彗企",
	olhuiqi_info: `觉醒技，一名角色回合结束后，若本回合成为过牌的目标的角色数为3且包括你，你回复1点体力并获得${get.poptip("olxieju")}并执行一个额外回合。`,
	olxieju: "偕举",
	olxieju_info: "出牌阶段限一次。你可以令任意名本回合成为过牌的目标的角色依次视为使用一张【杀】。",
	"#olguangao1": "策马觅封侯，长驱万里之数。",
	"#olguangao2": "大丈夫行事，焉能畏首畏尾。",
	"#olhuiqi1": "今大星西垂，此天降清君侧之证。",
	"#olhuiqi2": "彗星竟于西北，此罚天狼之兆。",
	"#ol_wenqin:die": "天不佑国魏！天不佑族文！",
	"#olxieju1": "今举大义，誓与仲恭共死。",
	"#olxieju2": "天降大任，当与志士同忾。",
};

export const characterTitle = {
	ol_wenqin: "企踵西望",
};

export const rank = "a";

export const rarity = "epic";
