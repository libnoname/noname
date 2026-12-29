import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_tomoyo: {
		sex: "female",
		group: "key",
		hp: 4,
		skills: ["tomoyo_wuwei", "tomoyo_zhengfeng"],
		names: "坂上|智代",
	},
};

export const skill = {
	//坂上智代
	tomoyo_wuwei: {
		enable: ["chooseToUse", "chooseToRespond"],
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			let storage = player.getStorage("tomoyo_wuwei_mark");
			return player.hasCard(card => {
				return !storage.includes(get.suit(card));
			}, "hs");
		},
		position: "hs",
		filterCard(card, player) {
			let storage = player.getStorage("tomoyo_wuwei_mark");
			return !storage.includes(get.suit(card));
		},
		check(card) {
			return 5 - get.value(card);
		},
		onuse(result, player) {
			player.markAuto("tomoyo_wuwei_mark", [get.suit(result.card, false)]);
			player.addTempSkill("tomoyo_wuwei_mark");
		},
		onrespond(event, player) {
			player.markAuto("tomoyo_wuwei_mark", [get.suit(event.card, false)]);
			player.addTempSkill("tomoyo_wuwei_mark");
		},
		group: "tomoyo_wuwei_combo",
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
			},
			combo: {
				trigger: { global: "useCardAfter" },
				direct: true,
				//chooseToUse类技能暂时没办法改
				filter(event, player) {
					return event.card.name == "shan" && player.inRangeOf(event.player) && player.canUse("sha", event.player, false);
				},
				async content(event, trigger, player) {
					const next = player.chooseToUse(
						"武威：是否对" + get.translation(trigger.player) + "使用一张【杀】？",
						function (card, player, event) {
							if (get.name(card) != "sha") {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						trigger.player,
						-1
					);
					next.set("addCount", false);
					next.logSkill = "tomoyo_wuwei_combo";
					await next;
				},
			},
		},
	},
	tomoyo_zhengfeng: {
		dutySkill: true,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => player.inRange(current));
		},
		derivation: "tomoyo_changshi",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名攻击范围内的角色进行判定。其于你的下回合开始前使用与判定结果颜色相同的牌时，你摸一张牌。", function (card, player, target) {
					return player.inRange(target);
				})
				.set("ai", target => {
					let player = _status.event.player;
					if (player.hp <= 1 && !player.countCards("h")) {
						return 0;
					}
					let hs = target.countCards("h"),
						thr = get.threaten(target);
					if (target.hasJudge("lebu")) {
						return 0;
					}
					return Math.sqrt(1 + hs) * Math.sqrt(Math.max(1, 1 + thr));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target.judge().forResult();
			player.addTempSkill("tomoyo_zhengfeng_tomoyo", {
				player: "phaseBeginStart",
			});
			player.markAuto("tomoyo_zhengfeng_tomoyo", [
				{
					target: target,
					color: result.color,
				},
			]);
		},
		group: "tomoyo_zhengfeng_after",
		subSkill: {
			tomoyo: {
				charlotte: true,
				onremove: true,
				mod: {
					inRangeOf(source, player) {
						let list = player.getStorage("tomoyo_zhengfeng_tomoyo");
						for (const obj of list) {
							if (obj.target == source) {
								return true;
							}
						}
					},
				},
				trigger: { global: "useCard" },
				forced: true,
				filter(event, player) {
					let color = get.color(event.card);
					if (color == "none") {
						return false;
					}
					let list = player.getStorage("tomoyo_zhengfeng_tomoyo");
					for (const obj of list) {
						if (obj.target == event.player && color == obj.color) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
				intro: {
					mark(dialog, students, player) {
						if (!students || !students.length) {
							return "全校风纪良好！";
						}
						let str = "";
						for (const i of students) {
							if (str.length > 0) {
								str += "<br>";
							}
							str += get.translation(i.target);
							str += "：";
							str += get.translation(i.color);
						}
						dialog.addText(str);
					},
				},
			},
			after: {
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return !player.hasHistory("useSkill", function (evt) {
						return evt.skill == "tomoyo_zhengfeng";
					});
				},
				prompt: "整风：是否放弃使命？",
				prompt2: "你可以减1点体力上限并失去〖武威〗，摸两张牌并回复1点体力，然后获得技能〖长誓〗。",
				skillAnimation: true,
				animationColor: "gray",
				check(event, player) {
					return player.hp * 1.1 + player.countCards("h") < 3;
				},
				async content(event, trigger, player) {
					game.log(player, "放弃了身为学生会长的使命");
					player.awakenSkill("tomoyo_zhengfeng");
					await player.loseMaxHp();
					await player.removeSkills("tomoyo_wuwei");
					await player.draw(2);
					await player.recover();
					await player.addSkills("tomoyo_changshi");
				},
			},
		},
	},
	tomoyo_changshi: {
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && event.getg(current).length > 1 && player.inRangeOf(current);
			});
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		group: "tomoyo_changshi_recover",
		subSkill: {
			recover: {
				trigger: { global: "recoverAfter" },
				forced: true,
				filter(event, player) {
					return event.player.isAlive() && player.inRangeOf(event.player);
				},
				async content(event, trigger, player) {
					await player.changeHujia(1);
				},
			},
		},
	},
};

export const translate = {
	key_tomoyo: "坂上智代",
	tomoyo_wuwei: "武威",
	tomoyo_wuwei_info: "①每回合每种花色限一次。你可以将一张手牌当做【杀】使用或打出。②当有角色使用【闪】后，若你在其攻击范围内，你可以对其使用一张【杀】（无距离限制）。",
	tomoyo_zhengfeng: "整风",
	tomoyo_zhengfeng_info: `使命技。①准备阶段，你可以令攻击范围内的一名角色进行判定。若如此做，你获得如下效果直到下回合开始：你视为在该角色的攻击范围内，且当该角色使用与判定牌颜色相同的牌时，你摸一张牌。②失败：结束阶段，若你于本回合内未发动过〖整风①〗，则你可以减1点体力上限。你失去${get.poptip("tomoyo_wuwei")}，摸两张牌并回复1点体力，然后获得${get.poptip("tomoyo_changshi")}。`,
	tomoyo_changshi: "长誓",
	tomoyo_changshi_info: "锁定技，一名攻击范围内包含你的角色回复体力后，你获得1点护甲；一名攻击范围内包含你的角色一次性获得至少两张牌后，你摸一张牌。",
};

export const rank = "a";

export const rarity = "legend";
