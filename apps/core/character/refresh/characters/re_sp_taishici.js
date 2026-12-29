import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sp_taishici: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["rejixu"],
		names: "太史|慈",
	},
};

export const skill = {
	//群太史慈
	rejixu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hp > 0 && player.countCards("h") > 0;
		},
		filterTarget: lib.filter.notMe,
		selectTarget() {
			return [1, _status.event.player.hp];
		},
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			if (!event.caicuolist) {
				event.caicuolist = [];
			}
			for (const target of targets) {
				const result = await target
					.chooseBool("是否押杀？")
					.set("ai", function () {
						const evt = _status.event.getParent(),
							player = get.player();
						if (get.attitude(player, evt.player) > 0) {
							return evt.player.countCards("h", "sha") ? false : true;
						}
						if (
							evt.player.hasKnownCards(target, c => {
								return c.name == "sha";
							})
						) {
							return true;
						}
						return Math.random() < evt.player.countCards("h") / 4;
					})
					.forResult();
				if (!result) {
					continue;
				}
				if (result.bool) {
					target.chat("有杀");
					game.log(target, "认为", player, "#g有杀");
					if (!player.countCards("h", "sha")) {
						event.caicuolist.add(target);
					}
				} else {
					target.chat("没杀");
					game.log(target, "认为", player, "#y没有杀");
					if (player.countCards("h", "sha")) {
						event.caicuolist.add(target);
					}
				}
			}
			player.popup(player.countCards("h", "sha") ? "有杀" : "没杀");
			game.log(player, player.countCards("h", "sha") ? "有杀" : "没杀");
			if (event.caicuolist.length > 0) {
				if (player.countCards("h", "sha")) {
					player.markAuto("rejixu_sha", event.caicuolist);
					player.addTempSkill("rejixu_sha", "phaseUseAfter");
				} else {
					for (const target of event.caicuolist) {
						if (target.countDiscardableCards(player, "he") > 0) {
							player.line(target);
							await player.discardPlayerCard(true, "he", target);
						}
					}
				}
				await player.draw(event.caicuolist.length);
			}
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.6;
			},
			result: {
				target(player, target) {
					if (player.countCards("h", "sha")) {
						return get.effect(target, { name: "sha" }, player, target);
					} else {
						return get.effect(target, { name: "guohe_copy2" }, player, target);
					}
				},
			},
			expose: 0.4,
		},
		subSkill: {
			sha: {
				audio: "rejixu",
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.getStorage("rejixu_sha").length;
						}
					},
				},
				charlotte: true,
				onremove: true,
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (event.card.name != "sha") {
						return false;
					}
					for (var target of player.getStorage("rejixu_sha")) {
						if (event.targets.includes(target) || !target.isIn()) {
							return false;
						}
						if (lib.filter.targetEnabled2(event.card, player, target)) {
							return true;
						}
					}
					return false;
				},
				prompt: "是否发动【击虚】？",
				prompt2(event, player) {
					var list = player.getStorage("rejixu_sha").filter(function (target) {
						if (event.targets.includes(target) || !target.isIn()) {
							return false;
						}
						return lib.filter.targetEnabled2(event.card, player, target);
					});
					return "令" + get.translation(list) + "也成为" + get.translation(event.card) + "的目标";
				},
				logTarget(event, player) {
					return player.getStorage("rejixu_sha").filter(function (target) {
						if (event.targets.includes(target) || !target.isIn()) {
							return false;
						}
						return lib.filter.targetEnabled2(event.card, player, target);
					});
				},
				check(event, player) {
					var eff = 0;
					var list = player.getStorage("rejixu_sha").filter(function (target) {
						if (event.targets.includes(target) || !target.isIn()) {
							return false;
						}
						return lib.filter.targetEnabled2(event.card, player, target);
					});
					for (var i of list) {
						eff += get.effect(i, event.card, player, player);
					}
					return eff > 0;
				},
				async content(event, trigger, player) {
					const list = player.getStorage("rejixu_sha").filter(target => {
						if (trigger.targets.includes(target) || !target.isIn()) {
							return false;
						}
						return lib.filter.targetEnabled2(trigger.card, player, target);
					});
					if (list.length > 0) {
						trigger.targets.addArray(list);
						game.log(list, "也成为了", trigger.card, "的目标");
					}
				},
			},
		},
	},
};

export const translate = {
	re_sp_taishici: "界SP太史慈",
	re_sp_taishici_prefix: "界SP",
	rejixu: "击虚",
	rejixu_info: "出牌阶段限一次。若你有手牌，则你可以选择至多X名角色，令这些角色猜测你的手牌区中是否有【杀】。若你：有【杀】，则你本阶段使用【杀】的次数上限+Y，且当你于本阶段内使用【杀】指定目标后，你可以令这Y名角色也成为此【杀】的目标；没有【杀】，则你弃置这Y名角色的各一张牌。然后你摸Y张牌（X为你的体力值，Y为这些角色中猜错的角色数）。",
	"#rejixu1": "辨坚识钝，可解充栋之牛！",
	"#rejixu2": "以锐欺虚，可击泰山之踵！",
	"#re_sp_taishici:die": "危而不救为怯，救而不得为庸……",
};

export const characterTitle = {
	re_sp_taishici: "北海酬恩",
};

export const rank = "b";

export const rarity = "rare";
