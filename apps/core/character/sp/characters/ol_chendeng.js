import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_chendeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olfengji", "olxuanhui"],
	},
};

export const skill = {
	//生鱼片
	olfengji: {
		audio: 2,
		trigger: { global: "roundStart" },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("丰积：请选择增加摸牌的目标", "令自己本轮摸牌阶段的额定摸牌数-1，且目标本轮摸牌阶段的额定摸牌数+2。或者点击「取消」，令自己本轮摸牌阶段的额定摸牌数+1", lib.filter.notMe)
				.set("ai", function (target) {
					const player = _status.event.player;
					const att = get.attitude(player, target),
						dist = get.distance(player, target, "absolute");
					if (att > 0) {
						if (target.hasJudge("lebu") || target.hasJudge("bingliang")) {
							return 0;
						}
						if (_status.event.goon) {
							return att / dist;
						}
						if (
							game.countPlayer(function (current) {
								return current != player && current != target && get.attitude(player, current) < 0 && get.distance(player, current, "absolute") < dist;
							}) >= target.hp
						) {
							return 0;
						}
						return att / dist;
					}
					if (player.hasSkill("olxuanhui", null, null, false) && !player.isTempBanned("olxuanhui") && att < 0) {
						const first = get.event().getTrigger().player,
							list = ["draw", "sha"];
						if (first == player || get.distance(player, first, "absolute") > dist) {
							const targets = [target.storage["olfengji_" + list[0]] || 0, target.storage["olfengji_" + list[1]] || 0];
							return 1 + targets.reduce((sum, num) => sum + num, 0);
						}
					}
					return 0;
				})
				.set("goon", player.skipList.includes("lebu"))
				.forResult();
			if (!player.storage.olfengji_draw) {
				player.storage.olfengji_draw = 0;
			}
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "thunder");
				player.storage.olfengji_draw--;
				if (!target.storage.olfengji_draw) {
					target.storage.olfengji_draw = 0;
				}
				target.storage.olfengji_draw += 2;
				target.addTempSkill("olfengji_draw", "roundStart");
				target.markSkill("olfengji_draw");
			} else {
				player.storage.olfengji_draw++;
			}
			player.addTempSkill("olfengji_draw", "roundStart");
			player.markSkill("olfengji_draw");
			const result2 = await player
				.chooseTarget("丰积：请选择增加使用杀次数的目标", "令自己本轮使用杀的次数上限-1，且目标本轮使用杀的次数上限+2。或者点击「取消」，令自己本轮使用杀的次数上限+1", lib.filter.notMe)
				.set("ai", function (target) {
					const player = _status.event.player;
					if (target.countMark("olfengji_draw") > 0 && target.getCardUsable("sha") < 2 && get.attitude(player, target) > 0) {
						return get.attitude(player, target);
					}
					if (player.hasSkill("olxuanhui", null, null, false) && !player.isTempBanned("olxuanhui") && get.attitude(player, target) < 0) {
						const first = get.event().getTrigger().player,
							list = ["draw", "sha"];
						if (first == player || get.distance(player, first, "absolute") > get.distance(player, target, "absolute")) {
							const targets = [target.storage["olfengji_" + list[0]] || 0, target.storage["olfengji_" + list[1]] || 0];
							return 1 + targets.reduce((sum, num) => sum + num, 0);
						}
					}
					return 0;
				})
				.forResult();
			if (!player.storage.olfengji_sha) {
				player.storage.olfengji_sha = 0;
			}
			if (result2.bool) {
				const target = result2.targets[0];
				player.line(target, "fire");
				player.storage.olfengji_sha--;
				if (!target.storage.olfengji_sha) {
					target.storage.olfengji_sha = 0;
				}
				target.storage.olfengji_sha += 2;
				target.addTempSkill("olfengji_sha", "roundStart");
				target.markSkill("olfengji_sha");
			} else {
				player.storage.olfengji_sha++;
			}
			player.addTempSkill("olfengji_sha", "roundStart");
			player.markSkill("olfengji_sha");
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage) {
						return "使用【杀】的次数上限" + (storage >= 0 ? "+" : "") + storage;
					},
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.storage.olfengji_sha;
						}
					},
				},
			},
			draw: {
				charlotte: true,
				onremove: true,
				intro: {
					content(storage) {
						return "额定摸牌数" + (storage >= 0 ? "+" : "") + storage;
					},
				},
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += player.storage.olfengji_draw;
				},
			},
		},
	},
	olxuanhui: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const targets = lib.skill.olxuanhui.logTarget(event, player);
			return targets && targets.length;
		},
		logTarget(event, player) {
			return game.filterPlayer(target => {
				if (target == player) {
					return false;
				}
				return (player.hasSkill("olfengji_sha") && target.hasSkill("olfengji_sha")) || (player.hasSkill("olfengji_draw") && target.hasSkill("olfengji_draw"));
			});
		},
		check(event, player) {
			const targets = lib.skill.olxuanhui.logTarget(event, player),
				list = ["sha", "draw"];
			let sum = 0;
			for (const target of targets) {
				let eff = 0;
				for (const skill of list) {
					if (typeof player.storage["olfengji_" + skill] == "number") {
						eff += player.storage["olfengji_" + skill];
					}
					if (typeof target.storage["olfengji_" + skill] == "number") {
						eff -= target.storage["olfengji_" + skill];
					}
				}
				if (get.attitude(player, target) <= 0 || target.getSeatNum() < player.getSeatNum()) {
					eff *= -1;
				}
				sum += eff;
			}
			return sum > 0;
		},
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const list = ["draw", "sha"];
				for (const effect of list) {
					const skill = `olfengji_${effect}`;
					if (typeof player.storage[skill] != "number") {
						continue;
					}
					if (typeof target.storage[skill] != "number") {
						continue;
					}
					const num = player.storage[skill];
					player.storage[skill] = target.storage[skill];
					target.storage[skill] = num;
					target.markSkill(skill);
					player.markSkill(skill);
					game.log(player, "与", target, "交换了", `#g【丰积·${effect == "draw" ? "摸牌" : "出杀"}】`, "的数值");
				}
			}
			player.tempBanSkill("olxuanhui", "dieAfter");
		},
		ai: {
			combo: "olfengji",
		},
	},
};

export const translate = {
	ol_chendeng: "OL陈登",
	ol_chendeng_prefix: "OL",
	olfengji: "丰积",
	olfengji_info: "每轮开始时，你选择：⒈本轮摸牌阶段的额定摸牌数-1，且令一名其他角色本轮摸牌阶段的额定摸牌数+2；⒉本轮摸牌阶段的额定摸牌数+1。然后你选择：⒈本轮使用【杀】的次数上限-1，且令一名其他角色本轮使用【杀】的次数上限+2；⒉本轮使用【杀】的次数上限+1。",
	olxuanhui: "旋回",
	olxuanhui_info: `准备阶段，若你有${get.poptip("olfengji")}效果，你可以与所有拥有${get.poptip("olfengji")}效果的其他角色与你交换对应的${get.poptip("olfengji")}效果，且${get.poptip("olxuanhui")}失效直到有角色死亡。`,
	"#olfengji1": "取舍有道，待机而赢。",
	"#olfengji2": "此退彼进，月亏待盈。",
	"#olxuanhui1": "今日，怕是要辜负温侯美意了。",
	"#olxuanhui2": "前盖以惑敌，今图穷而匕现。",
	"#ol_chendeng:die": "可无命，不可无脍……",
};

export const characterTitle = {
	ol_chendeng: "湖海之士",
};

export const rank = "a";

export const rarity = "legend";
