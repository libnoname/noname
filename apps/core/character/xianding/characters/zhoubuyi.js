import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhoubuyi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcshiji", "dcsilun"],
	},
};

export const skill = {
	//周不疑
	dcshiji: {
		audio: 2,
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return event.player.isIn() && !event.player.getHistory("sourceDamage").length;
		},
		direct: true,
		async content(event, trigger, player) {
			trigger.player.addTempSkill("dcshiji_forbidself");
			const list = [];
			for (const name of lib.inpile) {
				const type = get.type(name);
				if (type !== "trick") {
					continue;
				}
				if (player.getStorage("dcshiji_used").includes(name)) {
					continue;
				}
				const card = {
					name,
					storage: { dcshiji: true },
				};
				if (trigger.player.hasUseTarget(card)) {
					list.push([type, "", name]);
				}
			}
			if (!list.length) {
				return;
			}
			const nextButton = player.chooseButton({
				createDialog: [get.prompt("dcshiji", trigger.player), [list, "vcard"]],
				ai: button => {
					if (_status.event.tochoose) {
						return _status.event.getTrigger().player.getUseValue({ name: button.link[2] });
					}
					return 0;
				},
			});
			nextButton.set("tochoose", get.attitude(player, trigger.player) > 0 && trigger.player.hasCard(card => get.value(card) < 7, "hes"));
			const result = await nextButton.forResult();
			if (!result.bool) {
				return;
			}
			const card = {
				name: result.links[0][2],
				storage: { dcshiji: true },
			};
			const str = get.translation(card);
			player.logSkill("dcshiji", trigger.player);
			player.addTempSkill("dcshiji_used", "roundStart");
			player.markAuto("dcshiji_used", [card.name]);
			player.popup(str);
			game.log(player, "声明了", `#y${str}`);
			game.broadcastAll(card => {
				lib.skill.dcshiji_backup.viewAs = card;
				lib.skill.dcshiji_backup.prompt = `十计：是否将一张牌当做${get.translation(card)}使用？`;
			}, card);
			const next = trigger.player.chooseToUse();
			next.set("openskilldialog", `十计：是否将一张牌当做${get.translation(card)}使用？`);
			next.set("norestore", true);
			next.set("addCount", false);
			next.set("_backupevent", "dcshiji_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("dcshiji_backup");
			await next;
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				position: "hes",
				selectCard: 1,
				check: card => 7 - get.value(card),
				popname: true,
			},
			used: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "计",
				intro: {
					content: "本轮已声明过$",
				},
			},
			forbidself: {
				charlotte: true,
				mod: {
					targetEnabled(card, player, target) {
						if (player === target && card.storage && card.storage.dcshiji) {
							return false;
						}
					},
				},
			},
		},
	},
	dcsilun: {
		audio: 2,
		trigger: {
			player: ["phaseZhunbeiBegin", "damageEnd"],
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(4);
			const equipCount = {};
			for (const current of game.players) {
				equipCount[current.playerid] = current.countCards("e");
			}
			for (let count = 0; count < 4; count++) {
				if (!player.hasCards("he")) {
					break;
				}
				const cardResult = await player
					.chooseCard({
						prompt: `四论：选择一张牌（${count + 1}/4）`,
						prompt2: "然后选择将此牌置于场上或牌堆的两端",
						forced: true,
						position: "he",
						ai: card => {
							if (["equip", "delay"].includes(get.type(card)) && player.hasValueTarget(card)) {
								return 50;
							}
							return 50 - get.value(card);
						},
					})
					.forResult();
				if (!cardResult.bool) {
					break;
				}
				const card = cardResult.cards[0];
				const type = get.type(card);
				const choices = ["牌堆顶", "牌堆底"];
				if ((type === "equip" && game.hasPlayer(current => current.canEquip(card))) || (type === "delay" && game.hasPlayer(current => current.canAddJudge(card)))) {
					choices.unshift("场上");
				}

				let preferredChoice = "牌堆底";
				if (["equip", "delay"].includes(type) && player.hasValueTarget(card) && choices.includes("场上")) {
					preferredChoice = "场上";
				} else {
					const value = get.value(card);
					let nextPlayer = _status.currentPhase;
					if (nextPlayer) {
						if (trigger.name === "damage") {
							nextPlayer = nextPlayer.getNext();
						}
						if ((get.attitude(player, nextPlayer) > 0 && value >= 6) || (get.attitude(player, nextPlayer) < 0 && value <= 4.5)) {
							preferredChoice = "牌堆顶";
						}
					}
				}
				const { control } = await player
					.chooseControl({
						controls: choices,
						prompt: `请选择要将${get.translation(card)}置于的位置`,
						ai: () => preferredChoice,
					})
					.forResult();

				if (control === "场上") {
					const validTargets = game.filterPlayer(current => {
						if (type === "equip") {
							return current.canEquip(card);
						}
						if (type === "delay") {
							return current.canAddJudge(card);
						}
						return false;
					});
					const targetResult = await player
						.chooseTarget({
							prompt: `将${get.translation(card)}置于一名角色的场上`,
							forced: true,
							filterTarget: (_card, _player, target) => get.event().validTargets.includes(target),
							ai: target =>
								get.attitude(player, target) *
								(type === "equip"
									? get.value(card, target)
									: get.effect(
											target,
											{
												name: card.viewAs || card.name,
												cards: [card],
											},
											target,
											target
										)),
						})
						.set("validTargets", validTargets)
						.forResult();
					if (targetResult?.bool && targetResult.targets?.length) {
						const target = targetResult.targets[0];
						player.line(target);
						player.$give(card, target, false);
						if (type === "equip") {
							await target.equip(card);
						} else {
							await target.addJudge(card);
						}
					}
				} else {
					player.$throw(card, 1000);
					await player.lose({
						cards: [card],
						position: ui.cardPile,
						visible: true,
						insert_card: control === "牌堆顶",
					});
					game.log(player, "将", card, "置于了", `#y${control}`);
				}
				for (const current of game.filterPlayer()) {
					const currentEquipCount = current.countCards("e");
					const previousEquipCount = equipCount[current.playerid] || 0;
					if (currentEquipCount !== previousEquipCount) {
						await current.link(false);
						await current.turnOver(false);
					}
					equipCount[current.playerid] = currentEquipCount;
				}
			}
		},
	},
};

