import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_feiyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twshengxi", "twkuanji"],
		dieAudios: ["feiyi"],
	},
};

export const skill = {
	//费祎
	twshengxi: {
		audio: "shengxi_feiyi",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getHistory("useCard").length > 0 && player.getHistory("sourceDamage").length === 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([`###${get.prompt(event.skill)}###获得一张智囊并摸一张牌`, [get.zhinangs(), "vcard"]])
				.set("ai", card => (Math.random() + 0.5) * get.value({ name: card.link[2] }, _status.event.player))
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const card = get.cardPile2(card => card.name === event.cost_data[0][2]);
			if (card) {
				await player.gain({ cards: [card], animate: "gain2" });
			}
			await player.draw();
		},
		group: "twshengxi_zhunbei",
		subfrequent: ["zhunbei"],
		subSkill: {
			zhunbei: {
				audio: "shengxi_feiyi",
				trigger: { player: "phaseZhunbeiBegin" },
				frequent: true,
				prompt2: "从游戏外或牌堆中获得一张【调剂盐梅】",
				async content(event, trigger, player) {
					if (!_status.tiaojiyanmei_suits || _status.tiaojiyanmei_suits.length > 0) {
						if (!lib.inpile.includes("tiaojiyanmei")) {
							game.broadcastAll(() => {
								lib.inpile.add("tiaojiyanmei");
							});
						}
						if (!_status.tiaojiyanmei_suits) {
							_status.tiaojiyanmei_suits = lib.suit.slice(0);
						}
						await player.gain({ cards: [game.createCard2("tiaojiyanmei", _status.tiaojiyanmei_suits.randomRemove(), 6)], animate: "gain2" });
					} else {
						const card = get.cardPile2(card => card.name === "tiaojiyanmei");
						if (card) {
							await player.gain({ cards: [card], animate: "gain2" });
						}
					}
				},
			},
		},
	},
	twkuanji: {
		audio: "fyjianyu",
		trigger: {
			player: "loseAfter",
			global: ["cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		filter(event, player) {
			if (event.name != "cardsDiscard") {
				return event.getd(player, "cards2").length > 0;
			} else {
				if (event.cards.filterInD("d").length <= 0) {
					return false;
				}
				const evt = event.getParent();
				if (evt.name != "orderingDiscard") {
					return false;
				}
				const evtx = evt.relatedEvent || evt.getParent();
				if (evtx.player != player) {
					return false;
				}
				if (evtx.name == "useCard") {
					return false;
				}
				return player.hasHistory("lose", evtxx => {
					return evtx == (evtxx.relatedEvent || evtxx.getParent());
				});
			}
		},
		usable: 1,
		async cost(event, trigger, player) {
			const cards = trigger.name != "cardsDiscard" ? trigger.getd(player, "cards2") : trigger.cards.filterInD("d");
			const result = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), cards],
					filterTarget: lib.filter.notMe,
					ai1(button) {
						const player = get.player();
						if (
							game.hasPlayer(current => {
								return current != player && get.attitude(player, current) > 0;
							})
						) {
							return Math.abs(get.value(button.link, "raw")) + 1;
						}
						return -get.value(button.link, "raw");
					},
					ai2(target) {
						const player = get.player();
						return get.attitude(player, target) * get.value(ui.selected.buttons[0].link, target) * (target.hasSkillTag("nogain") ? 0.1 : 1);
					},
				})
				.forResult();
			event.result = {
				bool: result?.bool,
				targets: result?.targets,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(event.cost_data, "gain2");
		},
	},
	shengxi_feiyi: { audio: 2 },
};

export const translate = {
	tw_feiyi: "TW费祎",
	tw_feiyi_prefix: "TW",
	twshengxi: "生息",
	twshengxi_info: `①准备阶段，你可以获得一张${get.poptip("tiaojiyanmei")}。②结束阶段，若你本回合使用过牌且未造成伤害，则你可以获得一张${get.poptip("rule_zhinang")}并摸一张牌。`,
	twkuanji: "宽济",
	twkuanji_info: "每回合限一次。当你的牌不因使用而进入弃牌堆后，你可以令一名其他角色获得其中的一张牌。",
	"#shengxi_feiyi1": "利治小之宜，秉居静之理。",
	"#shengxi_feiyi2": "外却骆谷之师，内保宁缉之实。",
};

export const characterTitle = {
	tw_feiyi: "居中调解",
};

export const rank = "a";

export const rarity = "legend";
