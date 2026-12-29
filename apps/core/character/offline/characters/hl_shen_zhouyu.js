import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hl_shen_zhouyu: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["peqinyin", "peyeyan"],
		groupInGuozhan: "wu",
		dieAudio: ["shen_zhouyu"],
	},
};

export const skill = {
	//虎牢神周瑜
	peqinyin: {
		audio: "qinyin",
		trigger: {
			player: "phaseDiscardEnd",
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill),
					controls: ["失去体力", "回复体力", "cancel2"],
					choice: (() => {
						let recover = 0;
						let lose = 0;
						const players = game.filterPlayer();
						for (const current of players) {
							if (current.hp < current.maxHp) {
								if (get.attitude(player, current) > 0) {
									if (current.hp < 2) {
										lose--;
										recover += 0.5;
									}
									lose--;
									recover++;
								} else if (get.attitude(player, current) < 0) {
									if (current.hp < 2) {
										lose++;
										recover -= 0.5;
									}
									lose++;
									recover--;
								}
							} else {
								if (get.attitude(player, current) > 0) {
									lose--;
								} else if (get.attitude(player, current) < 0) {
									lose++;
								}
							}
						}
						if (lose > recover && lose > 0) {
							return 0;
						}
						if (lose < recover && recover > 0) {
							return 1;
						}
						return 2;
					})(),
				})
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: index } = event;
			await game.doAsyncInOrder(game.filterPlayer(), async target => {
				if (index === 0) {
					return target.loseHp();
				}
				return target.recover();
			});
		},
		ai: {
			expose: 0.1,
			threaten: 2,
		},
	},
	peyeyan: {
		audio: "yeyan",
		limited: true,
		enable: "phaseUse",
		async precontent(event, trigger, player) {
			const name = event.name.slice(4);
			const evt = event.getParent();
			const num = 3 - player.countMark("peyeyan_count");
			evt.set("_backupevent", `${name}_backup`);
			evt.set("openskilldialog", `###${get.translation(name)}###你可将至多${num}点火焰伤害分配给至多三名角色，若有角色因此技能死亡，你重置此技能。`);
			evt.backup(`${name}_backup`);
			evt.set("norestore", true);
			evt.set("custom", {
				add: {
					confirm(bool) {
						const event = get.event();
						if (bool === false) {
							//取消之后restore什么的，照搬ui.click.cancel的逻辑
							if (event.skillDialog && get.objtype(event.skillDialog) === "div") {
								event.skillDialog.close();
							}
							if (typeof event.dialog === "string" && event.isMine()) {
								event.dialog = ui.create.dialog(event.dialog);
							}
							if (_status.event.type === "phase" && ui.confirm) {
								ui.confirm.classList.add("removing");
							}
							// ui.control.addTempClass('nozoom',100);
							event.restore();
							const cards = event.player.getCards("hej");
							for (const card of cards) {
								card.recheck("useSkill");
							}
							//关闭回合结束按钮，不然会多出来
							if (event.endButton) {
								event.endButton.close();
								delete event.endButton;
							}
							game.uncheck();
							//要复原custom，孩子们
							event.custom = {
								add: {},
								replace: {},
							};
							event.set("peyeyan_exclude", true);
							event.goto(0);
						}
					},
				},
				replace: {
					target(target, e) {
						const event = get.event();
						if (!event.isMine() || !event.filterTarget(void 0, event.player, target)) {
							return;
						}
						if (target.classList.contains("selectable") === false) {
							return;
						}
						target.unprompt();
						target.classList.add("selected");
						ui.selected.targets.push(target);
						const count = get.numOf(ui.selected.targets, target);
						target.prompt(`伤害×${count}`);
						game.check();
					},
				},
			});
			evt.goto(0);
		},
		ai: {
			order(item, player) {
				if (get.event().peyeyan_exclude) {
					return 0;
				}
				return game.hasPlayer(target => {
					const eff = get.damageEffect(target, player, player, "fire");
					return eff > 0 && 3 - player.countMark("peyeyan_count") >= target.getHp();
				})
					? 10
					: 1;
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {
				audio: "peyeyan",
				line: "fire",
				forceDie: true,
				animationColor: "metal",
				skillAnimation: "legend",
				filterTarget(card, player, target) {
					const { targets } = ui.selected;
					if (targets?.length >= 3 - get.player().countMark("peyeyan_count")) {
						return false;
					}
					return true;
				},
				complexSelect: true,
				selectTarget() {
					const num = 3 - get.player().countMark("peyeyan_count");
					return [1, num + 1];
				},
				ai1: () => 1,
				ai2(target) {
					const eff = get.damageEffect(target, get.player(), get.player(), "fire");
					if (get.numOf(ui.selected.targets, target) >= target.getHp()) {
						return eff;
					}
					return eff + 2 + 1 / target.getHp();
				},
				multitarget: true,
				multiline: true,
				async content(event, trigger, player) {
					const name = event.name.slice(0, -7);
					player.awakenSkill(name);
					const { targets } = event;
					const realTargets = targets.toUniqued();
					await game.doAsyncInOrder(realTargets, async target => target.damage({ num: get.numOf(targets, target), nature: "fire" }));
					if (
						game.hasGlobalHistory("everything", evt => {
							if (evt.name !== "die") {
								return false;
							}
							const evtx = evt.reason;
							return evtx?.name === "damage" && (evtx.getParent() === event || (!evtx.lianhuanable && evtx.getTrigger()?.getParent() === event));
						})
					) {
						player.refreshSkill(name);
						player.addMark(`${name}_count`, 1, false);
					}
				},
			},
			count: {
				intro: {
					markcount: storage => -storage,
					content: "可分配伤害-#",
				},
			},
		},
	},
};

export const translate = {
	hl_shen_zhouyu: "虎牢神周瑜",
	hl_shen_zhouyu_prefix: "虎牢|神",
	peqinyin: "琴音",
	peqinyin_info: "弃牌阶段结束时，你可令所有角色失去1点体力或回复1点体力。",
	peyeyan: "业炎",
	peyeyan_info: "限定技，出牌阶段，你可将至多X点火焰伤害分配给至多三名角色，若有角色因此技能死亡，你重置此技能并令X-1（X初始为3）。",
};

export const characterTitle = {
	hl_shen_zhouyu: "红莲业火",
};

export const rank = "am";

export const rarity = "epic";
