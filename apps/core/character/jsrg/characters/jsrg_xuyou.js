import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_xuyou: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jsrglipan", "jsrgqingxi", "jsrgjinmie"],
		doubleGroup: ["wei", "qun"],
	},
};

export const skill = {
	//许攸
	jsrglipan: {
		forbid: ["guozhan"],
		trigger: {
			player: "phaseEnd",
		},
		async cost(event, trigger, player) {
			let list = lib.group.slice();
			list.remove(player.group);
			let getV = function (group) {
				let val = 1;
				if (group == "wei" || group == "qun") {
					val++;
				}
				game.countPlayer(current => {
					if (current.group != group) {
						return false;
					}
					let att = get.attitude(player, current);
					if (att > 0) {
						val++;
					} else if (att == 0) {
						val += 0.5;
					} else {
						val--;
					}
				});
				return val;
			};
			let maxGroup = list.slice().sort((a, b) => {
				return getV(b) - getV(a);
			})[0];
			list.push("cancel2");
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "变更为另一个势力")
				.set("ai", () => {
					return _status.event.choice;
				})
				.set("choice", maxGroup)
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data;
			player.popup(group + "2", get.groupnature(group, "raw"));
			await player.changeGroup(group);
			let num = game.countPlayer(current => {
				return current.group == group && current != player;
			});
			if (num > 0) {
				await player.draw(num);
			}
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
			player.addTempSkill("jsrglipan_backfire");
		},
		subSkill: {
			backfire: {
				trigger: {
					player: "phaseUseEnd",
				},
				charlotte: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return event._extraPhaseReason == "jsrglipan";
				},
				async content(event, trigger, player) {
					const targets = game.filterPlayer(current => {
						return current.group == player.group;
					});
					const func = async target => {
						if (!target?.isIn()) {
							return;
						}
						const card = get.autoViewAs({ name: "juedou" }, "unsure");
						if (!target.canUse(card, player, false)) {
							return;
						}
						const next = target.chooseToUse();
						next.set("openskilldialog", `离叛：是否将一张牌当做决斗对${get.translation(player)}使用？`);
						next.set("norestore", true);
						next.set("_backupevent", "jsrglipan_backup");
						next.set("targetRequired", true);
						next.set("complexTarget", true);
						next.set("sourcex", player);
						next.set("custom", {
							add: {},
							replace: { window() {} },
						});
						next.set("filterTarget", function (card, player, target) {
							const { sourcex } = get.event();
							if (target != sourcex && !ui.selected.targets.includes(sourcex)) {
								return false;
							}
							return lib.filter.targetEnabled.apply(this, arguments);
						});
						next.backup("jsrglipan_backup");
						await next;
					};
					await game.doAsyncInOrder(targets, func);
				},
			},
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				viewAs: {
					name: "juedou",
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					return 7 - get.value(card);
				},
				log: false,
			},
		},
	},
	jsrgqingxi: {
		enable: "phaseUse",
		filter(event, player) {
			if (player.group != "qun") {
				return false;
			}
			return game.hasPlayer(current => lib.skill.jsrgqingxi.filterTarget("", player, current));
		},
		groupSkill: "qun",
		filterTarget(card, player, target) {
			if (target.countCards("h") >= player.countCards("h")) {
				return false;
			}
			return !player.getStorage("jsrgqingxi_used").includes(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			player.addTempSkill("jsrgqingxi_used", "phaseUseAfter");
			player.markAuto("jsrgqingxi_used", [target]);
			const num = player.countCards("h") - target.countCards("h");
			if (num <= 0) {
				return;
			}

			await player.chooseToDiscard({
				prompt: "轻袭：弃置" + get.cnNumber(num) + "张手牌",
				selectCard: num,
				allowChooseAll: true,
				forced: true,
			});

			const card = get.autoViewAs({
				name: "sha",
				nature: "stab",
				isCard: true,
			});
			if (player.canUse(card, target, false)) {
				await player.useCard({
					card,
					targets: [target],
					addCount: false,
				});
			}
		},
		ai: {
			order: 8,
			result: {
				target: (player, target) => {
					let num = player.countCards("h") - target.countCards("h"),
						eff = get.effect(target, { name: "sha", nature: "stab" }, player, target),
						val = 0,
						ph = _status.event.getTempCache("jsrgqingxi_result", "ph");
					if (!ph) {
						ph = player.getCards("h").sort((a, b) => {
							return get.value(a) - get.value(b);
						});
						_status.event.putTempCache("jsrgqingxi_result", "ph", ph);
					}
					ph.slice(0, num).forEach(i => {
						val += get.value(i, player);
					});
					eff = Math.sign(eff) * Math.sqrt(Math.abs(eff));
					if (val > 2 * Math.abs(eff)) {
						return 0;
					}
					return eff / num;
				},
			},
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
	jsrgjinmie: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.group != "wei") {
				return false;
			}
			return game.hasPlayer(current => current.countCards("h") > player.countCards("h"));
		},
		groupSkill: "wei",
		filterTarget(card, player, target) {
			return target.countCards("h") > player.countCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const card = get.autoViewAs({
				name: "sha",
				nature: "fire",
				storage: { jsrgjinmie: target },
				isCard: true,
			});
			if (player.canUse(card, target, false)) {
				player.useCard({
					card,
					targets: [target],
					addCount: false,
				});
				player.addTempSkill("jsrgjinmie_effect");
			}
		},
		ai: {
			order: 0.5,
			result: {
				target(player, target) {
					let eff = get.effect(target, { name: "sha", nature: "fire" }, player, target) / 30;
					if (!target.mayHaveShan(player, "use")) {
						eff *= 2;
					}
					let del = target.countCards("h") - player.countCards("h") + 1.5;
					eff *= Math.sqrt(del);
					return eff;
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.jsrgjinmie && event.card.storage.jsrgjinmie.isIn();
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const target = trigger.card.storage.jsrgjinmie;
					const del = target.countCards("h") - player.countCards("h");
					if (del > 0) {
						player.line(target);
						await player.discardPlayerCard({
							target,
							position: "h",
							forced: true,
							selectButton: del,
							allowChooseAll: true,
						});
					}
				},
			},
		},
	},
};

export const translate = {
	jsrg_xuyou: "承许攸",
	jsrg_xuyou_prefix: "承",
	jsrglipan: "离叛",
	jsrglipan_info: "回合结束时，你可以变更势力，然后摸X张牌并执行一个额外的出牌阶段。此阶段结束时，所有与你势力相同的角色依次可以将一张牌当【决斗】对你使用（X为与你势力相同的其他角色数）。",
	jsrgqingxi: "轻袭",
	jsrgqingxi_info: "群势力技。出牌阶段每名角色限一次。你可以选择一名手牌数小于你的角色，你将手牌数弃置至与其相同，然后视为对其使用一张刺【杀】。",
	jsrgjinmie: "烬灭",
	jsrgjinmie_info: "魏势力技。出牌阶段限一次。你可以选择一名手牌数大于你的角色，你视为对其使用一张火【杀】。当此牌造成伤害后，你将其手牌数弃置至与你相同。",
};

export const characterTitle = {
	jsrg_xuyou: "毕方矫翼",
};

export const rank = "c";

export const rarity = "rare";