export const translate = {
	zhoubuyi: "周不疑",
	dcshiji: "十计",
	dcshiji_info: "一名角色的结束阶段，若其本回合未造成过伤害，你可以声明一种本轮未以此法声明过的普通锦囊牌，然后其可以将一张牌当你声明的牌使用（其不是此牌的合法目标）。",
	dcsilun: "四论",
	dcsilun_info: "准备阶段或当你受到伤害后，你可以摸四张牌，然后将四张牌依次置于场上或牌堆两端（对所有角色可见）。装备区牌数因此变化的角色复原其武将牌。",
	"#dcshiji1": "哼~区区十丈之城，何须丞相图画。",
	"#dcshiji2": "顽垒在前，可依不疑之计施为。",
	"#dcsilun1": "习守静之术，行务时之风。",
	"#dcsilun2": "纵笔瑞白雀，满座尽高朋。",
	"#zhoubuyi:die": "人心者，叵测也……",
};

export const characterTitle = {
	zhoubuyi: "幼有异才",
};

export const characterIntro = {
	zhoubuyi: "周不疑（192年—208年），字元直（或作“文直”），零陵重安（今湖南衡阳县）人，刘表别驾刘先的外甥，少有异才，聪明敏达，在十七岁时就著有文论四首。曹冲死后，曹操怀疑曹丕无法驾驭周不疑，于是派人杀了周不疑。",
};

export const rank = "ap";

export const rarity = "legend";
