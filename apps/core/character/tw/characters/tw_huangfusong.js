import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twtaoluan", "twshiji", "twzhengjun"],
		dieAudios: ["sp_huangfusong"],
	},
};

export const skill = {
	//海外皇甫嵩
	twtaoluan: {
		audio: "sptaoluan",
		trigger: {
			global: "judgeFixing",
		},
		usable: 1,
		filter(event, player) {
			return event.result && player.countDiscardableCards(player, "he", card => get.suit(card) == event.result.suit) > 0;
		},
		async cost(event, trigger, player) {
			const suit = trigger.result.suit;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill),
					prompt2: `你可以弃置一张${get.translation(suit)}牌以中止此判定。`,
					chooseonly: true,
					position: "he",
					ai(card) {
						if (get.event().goon) {
							return 6 - get.value(card);
						}
						return 0;
					},
					filterCard(card, player) {
						return get.suit(card) == get.event().suit;
					},
				})
				.set("suit", suit)
				.set("goon", trigger.result.judge * get.attitude(player, trigger.player) <= 0)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			let evt = trigger.getParent();
			if (evt.name === "phaseJudge") {
				evt.excluded = true;
			} else {
				const stopevt = ev => {
					ev.finish();
					ev._triggered = null;
				};
				stopevt(evt);
				if (evt.name.startsWith("pre_")) {
					stopevt(evt.getParent());
				}
				trigger.next = trigger.next.filter(next => next.name !== "judgeCallback");
				const evts = game.getGlobalHistory("cardMove", e => e.getParent(2) === evt);
				const cards = evts.flatMap(e => e.cards).filter(card => get.position(card, true) === "o");
				trigger.orderingCards.addArray(cards);
			}
		},
	},
	twshiji: {
		group: "twshiji_gain",
		audio: "spshiji",
		trigger: {
			player: ["phaseZhunbeiBegin"], //"damageEnd",
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			for (let suit of lib.suit.slice().randomSort()) {
				const card = get.cardPile(card => get.suit(card) == suit);
				if (card) {
					cards.push(card);
				}
				if (cards.length >= 2) {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "gain2" });
			}
			const result2 = await player
				.chooseToDiscard({
					prompt: `势击：你可以弃置一张牌，然后与弃置牌花色相同的牌于本回合内被展示后，你摸一张牌。`,
					position: "he",
					ai(card) {
						return 6 - get.value(card);
					},
				})
				.forResult();
			if (result2?.bool && result2?.cards?.length) {
				const skill = `${event.name}_draw`;
				player.addTempSkill(skill);
				player.markAuto(skill, get.suit(result2.cards[0]));
			}
		},
		subSkill: {
			draw: {
				audio: "twshiji",
				trigger: {
					global: "showCardsAfter",
				},
				onremove: true,
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.cards?.some(card => player.getStorage("twshiji_draw").includes(get.suit(card)));
				},
				async content(event, trigger, player) {
					const num = trigger.cards
						.map(card => get.suit(card))
						.unique()
						.filter(i => player.getStorage(event.name).includes(i)).length;
					await player.draw({ num });
				},
			},
			gain: {
				audio: "twshiji",
				getcard(event, player) {
					const { card } = event;
					if (get.name(card) != "huogong") {
						return [];
					}
					const evt = event.getParent(evt => evt.card == card && evt.name == "huogong" && evt.target == event.player, true);
					if (!evt) {
						return [];
					}
					const cards = evt.showResult?.cards;
					return cards?.filter(card => ["h", "e"].includes(get.position(card)) && get.owner(card) == evt.target && lib.filter.canBeDiscarded(card, player, evt.target));
				},
				trigger: {
					source: "damageSource",
				},
				prompt2(event, player) {
					return `是否弃置${get.translation(get.info("twshiji_gain").getcard(event, player))}？`;
				},
				filter(event, player) {
					if (!event.card) {
						return false;
					}
					return get.info("twshiji_gain").getcard(event, player)?.length;
				},
				check(event, player) {
					return get.attitude(player, event.player) < 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const cards = get.info("twshiji_gain").getcard(trigger, player);
					await event.targets[0].modedDiscard({ cards, discarder: player });
				},
			},
		},
	},
	twzhengjun: {
		audio: ["spzhengjun1.mp3", "spzhengjun2.mp3"],
		trigger: {
			global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const evt = event.relatedEvent || event.getParent();
			const evtx = event?.getl(player);
			return evtx?.hs?.length && !["useCard", "respond"].includes(evt?.name);
		},
		async cost(event, trigger, player) {
			const num = player.maxHp - player.countCards("h");
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill),
					controls: ["获得【火攻】", `摸${num >= 0 ? num : 0}张牌`, "cancel2"],
					ai() {
						const player = get.player();
						if (player.maxHp - player.countCards("h") > 2) {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				cost_data: result.index,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data == 0) {
				const card = get.cardPile(card => get.name(card) == "huogong");
				if (card) {
					await player.gain({ cards: [card], animate: "gain2" });
				} else {
					player.chat("牌喵？");
				}
			} else {
				const num = player.maxHp - player.countCards("h");
				if (num > 0) {
					await player.drawTo(player.maxHp);
				}
			}
			const check = evt => evt.getParent().name == event.name || (evt.getParent().name == "draw" && evt.getParent(2).name == event.name);
			if (player.getRoundHistory("gain", evt => check(evt) && evt.cards.length > 0).flatMap(evt => evt.cards).length >= 2) {
				player.tempBanSkill(event.name, "roundStart");
			}
		},
	},
};

export const translate = {
	tw_huangfusong_prefix: "TW",
	tw_huangfusong: "TW皇甫嵩",
	twtaoluan: "讨乱",
	twtaoluan_info: "每回合限一次，当一名角色的判定结果确认时，你可以弃置一张与判定结果花色相同的牌，然后终止导致此判定发生的上级事件。",
	twshiji: "势击",
	twshiji_info: "准备阶段，你从牌堆或弃牌堆中获得两张花色不同的牌，然后你可以弃置一张牌，与弃置牌花色相同的牌于本回合内被展示后，你摸一张牌。你使用【火攻】造成伤害后，可以弃置目标角色的展示牌。",
	twzhengjun: "整军",
	twzhengjun_info: "当你不因使用或打出失去手牌后，你可以选择一项：1.从牌堆或弃牌堆中获得一张【火攻】；2.将手牌补至体力上限。然后若你本轮因此技能获得的牌数不小于2，此技能本轮失效。",
};

export const characterTitle = {
	tw_huangfusong: "铁血柔肠",
};

export const rank = "am";

export const rarity = "epic";
