import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhoucang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mobilezhongyong"],
	},
};

export const skill = {
	mobilezhongyong: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (event.card.name != "sha" || !event.isPhaseUsing(player)) {
				return false;
			}
			const list = get.info("mobilezhongyong").getResponds(event);
			if (list.length) {
				return list.some(evt => evt.cards.someInD("od"));
			}
			return event.cards.someInD();
		},
		getResponds(event) {
			const list = [];
			for (const target of event.targets) {
				list.addArray(
					target.getHistory("useCard", evt => {
						return evt.card.name == "shan" && evt.respondTo?.[1] == event.card;
					})
				);
			}
			return list;
		},
		async cost(event, trigger, player) {
			const list = get.info(event.skill).getResponds(trigger);
			if (list.length) {
				const shans = list.map(evt => evt.cards.filterInD("od")).flat();
				const shas = trigger.cards.filterInD();
				const others = game.filterPlayer(current => current != player && !trigger.targets.includes(current));
				const result = await player
					.chooseButtonTarget({
						createDialog: [
							get.prompt(event.skill),
							[
								[
									[
										"gain",
										(() => {
											let str = `获得${get.translation(shans)}`;
											if (shas.length && others.length) {
												str += `，然后可以令另一名其他角色获得${get.translation(shas)}`;
											}
											return str;
										})(),
									],
									["give", `令另一名其他角色获得${get.translation(shans)}，然后你于本回合内使用【杀】的次数上限+1且下一张【杀】的伤害值基数+1`],
								],
								"tdnodes",
							],
						],
						filterButton(button) {
							if (button.link == "give") {
								return get.event().others.length;
							}
							return true;
						},
						filterTarget(card, player, target) {
							return get.event().others.includes(target);
						},
						selectTarget() {
							if (ui.selected.buttons.length) {
								const link = ui.selected.buttons[0].link;
								if (link == "give") {
									return 1;
								}
								return 0;
							}
							return 0;
						},
						filterOk() {
							if (ui.selected.buttons.length) {
								const link = ui.selected.buttons[0].link;
								if (link == "give") {
									return ui.selected.targets.length == 1;
								}
								return true;
							}
							return false;
						},
						ai1(button) {
							const { player, shans, others } = get.event();
							const { link } = button;
							if (
								link == "give" &&
								others.some(current => get.attitude(player, current) > 0) &&
								player.countCards("hs", card => {
									return get.name(card) == "sha" && player.hasValueTarget(card);
								}) > player.getCardUsable({ name: "sha" })
							) {
								return 10;
							}
							if (link == "gain" && get.value(shans, player) > 0) {
								return 9;
							}
							return 0;
						},
						ai2(target) {
							if (ui.selected.buttons[0].link != "give") {
								return 1;
							}
							const player = get.player(),
								att = get.attitude(player, target);
							if (att <= 0) {
								return att;
							}
							if (target.hasSkillTag("nogain")) {
								return att / 10;
							}
							if (!target.hasSha()) {
								return 2 * att;
							}
							return att;
						},
						shans,
						others,
					})
					.forResult();
				event.result = {
					bool: result?.bool,
					targets: result?.targets,
					cost_data: result?.links,
				};
			} else {
				const cards = trigger.cards.filterInD();
				event.result = await player
					.chooseBool(get.prompt(event.skill), `获得${get.translation(cards)}`)
					.set("choice", get.value(cards, player) > 0)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const list = get.info(event.name).getResponds(trigger);
			if (list.length) {
				const {
					targets,
					cost_data: [choice],
				} = event;
				const shans = list.map(evt => evt.cards.filterInD("od")).flat();
				if (choice == "gain") {
					player.addTempSkill(event.name + "_buff");
					const next = player.gain(shans, "gain2");
					next.gaintag.add(event.name + "_buff");
					await next;
					const shas = trigger.cards.filterInD();
					const others = game.filterPlayer(current => current != player && !trigger.targets.includes(current));
					if (shas.length && others.length) {
						const result = await player
							.chooseTarget(`是否令一名其他角色获得${get.translation(shas)}？`, (card, player, target) => {
								return get.event().others.includes(target);
							})
							.set("ai", target => {
								const player = get.player(),
									att = get.attitude(player, target);
								if (att <= 0) {
									return att;
								}
								if (target.hasSkillTag("nogain")) {
									return att / 10;
								}
								if (!target.hasSha()) {
									return 2 * att;
								}
								return att;
							})
							.set("others", others)
							.forResult();
						if (result?.targets?.length) {
							const [target] = result.targets;
							player.line(target, "green");
							await target.gain(shas, "gain2");
						}
					}
				} else if (choice == "give") {
					const [target] = targets;
					await target.gain(shans, "gain2");
					const effect = event.name + "_effect";
					player.storage[effect] ??= [0, 0];
					player.storage[effect][0] += 1;
					player.storage[effect][1] += 1;
					player.addTempSkill(effect);
					player.markSkill(effect);
				}
			} else {
				const cards = trigger.cards.filterInD();
				if (cards.length) {
					player.addTempSkill(event.name + "_buff");
					const next = player.gain(cards, "gain2");
					next.gaintag.add(event.name + "_buff");
					await next;
				}
			}
		},
		subSkill: {
			buff: {
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("mobilezhongyong_buff")) {
							return false;
						}
					},
				},
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha" && typeof player.storage.mobilezhongyong_effect?.[0] == "number") {
							return num + player.storage.mobilezhongyong_effect?.[0];
						}
					},
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.card.name == "sha";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const skillName = event.name;
					if (typeof player.storage[skillName]?.[1] == "number") {
						trigger.baseDamage += player.storage[skillName][1];
					}
					player.storage[skillName] = [player.storage[skillName]?.[0] ?? 0, 0];
					player.markSkill(skillName);
				},
				intro: {
					markcount: () => 0,
					content(storage, player) {
						let str = "";
						if (typeof storage[0] == "number" && storage[0] > 0) {
							str += `<li>本回合使用【杀】的次数上限+${storage[0]}`;
						}
						if (typeof storage[1] == "number" && storage[1] > 0) {
							str += `<br><li>下一张【杀】的伤害基数+${storage[1]}`;
						}
						return str;
					},
				},
			},
		},
	},
};

export const translate = {
	xin_zhoucang: "手杀界周仓",
	xin_zhoucang_prefix: "手杀界",
	mobilezhongyong: "忠勇",
	mobilezhongyong_info: "当你于出牌阶段内使用的【杀】结算结束后，若没有目标角色使用【闪】响应过此【杀】，则你可获得此【杀】；否则你可选择一项：①获得目标角色使用的【闪】，然后可将此【杀】交给另一名其他角色。②将目标角色使用的【闪】交给另一名其他角色，然后你本回合使用【杀】的次数上限+1且下一张【杀】的伤害值基数+1。（你不能使用本回合因执行此技能的效果得到的牌）。",
	"#mobilezhongyong1": "关将军，接刀！",
	"#mobilezhongyong2": "青龙三停刀，斩敌万千条！",
	"#xin_zhoucang:die": "九泉之下，仓陪将军再走一遭……",
};

export const characterTitle = {
	xin_zhoucang: "披肝沥胆",
};

export const rank = "am";

export const rarity = "epic";
