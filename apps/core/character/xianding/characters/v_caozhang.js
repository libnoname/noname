import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_caozhang: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["dckuipan", "dcningpao"],
	},
};

export const skill = {
	//威曹彰
	dckuipan: {
		audio: 2,
		comboSkill: true,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object") {
					const evt = lib.skill.dcjianying.getLastUsed(player);
					if (evt?.card && get.type(evt.card) == "equip" && !evt.dckuipan && get.is.damageCard(card)) {
						return num + 10;
					}
				}
			},
		},
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!get.is.damageCard(event.card)) {
				return false;
			}
			const evt = lib.skill.dcjianying.getLastUsed(player, event);
			if (!evt || !evt.card || evt.dckuipan) {
				return false;
			}
			return get.type(evt.card) == "equip";
		},
		async content(event, trigger, player) {
			trigger.set(event.name, true);
			const targets = trigger.targets.sortBySeat();
			//新杀狗屎结算，无论是否选择失去体力都会摸牌
			const result = await player
				.chooseBool({
					prompt: `溃叛：你可令你与${get.translation(targets)}各失去1点体力`,
					ai: () => get.event().goon > 0,
					goon: targets.concat([player]).reduce((sum, target) => sum + get.effect(target, { name: "losehp" }, player, player), 0),
				})
				.forResult();
			if (result?.bool) {
				await game.doAsyncInOrder([player].concat(targets), async target => await target.loseHp());
			}
			if (player.isDamaged()) {
				await player.draw({ num: player.getDamagedHp() });
			}
			//狗屎新杀描述
			player
				.when({ player: "useCardAfter" })
				.filter(evt => evt == trigger)
				.step(async (_, trigger, player) => {
					let gains = game.filterPlayer(current => current.hasHistory("gain"));
					//新杀结算：疑似属性杀会变成普通杀使用
					const card = get.autoViewAs({ name: trigger.card.name }, "unsure"),
						name = card.name;
					const targets = trigger.targets.filter(target => target.isIn());
					if (!targets.length || !gains.length) return;
					const result =
						targets.length > 1
							? await player
									.chooseTarget({
										prompt: `溃叛：选择一名角色并令本回合获得过牌的角色选择是否视为对其使用【${get.translation(card)}】`,
										forced: true,
										filterTarget(card, player, target) {
											return get.event().targets?.includes(target);
										},
										targets,
										ai: target => get.effect(target, { name: get.event().namex }, get.player(), get.player()),
										namex: name,
									})
									.forResult()
							: { bool: true, targets };
					if (result?.bool && result.targets?.length) {
						const target = result.targets[0];
						player.logSkill(event.name, target);
						gains = gains.filter(i => i.canUse(card, target, false, false)).sortBySeat();
						if (!gains.length) return;
						await game.doAsyncInOrder(gains, async use => {
							if (!target.isIn()) return;
							const result2 = await use
								.chooseBool({
									prompt: `溃叛：是否对${get.translation(target)}视为使用【${get.translation(card)}】`,
									ai: () => get.event().goon > 0,
									goon: get.effect(target, { name: card.name }, use, use),
								})
								.forResult();
							if (result2?.bool && use.canUse(card, target, false, false)) {
								await use.useCard({ card, targets: [target], addCount: false });
							}
						});
					}
				});
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		subSkill: {
			mark: {
				init(player, skill) {
					const evt = lib.skill.dcjianying.getLastUsed(player);
					if (evt?.card && get.type(evt.card) == "equip" && !evt.dckuipan) {
						player.addTip(skill, "溃叛 可连击");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				charlotte: true,
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (get.type(trigger.card) === "equip" && !trigger.dckuipan) {
						player.addTip(event.name, "溃叛 可连击");
					} else {
						player.removeTip(event.name);
					}
				},
			},
		},
	},
	dcningpao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardDiscardable,
		selectCard: [1, 2],
		position: "he",
		check(card) {
			return 8 - get.value(card);
		},
		filterTarget: true,
		selectTarget: [1, Infinity],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await game.asyncDraw(targets.sortBySeat(), cards.length);
			player.addTempSkill(event.name + "_effect", { player: "phaseBegin" });
			player.markAuto(event.name + "_effect", targets);
		},
		ai: {
			order: 13,
			result: { target: 1 },
		},
		subSkill: {
			effect: {
				audio: "dcningpao",
				charlotte: true,
				onremove: true,
				intro: { content: "$每回合首次受到伤害时，你可以失去1点体力防止此伤害并再次发动〖凝袍〗" },
				trigger: { global: "damageBegin3" },
				filter(event, player) {
					return (
						player.getStorage("dcningpao_effect").includes(event.player) &&
						game
							.getGlobalHistory(
								"everything",
								evt => {
									return evt.name == "damage" && evt.player == event.player;
								},
								event
							)
							.indexOf(event) == 0
					);
				},
				check(event, player) {
					return player.getHp() > 1 && get.attitude(player, event.player) > 2;
				},
				logTarget: "player",
				prompt2: "失去1点体力防止此伤害，然后你可再次发动〖凝袍〗",
				async content(event, trigger, player) {
					await player.loseHp();
					trigger.cancel();
					const result = await player
						.chooseCardTarget({
							prompt: get.prompt(event.name),
							prompt2: "弃置至多两张牌并令任意名角色摸等量张牌",
							filterCard: lib.filter.cardDiscardable,
							selectCard: [1, 2],
							position: "he",
							selectTarget: [1, Infinity],
							ai1(card) {
								return 8 - get.value(card);
							},
							ai2(target) {
								return get.attitude(get.player(), target) > 0;
							},
						})
						.forResult();
					if (result?.bool && result.targets?.length && result.cards?.length) {
						const targets = result.targets.sortBySeat();
						await player.discard({ cards: result.cards });
						player.logSkill(event.name, targets);
						await game.asyncDraw(targets, result.cards.length);
						player.markAuto(event.name, targets);
					}
				},
			},
		},
	},
};

export const translate = {
	v_caozhang: "威曹彰",
	v_caozhang_prefix: "威",
	dckuipan: "溃叛",
	dckuipan_info: "连招技（装备牌 + 伤害牌），你可摸已损失体力值张牌，摸牌前你可令你与此牌的目标各流失1点体力。此牌结算完毕后，你选择此牌的其中一个目标角色并令所有本回合获得过牌的角色依次选择是否视为对其使用此牌（以此法使用的【杀】视为无属性）。",
	dcningpao: "凝袍",
	dcningpao_info: "出牌阶段限一次，你可以弃置至多两张牌并令任意名角色各摸等量张牌。直到你下回合开始，这些角色每回合首次受到伤害时，你可失去1点体力防止此伤害并可发动此技能。",
	"#dckuipan1": "恨酒不烈，恨贼不死，恨战不酣！",
	"#dckuipan2": "铁骑卷尘来，百里追亡如刈草！",
	"#dcningpao1": "吴子吮疽，飞将却水，未闻有驱饥卒死战者。",
	"#dcningpao2": "诸君同某涉瀚海，某当与诸君共勒石！",
	"#v_caozhang:die": "擒虎掣象之臂，终有力竭之时。",
};

export const characterTitle = {
	v_caozhang: "功武驰誉",
};

export const rank = "a";

export const rarity = "epic";
