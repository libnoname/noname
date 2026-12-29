import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["olsbhongtu", "olsbqiwu"],
		dieAudios: ["3"],
	},
};

export const skill = {
	//谋庞统
	olsbhongtu: {
		audio: 6,
		trigger: {
			global: "phaseAnyEnd",
		},
		filter(event, player) {
			let count = 0;
			player.checkHistory("gain", evt => {
				if (evt.getParent(event.name) !== event) {
					return;
				}
				count += evt.cards.length;
			});
			return count >= 2;
		},
		derivation: ["nzry_feijun", "qianxi"],
		check(event, player) {
			if (
				game.hasPlayer(current => {
					return current !== player && get.attitude(player, current) > 0;
				})
			) {
				return true;
			}
			const eff = get.damageEffect(player, player, player, "fire");
			if (
				game.hasPlayer(current => {
					return (
						get.damageEffect(current, player, player, "fire") > eff &&
						player.countCards("h", card => {
							return !current.hasUseTarget(card);
						}) >=
							2 + (player.getHp() > 1)
					);
				})
			) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			await player.draw(3);
			if (player.countCards("h") < 3 || !game.hasPlayer(current => player != current)) {
				return;
			}
			let result = await player
				.chooseCardTarget({
					prompt: "鸿图：请展示三张手牌并选择一名角色",
					prompt2: "你选择的角色须选择是否使用其中的一张牌，并令你随机弃置其中的另一张牌",
					position: "h",
					filterCard: true,
					selectCard: 3,
					filterTarget: lib.filter.notMe,
					forced: true,
					hasFriend: game.hasPlayer(current => {
						return current !== player && get.attitude(player, current) > 0;
					}),
					ai1(card) {
						const player = get.player(),
							val = player.getUseValue(card);
						if (get.event().hasFriend) {
							if (
								ui.selected.cards.some(cardx => {
									return player.getUseValue(cardx) > 5;
								})
							) {
								return -val - get.value(card);
							}
							return val - 5;
						}
						if (
							game.hasPlayer(current => {
								return get.attitude(get.player(), current) < 0 && !current.hasUseTarget(card);
							})
						) {
							return 100 - val;
						}
						return -val;
					},
					ai2(target) {
						const att = get.attitude(get.player(), target);
						if (!ui.selected.cards.length) {
							return 0;
						}
						if (ui.selected.cards.every(card => !target.hasUseTarget(card))) {
							return 10 * (get.damageEffect(target, player, player, "fire") - get.damageEffect(player, player, player, "fire"));
						}
						return Math.max(...ui.selected.cards.map(card => target.getUseValue(card) * att));
					},
				})
				.forResult();
			if (!result?.cards?.length || !result.targets?.length) {
				return;
			}
			const {
				targets: [target],
				cards,
			} = result;
			player.line(target, "green");
			await player.showCards(cards, `${get.translation(player)}对${get.translation(target)}发动了【鸿图】`);
			const numbers = cards.map(card => get.number(card, player)).toUniqued();
			const min = Math.min(...numbers);
			const max = Math.max(...numbers);
			result = await target
				.chooseButton([
					`鸿图：是否使用${get.translation(player)}展示的其中一张牌？`,
					[
						cards.map(card => [
							card,
							(() => {
								const num = get.number(card, player);
								if (
									cards.every(cardx => {
										return cardx === card || get.number(cardx) < num;
									})
								) {
									return get.translation("nzry_feijun");
								} else if (
									cards.every(cardx => {
										return cardx === card || get.number(cardx) > num;
									})
								) {
									return "手牌上限";
								} else if (num != min && num != max) {
									return get.translation("qianxi");
								} else {
									return "";
								}
							})(),
						]),
						(item, type, position, noclick, node) => {
							node = ui.create.buttonPresets.card(item[0], type, position, noclick);
							game.createButtonCardsetion(item[1], node);
							return node;
						},
					],
				])
				.set("filterButton", button => {
					const player = get.player(),
						card = button.link;
					const cardx = get.autoViewAs(
						{
							name: get.name(card),
							nature: get.nature(card),
						},
						[card]
					);
					return player.hasUseTarget(cardx, null, false);
				})
				.set("ai", button => {
					return get.player().getUseValue(button.link);
				})
				.forResult();
			if (!result?.links?.length) {
				for (const current of [target, player]) {
					if (!current.isIn()) {
						continue;
					}
					player.line(current, "fire");
					await current.damage("fire");
				}
			} else {
				const {
					links: [card],
				} = result;
				cards.remove(card);
				const cardx = get.autoViewAs(
					{
						name: get.name(card),
						nature: get.nature(card),
					},
					[card]
				);
				const next = target.chooseUseTarget(cardx, [card], true, false);
				if (card.name === cardx.name && get.is.sameNature(card, cardx, true)) {
					next.set("viewAs", false);
				}
				await next;
				const restCards = cards.filter(card => {
					return get.owner(card) === player && get.position(card) === "h" && lib.filter.cardDiscardable(card, player, "olsbhongtu");
				});
				if (restCards.length) {
					await player.discard(restCards.randomGet());
				}
				const num = get.number(card, player);
				let skill = null;
				if (
					cards.every(cardx => {
						if (cardx === card) {
							return true;
						}
						return get.number(cardx) < num;
					})
				) {
					skill = "nzry_feijun";
				} else if (
					cards.every(cardx => {
						if (cardx === card) {
							return true;
						}
						return get.number(cardx) > num;
					})
				) {
					target.addSkill("olsbhongtu_limit");
					if (!target.storage.olsbhongtu_limit) {
						target.storage.olsbhongtu_limit = [0, 0];
					}
					target.storage.olsbhongtu_limit[0] += 2;
					target.markSkill("olsbhongtu_limit");
				} else if (num != min && num != max) {
					skill = "qianxi";
				}
				if (skill) {
					let skillName = `olsbhongtu_${player.playerid}`;
					await target.addAdditionalSkills(skillName, [skill], true);
					delete target.storage.olsbhongtu_phased;
					target.when({ player: "phaseBegin" }).step(async () => {
						target.storage.olsbhongtu_phased = true;
					});
					target
						.when({ player: "phaseEnd" }, false)
						.filter(() => {
							return target.storage.olsbhongtu_phased;
						})
						.assign({
							firstDo: true,
							priority: Infinity,
						})
						.step(async () => {
							delete target.storage.olsbhongtu_phased;
							target.removeAdditionalSkills(skillName);
						})
						.finish();
				}
			}
		},
		subSkill: {
			limit: {
				markimage: "image/card/handcard.png",
				intro: {
					content(storage, player) {
						return "手牌上限+" + storage[0];
					},
				},
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.storage.olsbhongtu_limit[0];
					},
				},
				trigger: { player: "phaseEnd" },
				silent: true,
				lastDo: true,
				async content(event, trigger, player) {
					const skillName = event.name;
					player.storage[skillName] = [player.storage[skillName][1], 0];
					if (!player.storage[skillName][0]) {
						player.removeSkill(skillName);
					}
				},
			},
		},
	},
	olsbqiwu: {
		audio: 6,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (!event.source) {
				return false;
			}
			if (event.source !== player && !event.source.inRangeOf(player)) {
				return false;
			}
			return (
				game
					.getGlobalHistory(
						"everything",
						evt => {
							return evt.name == "damage" && evt.player == player;
						},
						event
					)
					.indexOf(event) === 0
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill), `你可以弃置一张红色牌，防止${get.translation(trigger.source)}对你造成的${trigger.num}点伤害。`, "chooseonly", { color: "red" }, "he")
				.set("ai", card => {
					if (get.event().goon) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set("goon", get.damageEffect(player, trigger.source, player) < 0)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			trigger.cancel();
		},
	},
};

