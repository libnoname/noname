import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_devil_weiyan: {
		sex: "male",
		group: "devil",
		hp: 2,
		hujia: 4,
		skills: ["psnimou", "pskexue", "psjiefa"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//魔魏延
	psnimou: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > 1 && game.players.length > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "失去任意体力上限并选择等量名其他角色令其进入“修整”状态",
					filterTarget: lib.filter.notMe,
					selectTarget: [1, get.player().maxHp - 1],
					complexTarget: true,
					ai(target) {
						const { player } = get.event();
						if (ui.selected.targets?.length < player.getDamagedHp()) {
							return get.attitude(player, target);
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { targets } = event;
			await player.loseMaxHp(targets.length);
			await game.doAsyncInOrder(targets, async target => {
				target.popup("开始坐牢");
				await target.rest({ type: "phase", count: -1 });
			});
			const targetx = game.filterPlayer(current => !targets.includes(current));
			player.addSkill(`${event.name}_restend`);
			player.markAuto(`${event.name}_restend`, targets);
			player.markAuto(`${event.name}_restend2`, targetx);
		},
		subSkill: {
			restend: {
				forced: true,
				silent: true,
				popup: false,
				charlotte: true,
				onremove(player, skill) {
					delete player.getStorage(skill);
					delete player.getStorage(`${skill}2`);
				},
				forceDie: true,
				trigger: {
					global: ["dieEnd", "phaseAfter"],
				},
				async content(event, trigger, player) {
					if (trigger.name === "phase") {
						player.unmarkAuto(`${event.name}2`, trigger.player);
					}
					if (trigger.name === "die" || !player.getStorage(`${event.name}2`).length) {
						await game.doAsyncInOrder(player.getStorage(event.name).sortBySeat(), async target => {
							target.popup("坐牢结束啦！");
							await target.restEnd({ hp: target.getHp() });
						});
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	pskexue: {
		audio: 2,
		enable: "chooseToUse",
		usable: 1,
		filter(event, player) {
			if (!player.hasCards("he", card => !get.is.damageCard(card))) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[2] !== "sha") {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[2] !== "sha") {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("渴血", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return !get.is.damageCard(card);
					},
					selectCard: [1, Infinity],
					position: "he",
					audio: "pskexue",
					popname: true,
					link: links[0],
					check(card) {
						return 8 - get.value(card);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						const num = event.result.cards.length;
						player.logSkill("pskexue");
						event.result._apply_args = {
							shanReq: num,
							oncard: () => {
								const evt2 = get.event();
								for (const target of game.filterPlayer(null, null, true)) {
									const id = target.playerid;
									const map = evt2.customArgs;
									if (!map[id]) {
										map[id] = {};
									}
									map[id].shanRequired = evt2.shanReq;
								}
							},
						};
					},
				};
			},
			prompt(links, player) {
				return `将任意张非伤害牌当做须等量【闪】抵消的${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
			hiddenCard(player, name) {
				return name === "sha" && player.hasCards("he", card => !get.is.damageCard(card));
			},
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasCards("he", card => !get.is.damageCard(card))) {
					return false;
				}
			},
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player: 1,
			},
		},
		group: "pskexue_jiqu",
		subSkill: {
			backup: {},
			jiqu: {
				audio: "pskexue",
				trigger: { source: "damageSource" },
				filter(event, player) {
					const target = event.player;
					if (!target?.isIn() || event.getParent(2).skill !== "pskexue_backup") {
						return false;
					}
					const evtx = event.getParent(2);
					const card = event.card;
					const name = card?.name;
					if (!card || card.name !== "sha") {
						return false;
					}
					return !target.hasHistory("useCard", evt2 => evt2.card.name === "shan" && evt2.respondTo && evt2.getParent(3) === evtx);
				},
				logTarget: "player",
				check(event, player) {
					return -get.attitude(player, event.player);
				},
				prompt2: "汲取其1点体力上限",
				async content(event, trigger, player) {
					const target = event.targets[0];
					await player.gainMaxHp();
					await target.loseMaxHp();
				},
			},
		},
	},
	psjiefa: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		onremove: true,
		filter(event, player) {
			const targets = event.targets;
			if (!targets?.length || targets.length !== 1) {
				return false;
			}
			const target = event.target;
			const bool1 = target.hp > game.players.length && game.hasPlayer(current => current !== target && lib.filter.targetEnabled2(event.card, player, current));
			const bool2 = player.maxHp < target.maxHp;
			if (!bool1 && !bool2) {
				return false;
			}
			return get.is.damageCard(event.card);
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const beishui = player.countMark(event.skill);
			const list = [];
			const choiceList = [`令${get.translation(trigger.card)}可额外指定一个目标`, `令此牌额外结算一次`, `背水：失去${beishui}点体力`];
			if (target.hp > game.players.length && game.hasPlayer(current => current !== target && lib.filter.targetEnabled2(trigger.card, player, current))) {
				list.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (player.maxHp < target.maxHp) {
				list.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!list.length) {
				return;
			}
			list.push("背水！");
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "竭伐：你可执行一项",
					choiceList,
					ai() {
						const { player, controls, num } = get.event();
						if (num < 2 && controls.length > 3 && player.hp > num) {
							return "背水！";
						}
						return controls.slice().removeArray(["cancel2", "背水！"]).randomGet();
					},
				})
				.set("num", beishui)
				.forResult();
			if (typeof result?.control === "string" && result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: link } = event;
			const target = trigger.target;
			const beishui = player.countMark(event.name);
			if (link === "背水！") {
				player.popup("背水！");
				if (beishui > 0) {
					await player.loseHp(beishui);
				}
				player.addMark(event.name, 1, false);
			}
			if (["背水！", "选项一"].includes(link)) {
				const result = await player
					.chooseTarget({
						prompt: `竭伐：为${get.translation(trigger.card)}额外指定一个目标`,
						filterTarget(card, player, target) {
							return target !== get.event().targetx && lib.filter.targetEnabled2(get.event().cardx, player, target);
						},
						ai(target) {
							return get.effect(target, get.event().cardx, get.player(), get.player());
						},
					})
					.set("targetx", target)
					.set("cardx", trigger.card)
					.forResult();
				if (result?.bool) {
					const targetx = result.targets[0];
					player.line(targetx);
					trigger.targets.push(targetx);
				}
			}
			if (["背水！", "选项二"].includes(link)) {
				trigger.getParent().effectCount++;
			}
			if (player.maxHp < target.maxHp && target.hp > game.players.length) {
				player.popup("乘势！");
				const list = [];
				if (player.isDamaged()) {
					list.push("recover_hp");
				}
				if (player.countCards("h") < player.maxHp) {
					list.push("draw_card");
				}
				if (!list.length) {
					return;
				}
				const result =
					list.length > 1
						? await player
								.chooseControl({
									controls: list,
									prompt: "竭伐：回复体力至上限或将手牌摸至体力上限",
									ai() {
										if (get.player().getHp() < 2) {
											return "recover_hp";
										}
										return get.event().controls.slice().randomGet();
									},
								})
								.forResult()
						: { control: list[0] };
				if (typeof result?.control === "string") {
					if (result.control === "recover_hp") {
						await player.recoverTo(player.maxHp);
					} else {
						await player.drawTo(player.maxHp);
					}
				}
			}
		},
	},
};

export const translate = {
	ps_devil_weiyan: "★魔魏延",
	ps_devil_weiyan_prefix: "★|魔",
	psnimou: "逆谋",
	psnimou_info: "限定技，准备阶段，你可失去任意点体力上限并选择等量名其他角色，其进入“休整”状态直到有角色死亡或此后其他角色均进行了回合。",
	pskexue: "渴血",
	pskexue_info: "每回合限一次，你可以将任意张非伤害牌当做一张须等量【闪】抵消的【杀】使用，若此【杀】造成伤害且目标角色未打出【闪】，你可“吸取”目标角色1点体力上限。",
	psjiefa: "竭伐",
	psjiefa_info: `你使用伤害牌指定唯一目标时，选择一项：1.若目标体力值大于游戏内角色数，此牌可额外指定一个目标；2.若你的体力上限小于其，你可令此牌额外执行一次。<br>${get.poptip("rule_chengshi")}：你将体力回复至上限或将手牌摸至上限。<br>${get.poptip("rule_beishui")}：你失去X点体力（X为你背水的次数）。`,
};

export const characterTitle = {
	ps_devil_weiyan: "戾骨噬汉魔",
};

export const rank = "ap";

export const rarity = "legend";
