import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olsbdinglun", "olsbjieli"],
	},
};

export const skill = {
	//谋郭嘉
	olsbdinglun: {
		audio: 2,
		derivation: ["olsbquxi"],
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget() {
			return [1, Math.ceil(game.countPlayer() / 2)];
		},
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			let num1 = 0,
				num2 = 0;
			game.filterPlayer().forEach(target => {
				const num = target.countCards("h");
				if (targets.includes(target)) {
					num1 += num;
				} else {
					num2 += num;
				}
			});
			if (num1 > num2) {
				player.popup("洗具");
				player.addSkill(`${event.name}_clear`);
				player.markAuto(`${event.name}_clear`, targets);
				await game.doAsyncInOrder(targets, async (target, index) => {
					await target.addAdditionalSkills(`${event.name}_${player.playerid}`, "olsbquxi");
					await target.draw();
				});
			} else {
				player.popup("杯具");
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					const targets = game.filterPlayer(i => get.attitude(player, i) > 0);
					let num1 = 0,
						num2 = 0;
					game.filterPlayer().forEach(i => {
						const num = i.countCards("h");
						if (targets.includes(i)) {
							num1 += num;
						} else {
							num2 += num;
						}
					});
					if (num1 > num2) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove: true,
				forceDie: true,
				forced: true,
				popup: false,
				trigger: {
					global: "die",
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (event.name == "die") {
						return player == event.player || player.getStorage("olsbdinglun_clear").includes(event.player);
					}
					return player.getStorage("olsbdinglun_clear").length > 0;
				},
				async content(event, trigger, player) {
					let targets = [];
					if (trigger.name == "die" && trigger.player !== player) {
						targets = [trigger.player];
					} else {
						targets = player.getStorage(event.name).slice();
					}
					await game.doAsyncInOrder(targets, async (target, index) => {
						player.unmarkAuto(event.name, target);
						await target.removeAdditionalSkills(`olsbdinglun_${player.playerid}`);
					});
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	olsbquxi: {
		audio: 2,
		enable: "phaseUse",
		list: [
			["guohe", "shan"],
			["shunshou", "tao"],
		],
		filter(event, player) {
			const list = get.info("olsbquxi").list;
			const storage = player.getStorage("olsbquxi_used");
			return list.some(arr => !storage.includes(arr[0]) && player.hasCard(arr[1], "hes") && event.filterCard(get.autoViewAs({ name: arr[0] }, "unsure"), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.info("olsbquxi").list.map(arr => ["trick", "", arr[0]]);
				return ui.create.dialog("趋袭", [list, "vcard"], "hidden");
			},
			filter(button) {
				const player = get.player();
				const name = get.info("olsbquxi").list.find(arr => arr[0] == button.link[2])[1];
				return (
					!player.getStorage("olsbquxi_used").includes(button.link[2]) &&
					player.hasCard(name, "hes") &&
					get
						.event()
						.getParent()
						.filterCard(get.autoViewAs({ name: button.link[2] }, "unsure"), player, get.event().getParent())
				);
			},
			check(button) {
				return get.player().getUseValue(get.autoViewAs({ name: button.link[2] }, "unsure"));
			},
			backup(links, player) {
				const name = get.info("olsbquxi").list.find(arr => arr[0] == links[0][2])[1];
				return {
					filterCard: { name: name },
					position: "hes",
					viewAs: {
						name: links[0][2],
					},
					log: false,
					check(card) {
						return 7 - get.value(card);
					},
					async precontent(event, trigger, player) {
						player.logSkill("olsbquxi");
						player.addTempSkill("olsbquxi_used", "phaseChange");
						player.markAuto("olsbquxi_used", event.result.card.name);
					},
				};
			},
			prompt(links, player) {
				const name = get.info("olsbquxi").list.find(arr => arr[0] == links[0][2])[1];
				return `将一张【${get.translation(name)}】当作【${get.translation(links[0][2])}】使用`;
			},
		},
		ai: {
			order: 8,
			result: {
				player: 1,
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已转化：$",
				},
			},
		},
	},
	olsbjieli: {
		audio: 2,
		round: 1,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.targets?.length == 1;
		},
		async cost(event, trigger, player) {
			const list = [`由你重新选择${get.translation(trigger.card)}的目标`, `观看一名其他角色的所有手牌，获得其中与${get.translation(trigger.card)}花色相同的牌`];
			const canChangeTarget = game.hasPlayer(target => trigger.player.canUse(trigger.card, target) && get.effect(target, trigger.card, trigger.player, player) > get.effect(trigger.target, trigger.card, trigger.player, player));
			if (!game.hasPlayer(target => target != player && target.countCards("h"))) {
				const result = await player.chooseBool(get.prompt(event.skill), list[0]).set("choice", canChangeTarget).forResult();
				if (result?.bool) {
					event.result = { bool: true, cost_data: 0 };
				}
			} else {
				let choice = 0;
				if (get.suit(trigger.card) != "none" && game.hasPlayer(target => get.attitude(player, target) < 0 && target.countCards("h") > 5)) {
					choice = 1;
				} else if (canChangeTarget) {
					choice = 0;
				} else {
					choice = 2;
				}
				const result = await player.chooseControl("cancel2").set("choiceList", list).set("prompt", get.prompt2(event.skill)).set("choice", choice).forResult();
				if (result?.control != "cancel2") {
					event.result = { bool: true, cost_data: result.index };
				}
			}
		},
		async content(event, trigger, player) {
			const { cost_data: index } = event;
			if (index == 0) {
				const next = player
					.chooseTarget(`解罹：为${get.translation(trigger.card)}重新指定目标`, true, (card, player, target) => {
						return get.event().getTrigger().player.canUse(card, target);
					})
					.set("_get_card", trigger.card)
					.set("ai", target => get.effect(target, get.event().getTrigger().card, get.event().getTrigger().player, get.player()));
				next.targetprompt2.add(target => {
					if (!target.isIn() || target != get.event().getTrigger().target) {
						return false;
					}
					return "原目标";
				});
				const result = await next.forResult();
				if (result?.targets?.length) {
					const { targets } = result;
					player.line(targets, "yellow");
					const evt = trigger.getParent();
					evt.targets.length = 0;
					evt.targets.addArray(targets);
					game.log(targets, "成为了", trigger.card, "的新目标");
				}
			} else {
				const result = await player
					.chooseTarget(`解罹：请选择要观看手牌的角色`, true, lib.filter.notMe)
					.set("ai", target => -get.attitude(get.player(), target) * target.countCards("h"))
					.forResult();
				if (result?.targets?.length) {
					const {
						targets: [target],
					} = result;
					player.line(target, "yellow");
					await player.viewHandcards(target);
					const cards = target.getGainableCards(player, "h", { suit: get.suit(trigger.card) });
					if (cards.length) {
						await player.gain(cards, target, "give", "bySelf");
					}
				}
			}
		},
	},
};

export const translate = {
	ol_sb_guojia: "OL谋郭嘉",
	ol_sb_guojia_prefix: "OL谋",
	olsbdinglun: "定论",
	olsbdinglun_info: `出牌阶段限一次，你可选择至多半数角色（向上取整），若这些角色的手牌数之和大于其他角色的手牌数之和，这些角色获得${get.poptip("olsbquxi")}至你下个准备阶段并摸一张牌。`,
	olsbquxi: "趋袭",
	olsbquxi_info: "出牌阶段各限一次，你的【闪】/【桃】可以当做【过河拆桥】/【顺手牵羊】使用。",
	olsbjieli: "解罹",
	olsbjieli_info: "每轮限一次，当你成为一张牌的唯一目标时，你可以选择一项：1.由你重新选择此牌的目标；2观看一名其他角色的所有手牌，获得其中与此牌花色相同的牌。",
};

export const characterTitle = {
	ol_sb_guojia: "纵才扬军",
};

export const rank = "a";
