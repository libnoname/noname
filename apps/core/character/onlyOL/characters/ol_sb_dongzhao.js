import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_dongzhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olsbshunji", "olsbyishi"],
	},
};

export const skill = {
	//谋董昭
	olsbshunji: {
		audio: 3,
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			return !player.getStorage("olsbshunji_used").includes(event.player) && event.player?.isIn();
		},
		logTarget: "player",
		check(event, player) {
			const target = event.player;
			if (target == player) {
				return true;
			}
			const att = get.attitude(player, target);
			const hs = player.getCards("he", card => !player.hasCard(cardx => cardx != card && get.name(cardx) == get.name(card) && !player.getStorage(`olsbshunji_damaged`).includes(get.name(card)), "he"));
			if (hs.length && att <= 0 && get.damageEffect(target, player, player) > 0) {
				return true;
			}
			if (att > 0 && player.hasCard(card => !hs.includes(card), "he")) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl("一张", "两张", "cancel2")
				.set("prompt", get.prompt2(event.skill, trigger.player))
				.set("ai", () => {
					const { resultx, att } = get.event();
					if (!resultx) {
						return "cancel2";
					}
					return att > 0 ? 1 : 0;
				})
				.set("att", get.attitude(player, trigger.player))
				.set("resultx", get.info(event.skill).check(trigger, player))
				.forResult();
			if (result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index + 1,
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: num,
			} = event;
			player.addTempSkill(`${event.name}_used`, "roundStart");
			player.markAuto(`${event.name}_used`, target);
			await player.draw(num);
			if (player == target) {
				return;
			}
			const damaged = player.getStorage(`${event.name}_damaged`);
			const hs = player.getCards("he", card => !damaged.includes(get.name(card), "he"));
			if (hs.length) {
				player.addGaintag(hs, `${event.name}_tag`);
			}
			const result = await player
				.chooseToGive(target, "he", true, num)
				.set("hs", hs)
				.set("custom", {
					add: {
						confirm(bool) {
							get.player().removeGaintag(`olsbshunji_tag`);
						},
					},
					replace: {},
				})
				.set("ai", card => {
					const { player, target, hs } = get.event();
					const att = get.attitude(player, target);
					if (att > 0) {
						if (hs.includes(card)) {
							return 0;
						}
						return get.value(card);
					} else {
						if (hs.includes(card)) {
							return 7.5 - get.value(card);
						}
						return 5 - get.value(card);
					}
				})
				.forResult();
			player.removeGaintag(`${event.name}_tag`);
			if (result?.bool && result.cards?.length) {
				const { cards } = result;
				const names = cards
					.filter(card => {
						const name = get.name(card);
						return !player.hasCard(i => get.name(i) == name, "he") && !damaged.includes(name);
					})
					.map(card => get.name(card))
					.toUniqued();
				if (names?.length) {
					player.markAuto(`${event.name}_damaged`, names);
					await target.damage();
				}
			}
		},
		subSkill: {
			used: {
				intro: {
					content: "本轮已触发：$",
				},
				charlotte: true,
				onremove: true,
			},
			tag: {
				name: "可伤害",
			},
		},
	},
	olsbyishi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard(card, player) {
			const { cards } = ui.selected;
			if (!cards?.length) {
				return true;
			}
			return !cards.some(cardx => get.suit(cardx) == get.suit(card));
		},
		filterOk() {
			const { cards } = ui.selected;
			if (cards?.length) {
				const player = get.player();
				const suits = player
					.getCards("h")
					.map(card => get.suit(card))
					.unique();
				return cards.map(card => get.suit(card)).unique().length == suits.length;
			}
			return false;
		},
		complexCard: true,
		selectCard: [1, Infinity],
		lose: false,
		discard: false,
		delay: false,
		check(card) {
			return get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			let discard = player.getCards("h", card => !cards.includes(card));
			if (discard.length) {
				await player.loseToDiscardpile(discard);
			}
			if (player.canMoveCard()) {
				const result = await player.moveCard(true).forResult();
				if (result?.card && !discard?.length) {
					const { card } = result;
					player.addTempSkill(`${event.name}_draw`, { player: "phaseBeginStart" });
					player.markAuto(`${event.name}_draw`, get.suit(card));
				}
			}
		},
		subSkill: {
			draw: {
				audio: "olsbyishi",
				charlotte: true,
				onremove: true,
				forced: true,
				intro: {
					content: "不因使用失去$牌后，摸一张牌",
				},
				trigger: {
					player: "loseAfter",
					global: ["loseAsyncAfter", "gainAfter", "addToExpansionAfter", "equipAfter", "addJudgeAfter"],
				},
				filter(event, player) {
					if (event.name.startsWith("lose")) {
						const evt = event.relatedEvent || event.getParent();
						if (evt.name == "useCard") {
							return false;
						}
					}
					const suits = player.getStorage("olsbyishi_draw");
					return event.getl?.(player)?.cards2?.some(card => suits.includes(get.suit(card)));
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					const suits = player
						.getCards("h")
						.map(card => get.suit(card))
						.unique();
					const num = player.needsToDiscard();
					if (player.canMoveCard(true) && num >= player.countCards("h") - suits.length) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ol_sb_dongzhao: "OL谋董昭",
	ol_sb_dongzhao_prefix: "OL谋",
	olsbshunji: "顺机",
	olsbshunji_info: "每轮每名角色限一次，当一名角色受到伤害后，你可摸至多两张牌，然后交给其等量张牌。若你因此失去了一个牌名的所有牌（每个牌名限一次），你对其造成1点伤害。",
	olsbyishi: "移势",
	olsbyishi_info: "出牌阶段限一次，你可保留手牌中每个花色各一张牌并展示，将其余牌置入弃牌堆，然后移动场上的一张牌。若你未因此失去手牌，直到你的下个回合开始，你不因使用而失去与移动牌花色相同的牌后，摸一张牌。",
	"#olsbshunji1": "人臣匡世，岂处今日之功而能久者？",
	"#olsbshunji2": "公复间之，可使两贼相持，坐待其弊。",
	"#olsbshunji3": "吾但顺时而行，自得其所成也。",
	"#olsbyishi1": "迎天子驾万乘，都许，使天下有归心。",
	"#olsbyishi2": "兴义兵诛暴乱，势过五伯，魏公之议复何虑哉？",
	"#ol_sb_dongzhao:die": "昔小吏得凭天阶而登志，足矣。",
};

export const characterTitle = {
	ol_sb_dongzhao: "天阶登志",
};

export const rank = "a";

export const rarity = "epic";
