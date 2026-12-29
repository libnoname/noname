import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	houzhaoning: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcwangzi", "dcherong"],
	},
};

export const skill = {
	//侯昭宁
	dcwangzi: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		round: 1,
		filter(event, player) {
			return event.player !== player && player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill, trigger.player),
					selectCard: [1, 5],
					position: "he",
					chooseonly: true,
					allowChooseAll: true,
					ai(card) {
						const target = get.event().getTrigger().player;
						if (get.attitude(get.player(), target) > 0) {
							return 7.5 - get.value(card);
						}
						return 0;
					},
				})
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.discard(cards);
			const gain = [];
			while (gain.length < cards.length) {
				const card = get.cardPile2(card => get.color(card) === "black" && !gain.includes(card), "random");
				if (card) {
					gain.push(card);
				} else {
					break;
				}
			}
			if (gain.length) {
				target.addTempSkill(`${event.name}_draw`, "phaseChange");
				game.broadcastAll(
					(name, translate) => {
						lib.translate[name] = translate;
					},
					`${event.name}_draw_${player.playerid}`,
					get.translation(event.name)
				);
				const next = target.gain(gain, "draw");
				next.gaintag.add(`${event.name}_draw_${player.playerid}`);
				await next;
			}
		},
		subSkill: {
			draw: {
				audio: "dcwangzi",
				forced: true,
				charlotte: true,
				onremove(player, skill) {
					const gaintag = player
						.getCards("h")
						.flatMap(card => card.gaintag.filter(tag => tag.startsWith(skill)))
						.unique();
					gaintag.forEach(tag => player.removeGaintag(tag));
				},
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return player.hasHistory("lose", evt => {
						return (
							(evt.relatedEvent || evt.getParent()) === event &&
							Object.values(evt.gaintag_map)
								.flat()
								.some(tag => tag.startsWith("dcwangzi_draw"))
						);
					});
				},
				async content(event, trigger, player) {
					const ids = [];
					player.checkHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) === trigger) {
							ids.addArray(
								Object.values(evt.gaintag_map)
									.flat()
									.reduce((list, tag) => (tag.startsWith(event.name) ? [tag.slice(event.name.length + 1), ...list] : list), [])
							);
						}
					});
					const targets = ids.map(id => (_status.connectMode ? lib.playerOL[id] : game.playerMap[id]));
					await game.doAsyncInOrder(targets, async target => game.asyncDraw([target, player]));
				},
			},
		},
	},
	dcherong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.choosePlayerCard(`和戎：请选择展示${get.translation(target)}一张手牌`, target, "h", true).forResult();
			if (result?.bool && result.cards?.length) {
				await player.showCards(result.cards, `${get.translation(target)}被展示的手牌`);
			} else {
				return;
			}
			if (!player.countCards("h")) {
				return;
			}
			const card1 = result.cards[0];
			const result2 = await player
				.chooseCard(`和戎：请选择一张手牌与其交换`, true, "h")
				.set("promptx", [[card1], [dialog => dialog.buttons.forEach(i => (i.style.opacity = 1)), "handle"]])
				.set("ai", card => {
					const { target, player, cardx } = get.event();
					const bool = get.type2(card) === get.type2(cardx);
					const att = get.attitude(player, target);
					if (att > 0 && bool) {
						return 8 - get.value(card);
					}
					if (att < 0 && !bool) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.set("cardx", card1)
				.set("target", target)
				.forResult();
			if (!result2.bool || !result2.cards?.length) {
				return;
			}
			const card2 = result2.cards[0];
			await player.swapHandcards(target, [card2], [card1]);
			if (get.type2(card1) === get.type2(card2)) {
				player.popup("洗具");
				player.addSkill(`${event.name}_defend`);
				await game.doAsyncInOrder(
					[player, target],
					async target => {
						const card = get.cardPile2(card => get.type(card) === "equip", "random");
						if (card) {
							await target.gain(card, "draw");
						}
					},
					() => 0
				);
			} else {
				player.popup("杯具");
				await player.discardPlayerCard(target, "he", true, 2);
				await target.damage();
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					const sgn = get.sgnAttitude(player, target);
					if (sgn > 0) {
						return sgn * (get.effect(target, { name: "draw" }, player, player) + get.effect(player, { name: "draw" }, player, player));
					} else if (sgn < 0) {
						return sgn * (get.effect(target, { name: "guohe_copy2" }, player, player) + get.damageEffect(target, player, player));
					}
					return 0;
				},
			},
		},
		subSkill: {
			defend: {
				audio: "dcherong",
				charlotte: true,
				forced: true,
				trigger: { player: "damageBegin4" },
				filter(event, player) {
					return event.num > 0;
				},
				logTarget: "player",
				mark: true,
				intro: {
					content: "防止你下次受到的伤害",
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.cancel();
				},
				ai: {
					filterDamage: true,
					//纯放屁！
					skillTagFilter(player, tag, arg) {
						if (tag === "filterDamage") {
							return true;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	houzhaoning: "侯昭宁",
	dcwangzi: "望资",
	dcwangzi_info: "每轮限一次，其他角色的出牌阶段开始时，你可弃置至多弃五张牌并令其从牌堆获得等量黑色牌，此阶段其使用这些牌后你与其各摸一张牌。",
	dcherong: "和戎",
	dcherong_info: "出牌阶段限一次，你可展示一名其他角色的一张手牌然后选择一张手牌与其交换，若这两张牌：1.类型相同，防止你下次受到的伤害，你与其从牌堆获得一张装备牌；2.类型不同，你弃置其两张牌，然后你对其造成1点伤害。",
	"#dcwangzi1": "妾有一吻，欲赏英雄。",
	"#dcwangzi2": "倾我所有，给君所需。",
	"#dcherong1": "君不听我言，欲使阖族尽悬刀否？",
	"#dcherong2": "我和而来，非为战往。",
	"#houzhaoning:die": "我欲牵白马出卢龙，此可得乎？",
};

export const characterTitle = {
	houzhaoning: "贤助抚外",
};

export const rank = "b";

export const rarity = "rare";
