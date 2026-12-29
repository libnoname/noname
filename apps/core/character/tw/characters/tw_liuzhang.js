import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["jutu", "twyaohu", "rehuaibi"],
		isZhugong: true,
		dieAudios: ["liuzhang"],
	},
};

export const skill = {
	//刘璋
	twyaohu: {
		audio: "yinlang",
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return !player.hasSkill("twyaohu_round") && game.hasPlayer(current => current.group && current.group !== "unknown");
		},
		async cost(event, trigger, player) {
			const list = [];
			game.countPlayer(current => {
				if (current.group && current.group !== "unknown") {
					list.add(current.group);
				}
			});
			list.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
			if (!player.hasSkill("twyaohu")) {
				list.push("cancel2");
			}
			const getn = group =>
				game.countPlayer(current => {
					if (current.group !== group) {
						return false;
					}
					if (player === current) {
						return 2;
					}
					if (get.attitude(current, player) > 0) {
						return 1;
					}
					return 1.3;
				});
			const choice = [...list].sort((a, b) => getn(b) - getn(a))[0];
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "邀虎：请选择一个势力",
					choice: list.indexOf(choice),
					ai: () => _status.event.choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: game.filterPlayer(current => current.group === result.control),
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data;
			game.log(player, "选择了", `#y${get.translation(group + 2)}`);
			player.storage.yaohu = group;
			player.storage.twyaohu = group;
			player.markSkill("twyaohu");
		},
		ai: { combo: "jutu" },
		intro: { content: "已选择了$势力" },
		group: "twyaohu_gain",
		subSkill: {
			round: {},
			gain: {
				audio: "yinlang",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return player !== event.player && event.player.group === player.storage.yaohu && event.player.isIn() && player.getExpansions("jutu").length > 0;
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					event.target = target;
					const buttonResult = await target
						.chooseButton({
							createDialog: ["选择获得一张“生”", player.getExpansions("jutu")],
							forced: true,
							ai: button => get.value(button.link, player),
						})
						.forResult();
					if (buttonResult.bool) {
						await target.gain({
							cards: buttonResult.links,
							source: player,
							animate: "give",
						});
					}
					if (!game.hasPlayer(current => current !== player && current !== target)) {
						player.addTempSkill("twyaohu_effect");
						return;
					}
					const targetResult = await player
						.chooseTarget({
							forced: true,
							prompt: `选择${get.translation(target)}使用【杀】的目标`,
							filterTarget: (card, player, target) => target !== player && target !== _status.event.source,
							ai: target => {
								const evt = _status.event;
								return get.effect(target, { name: "sha" }, evt.source, evt.player);
							},
						})
						.set("source", target)
						.forResult();
					const target2 = targetResult.targets[0];
					player.line(target2, "green");
					const useResult = await target
						.chooseToUse({
							prompt: `对${get.translation(target2)}使用一张杀，否则本回合使用伤害牌指定${get.translation(player)}为目标时须交给${get.translation(player)}两张牌，否则此牌对${get.translation(player)}无效`,
							filterCard: (card, player, event) => {
								if (get.name(card) !== "sha") {
									return false;
								}
								return lib.filter.filterCard(card, player, event);
							},
							filterTarget: (card, player, target) => {
								if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
									return false;
								}
								return lib.filter.targetEnabled(card, player, target);
							},
							complexTarget: true,
						})
						.set("targetRequired", true)
						.set("complexSelect", true)
						.set("sourcex", target2)
						.set("addCount", false)
						.forResult();
					if (!useResult.bool) {
						player.addTempSkill("twyaohu_effect");
					}
				},
			},
			effect: {
				audio: "yinlang",
				trigger: { target: "useCardToTarget" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.player === _status.currentPhase && get.is.damageCard(event.card);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					let result = { bool: false };
					if (trigger.player.countCards("he") >= 2) {
						result = await trigger.player
							.chooseCard({
								selectCard: 2,
								prompt: `交给${get.translation(player)}两张牌，否则取消${get.translation(trigger.card)}对其的目标`,
								position: "he",
								ai: card => {
									if (_status.event.goon) {
										return 5 - get.value(card);
									}
									return 0;
								},
							})
							.set("goon", get.effect(player, trigger.card, trigger.player, trigger.player) > 0)
							.forResult();
					}
					if (result.bool) {
						await trigger.player.give(result.cards, player);
					} else {
						trigger.untrigger();
						trigger.targets.remove(player);
						trigger.getParent().triggeredTargets1.remove(player);
					}
				},
			},
		},
	},
};

export const translate = {
	tw_liuzhang: "TW刘璋",
	tw_liuzhang_prefix: "TW",
	twyaohu: "邀虎",
	twyaohu_info: "每轮限一次。回合开始时，你须选择场上的一个势力。该势力的其他角色的出牌阶段开始时，其获得你的一张“生”，然后其须选择一项：1.对你指定的另一名的其他角色使用一张【杀】（无距离限制）；2.本回合其使用伤害牌指定你为目标时须交给你两张牌，否则取消此目标。",
};

export const characterTitle = {
	tw_liuzhang: "半生黯然",
};

export const rank = "bp";

export const rarity = "rare";
