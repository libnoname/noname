import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhangchangpu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["spdifei", "spyanjiao"],
	},
};

export const skill = {
	//张昌蒲
	spdifei: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const next = player.chooseToDiscard({
				prompt: "抵诽：弃置一张手牌或摸一张牌",
				position: "h",
				ai(card) {
					return -get.value(card);
				},
			});
			if (trigger.card) {
				const suit = get.suit(trigger.card, false);
				if (suit != null && lib.suit.includes(suit)) {
					next.set("suit", suit);
					next.set("prompt2", `然后若没有${get.translation(suit)}手牌则回复1点体力`);
					next.set("ai", card => {
						const player = get.player();
						const suit = get.event().suit;
						if (player.hasCard(cardx => cardx !== card && get.suit(cardx) === suit, "h")) {
							return 0;
						}
						if (get.name(card) !== "tao" && ((get.position(card) === "h" && get.suit(card) === suit) || player.hp === 1)) {
							return 8 - get.value(card);
						}
						return 5 - get.value(card);
					});
				}
			}
			const result = await next.forResult();
			if (!result.bool) {
				await player.draw();
			}
			await player.showHandcards();
			if (trigger.card) {
				const suit = get.suit(trigger.card, false);
				if ((suit != null && !lib.suit.includes(suit)) || !player.hasCards("h", { suit })) {
					await player.recover();
				}
			}
		},
	},
	spyanjiao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list = get.addNewRowList(player.getCards("h"), "suit", player);
				const dialog = ui.create.dialog();
				dialog.add([
					[[`###严教###<div class="text center">${get.translation("spyanjiao", "info")}</div>`], "addNewRow"],
					[
						dialog => {
							dialog.classList.add("fullheight");
							dialog.forcebutton = false;
							dialog._scrollset = false;
						},
						"handle",
					],
					list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
				]);
				return dialog;
			},
			filter(button, player) {
				return button.links.length;
			},
			check(button) {
				const player = get.player();
				let map = {};
				let hs = player.getCards("h");
				let min = Infinity;
				let min_suit = null;
				for (const card of hs) {
					const suit = get.suit(card, player);
					if (!map[suit]) {
						map[suit] = 0;
					}
					map[suit] += get.value(card);
				}
				for (const suit in map) {
					if (map[suit] < min) {
						min = map[suit];
						min_suit = suit;
					}
				}
				if (get.suit(button.links[0], player) === min_suit) {
					return 1;
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "spyanjiao",
					filterCard: { suit: links[0] },
					selectCard: -1,
					position: "h",
					filterTarget: lib.filter.notMe,
					discard: false,
					lose: false,
					delay: false,
					async content(event, trigger, player) {
						const { cards, target } = event;
						player.addSkill("spyanjiao_draw");
						player.addMark("spyanjiao_draw", cards.length, false);
						await player.give(cards, target);
						await target.damage("nocard");
					},
					ai: {
						result: {
							target(player, target) {
								if (!ui.selected.cards.length) {
									return 0;
								}
								const val = get.value(ui.selected.cards, target);
								if (val < 0) {
									return val + get.damageEffect(target, player, target);
								}
								if (val > 5 || get.value(ui.selected.cards, player) > 5) {
									return 0;
								}
								return get.damageEffect(target, player, target);
							},
						},
					},
				};
			},
			prompt: () => "请选择【严教】的目标",
		},
		subSkill: {
			draw: {
				audio: "spyanjiao",
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseBegin" },
				forced: true,
				async content(event, trigger, player) {
					const num = player.countMark(event.name);
					player.removeSkill(event.name);
					await player.draw(num);
				},
				mark: true,
				intro: { content: "下回合开始时摸#张牌" },
			},
			backup: { audio: "spyanjiao" },
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	sp_zhangchangpu_prefix: "手杀",
	sp_zhangchangpu: "手杀张昌蒲",
	spdifei: "抵诽",
	spdifei_info: "锁定技，每回合限一次，当你受到伤害后，你摸一张牌或弃置一张手牌，然后展示所有手牌。若此伤害的渠道为没有花色的牌或你的手牌中没有与此牌花色相同的牌，则你回复1点体力。",
	spyanjiao: "严教",
	spyanjiao_info: "出牌阶段限一次。你可以将手牌中一种花色的所有牌交给一名其他角色，对其造成1点伤害。然后你于自己的下回合开始时摸等量的牌。",
	"#spdifei1": "称病不见，待其自露马脚。",
	"#spdifei2": "孙氏之诽，伤不到我分毫。",
	"#spyanjiao1": "此篇未记，会儿便不可嬉戏。",
	"#spyanjiao2": "母亲虽严，却皆为汝好。",
	"#sp_zhangchangpu:die": "钟氏门楣，待我儿光耀……",
};

export const characterTitle = {
	sp_zhangchangpu: "厉色严教",
};

export const rank = "bm";

export const rarity = "junk";