export const translate = {
	ol_sb_pangtong: "OL谋庞统",
	ol_sb_pangtong_prefix: "OL谋",
	olsbhongtu: "鸿图",
	olsbhongtu_info: `一名角色的阶段结束时，若你于此阶段得到过至少两张牌，你可以摸三张牌，展示三张手牌，令一名其他角色选择是否使用其中一张牌并令你随机弃置其中另一张牌。若使用牌的点数于三张牌中满足以下条件，其获得如下技能或效果直到其下一个回合的回合结束：唯一最大，其获得${get.poptip("nzry_feijun")}；不为最大且不为最小，其获得${get.poptip("qianxi")}；唯一最小，其手牌上限+2。若其未以此法使用牌，你对其与你各造成1点火焰伤害。`,
	olsbqiwu: "栖梧",
	olsbqiwu_info: "当你每回合首次受到伤害时，若伤害来源为你或在你的攻击范围内，你可以弃置一张红色牌，防止此伤害。",
	"#olsbhongtu1": "当下春风正好，君可扶摇而上。",
	"#olsbhongtu2": "得卧龙凤雏相助，主公大业可成。",
	"#olsbhongtu3": "我有一计，管教刘璋拱手来降。",
	"#olsbhongtu4": "我有一计，可定千里蜀川。",
	"#olsbhongtu5": "我有一计，可使主公大展鸿图。",
	"#olsbhongtu6": "我有一计，请诸位倾耳静听。",
	"#olsbqiwu1": "哎~没打着~",
	"#olsbqiwu2": "除了飞来的暗箭，无物可伤我。",
	"#olsbqiwu3": "凤栖梧桐，不为虫蚁所伤。",
	"#olsbqiwu4": "既有冲天之心，何惧风霜之寒。",
	"#olsbqiwu5": "食腐鼠之狸，安敢觊觎枝上之凤？",
	"#olsbqiwu6": "坐高处观月，远虫鸣之扰。",
	"#ol_sb_pangtong1:die": "未与孔明把酒锦官城，恨也，恨也……",
	"#ol_sb_pangtong2:die": "卧龙凤雏，只可得其一……",
	"#ol_sb_pangtong3:die": "主公大业未成，统如何瞑目……",
};

export const characterTitle = {
	ol_sb_pangtong: "定鼎巴蜀",
};

export const rank = "a";

export const rarity = "legend";
