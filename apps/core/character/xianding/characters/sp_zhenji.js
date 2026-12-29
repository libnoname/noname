import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcjijie", "dchuiji"],
	},
};

export const skill = {
	//SP甄宓
	dcjijie: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter", "recoverAfter"],
		},
		getIndex(event, player) {
			if (event.name !== "loseAsync") {
				return [[event.player]];
			}
			return [
				game
					.filterPlayer(current => {
						return current !== player && _status.currentPhase !== current && event.getg(current).length > 0;
					})
					.sortBySeat(),
			];
		},
		filter(event, player, triggername, targets) {
			if (player.getStorage("dcjijie_used").includes(event.name === "recover" ? "recover" : "draw")) {
				return false;
			}
			if (event.name === "recover") {
				return targets[0] !== player && _status.currentPhase !== targets[0] && player.isDamaged();
			}
			return targets.some(current => {
				return current !== player && _status.currentPhase !== current && event.getg(current).length > 0;
			});
		},
		forced: true,
		logTarget(event, player, triggername, targets) {
			return targets;
		},
		async content(event, trigger, player) {
			player.addTempSkill("dcjijie_used");
			if (trigger.name === "recover") {
				player.markAuto("dcjijie_used", ["recover"]);
				await player.recover(trigger.num);
			} else {
				const count = game.countPlayer(current => {
					if (current === player || _status.currentPhase === current) {
						return 0;
					}
					return trigger.getg(current).length;
				});
				player.markAuto("dcjijie_used", ["draw"]);
				await player.draw(count);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	dchuiji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		chooseButton: {
			dialog(event, player) {
				const name = get.translation(event.result.targets[0]);
				const dialog = ui.create.dialog(
					`惠济：请选择要令${name}执行的选项`,
					[
						[
							["draw", "令其摸两张牌"],
							["equip", "令其随机使用牌堆中的一张装备牌"],
						],
						"textbutton",
					],
					"hidden"
				);
				return dialog;
			},
			filter(button, player) {
				const target = get.event().getParent().result.targets[0];
				if (button.link === "equip" && target.isMin()) {
					return false;
				}
				return true;
			},
			check(button) {
				const player = get.player();
				const target = get.event().getParent().result.targets[0];
				const link = button.link;
				const att = Math.sign(get.attitude(player, target));
				const drawWugu = target.countCards("h") + 2 >= game.countPlayer();
				if (link === "draw") {
					return (drawWugu ? -1 : 2) * att;
				}
				return 1;
			},
			backup(links) {
				return {
					audio: "dchuiji",
					target: get.event().result.targets[0],
					link: links[0],
					filterTarget(card, player, target) {
						return target === lib.skill.dchuiji_backup.target;
					},
					selectTarget: -1,
					async content(event, trigger, player) {
						const link = lib.skill.dchuiji_backup.link;
						const { target } = event;
						if (link === "draw") {
							await target.draw(2);
						} else {
							const card = get.cardPile2(card => {
								if (get.type(card) !== "equip") {
									return false;
								}
								return target.canUse(card, target) && !get.cardtag(card, "gifts");
							});
							if (card) {
								await target.chooseUseTarget(card, true).set("nopopup", true);
							} else {
								game.log("但是牌堆里没有", target, "的装备！");
								await game.delayx();
							}
						}
						if (target.countCards("h") >= game.countPlayer()) {
							target.addTempSkill("dchuiji_effect");
							target.markAuto("dchuiji_effect", [event]);
							const card = new lib.element.VCard({ name: "wugu", storage: { fixedShownCards: [] }, isCard: true });
							if (target.hasUseTarget(card)) {
								await target.chooseUseTarget(card, true, false);
							}
						}
					},
				};
			},
			prompt(links) {
				return "点击“确定”以执行效果";
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "wuguContentBeforeBefore", global: "wuguRemained" },
				filter(event, player) {
					if (!player.getStorage("dchuiji_effect").includes(event.getParent(3))) {
						return false;
					}
					return event.name === "wuguContentBefore" || event.remained.someInD();
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.name === "wuguContentBefore") {
						trigger.card.storage ??= {};
						trigger.card.storage.fixedShownCards = player.getCards("h");
					} else {
						const remained = trigger.remained.filterInD();
						if (remained.length) {
							player.gain(remained, "gain2");
						}
					}
				},
			},
		},
		ai: {
			order(item, player) {
				if (!game.hasPlayer(current => current !== player && get.attitude(player, current) > 0) && game.hasPlayer(current => get.attitude(player, current) <= 0)) {
					return 10;
				}
				if (
					game.hasPlayer(current => {
						const del = player.countCards("h") - current.countCards("h");
						const toFind = [2, 4].find(num => Math.abs(del) === num);
						if (toFind === 4 && del < 0 && get.attitude(player, current) <= 0) {
							return true;
						}
						return false;
					})
				) {
					return 10;
				}
				return 1;
			},
			result: {
				target(player, target) {
					const att = get.attitude(player, target);
					const wugu = target.countCards("h") + 2 > game.countPlayer();
					if (wugu) {
						return Math.min(0, att) * Math.min(3, target.countCards("h"));
					}
					return Math.max(0, att) * Math.min(3, target.countCards("h"));
				},
			},
		},
	},
};

export const translate = {
	sp_zhenji: "SP甄宓",
	sp_zhenji_prefix: "SP",
	dcjijie: "己诫",
	dcjijie_info: "锁定技，每回合每项各限一次，其他角色于其回合外得到牌后/回复体力后，你摸等量的牌/回复等量的体力。",
	dchuiji: "惠济",
	dchuiji_info: "出牌阶段限一次。你可以令一名角色摸两张牌或从牌堆中随机使用一张不为赠物的装备牌，然后若其手牌数不小于存活角色数，其视为使用一张【五谷丰登】。系统不于此牌使用准备工作结束时执行亮出牌堆顶的牌的动作，改为你令其将所有手牌置于处理区，然后令所有目标角色依次获得其中一张牌。当这些牌因执行【五谷丰登】的执行动作而置于弃牌堆后，你令其获得这些牌。",
	"#dcjijie1": "不知书，何由见之。",
	"#dcjijie2": "闻古贤女，未有不学前世成败者。",
	"#dchuiji1": "明眸善睐，瑰姿艳逸。",
	"#dchuiji2": "云鬓释远，彩衣婀娜。",
	"#sp_zhenji:die": "自古英雄迟暮，谁见佳人白头？",
};

export const characterTitle = {
	sp_zhenji: "善言贤女",
};

export const rank = "b";

export const rarity = "rare";
