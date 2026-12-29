import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luzhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["qingzhong", "weijing"],
	},
};

export const skill = {
	qingzhong: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		check(event, player) {
			if (
				game.hasPlayer(function (current) {
					return current != player && current.isMinHandcard() && get.attitude(player, current) > 0;
				})
			) {
				return true;
			}
			if (player.countCards("h") <= 2) {
				return true;
			}
			// if(player.countCards('h')<=3&&!player.countCards('h','shan')) return true;
			//if(player.countCards('h',{type:'basic'})<=1) return true;
			return false;
		},
		async content(event, trigger, player) {
			player.draw(2);
			player.addTempSkill("qingzhong_give");
		},
		subSkill: {
			give: {
				audio: "qingzhong",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					return !player.isMinHandcard(true);
				},
				forced: true,
				async content(event, trigger, player) {
					const list = game.filterPlayer(function (current) {
						return current.isMinHandcard();
					});
					if (list.length == 1) {
						if (list[0] != player) {
							player.line(list[0], "green");
							await player.swapHandcards(list[0]);
						}
						event.finish();
						return;
					} else {
						const result = await player
							.chooseTarget(true, "清忠：选择一名手牌最少的角色与其交换手牌", function (card, player, target) {
								return target.isMinHandcard();
							})
							.set("ai", function (target) {
								return get.attitude(_status.event.player, target);
							})
							.forResult();
						if (result.bool) {
							const target = result.targets[0];
							if (target != player) {
								player.line(target, "green");
								await player.swapHandcards(target);
							}
						}
					}
				},
			},
		},
	},
	weijing: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type == "wuxie" || player.hasSkill("weijing_used")) {
				return false;
			}
			for (var name of ["sha", "shan"]) {
				if (event.filterCard({ name: name, isCard: true }, player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var vcards = [];
				for (var name of ["sha", "shan"]) {
					var card = { name: name, isCard: true };
					if (event.filterCard(card, player, event)) {
						vcards.push(["基本", "", name]);
					}
				}
				var dialog = ui.create.dialog("卫境", [vcards, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					selectCard: -1,
					viewAs: {
						name: links[0][2],
						isCard: true,
					},
					popname: true,
					async precontent(event, trigger, player) {
						player.logSkill("weijing");
						player.addTempSkill("weijing_used", "roundStart");
					},
				};
			},
			prompt(links, player) {
				return "卫境：视为使用一张【" + get.translation(links[0][2]) + "】";
			},
		},
		ai: {
			order(item, player) {
				var player = _status.event.player;
				var event = _status.event;
				if (event.filterCard({ name: "sha" }, player, event)) {
					if (
						!player.hasShan() &&
						!game.hasPlayer(function (current) {
							return player.canUse("sha", current) && current.hp == 1 && get.effect(current, { name: "sha" }, player, player) > 0;
						})
					) {
						return 0;
					}
					return 2.95;
				} else {
					var player = _status.event.player;
					if (player.hasSkill("qingzhong_give")) {
						return 2.95;
					}
					return 3.15;
				}
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond" || player.hasSkill("weijing_used")) {
					return false;
				}
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			used: {
				mark: true,
				intro: {
					content: "本轮已发动",
				},
			},
		},
	},
};

export const translate = {
	luzhi: "鲁芝",
	qingzhong: "清忠",
	qingzhong_info: "出牌阶段开始时，你可以摸两张牌，若如此做，此阶段结束时，你与手牌数最少的角色交换手牌。",
	weijing: "卫境",
	weijing_info: "每轮限一次，当你需要使用【杀】或【闪】时，你可以视为使用一张【杀】或【闪】。",
	"#qingzhong1": "执政为民，当尽我所能。",
	"#qingzhong2": "吾自幼流离失所，更能体恤百姓之苦。",
	"#weijing1": "战事兴起，最苦的，仍是百姓。",
	"#weijing2": "国乃大家，保大家才有小家。",
	"#luzhi:die": "年迈力微，是该告老还乡了……",
};

export const characterTitle = {
	luzhi: "夷夏慕德",
};

export const characterIntro = {
	luzhi: "鲁芝（190年—273年），字世英。扶风郡郿县（今陕西眉县）人。魏晋时期名臣。官至光禄大夫，位特进，封阴平侯。泰始九年（273年）卒，时年八十四。谥号“贞”。",
};

export const rank = "bp";

export const rarity = "rare";
