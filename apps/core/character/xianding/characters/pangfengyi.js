import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pangfengyi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcyitong", "dcpeiniang"],
	},
};

export const skill = {
	//庞凤衣
	dcyitong: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "cardsDiscardAfter"],
			player: "enterGame",
		},
		filter(event, player, name) {
			const suits = player.getStorage("dcyitong");
			if (name === "phaseBefore" || name === "enterGame") {
				return suits.length < 4 && (event.name !== "phase" || game.phaseNumber === 0);
			}
			return suits.some(suit => {
				if (!event.getd?.().some(card => get.suit(card, false) === suit)) {
					return false;
				}
				return (
					game
						.getGlobalHistory("cardMove", evt => {
							if (evt.name !== "cardsDiscard") {
								return false;
							}
							const evtx = evt.getParent();
							if (evtx.name !== "orderingDiscard") {
								return false;
							}
							const evt2 = evtx.relatedEvent || evtx.getParent();
							if (evt2.name !== "useCard") {
								return false;
							}
							return evt.getd?.()?.some(card => get.suit(card, false) === suit);
						})
						.indexOf(event) === 0
				);
			});
		},
		forced: true,
		async content(event, trigger, player) {
			const name = event.triggername;
			const storage = player.getStorage("dcyitong");
			const suits = lib.suit
				.filter(suit => {
					if (name === "phaseBefore" || name === "enterGame") {
						return !storage.includes(suit);
					}
					if (!storage.includes(suit) || !trigger.getd?.().some(card => get.suit(card, false) === suit)) {
						return false;
					}
					return (
						game
							.getGlobalHistory("everything", evt => {
								if (evt.name !== "cardsDiscard") {
									return false;
								}
								const evtx = evt.getParent();
								if (evtx.name !== "orderingDiscard") {
									return false;
								}
								const evt2 = evtx.relatedEvent || evtx.getParent();
								if (evt2.name !== "useCard") {
									return false;
								}
								return evt.getd?.()?.some(card => get.suit(card, false) === suit);
							})
							.indexOf(trigger) === 0
					);
				})
				.reverse();
			if (name === "phaseBefore" || name === "enterGame") {
				const result =
					suits.length > 1
						? await player
								.chooseControl(suits)
								.set("ai", () => {
									return get.event().controls.randomGet();
								})
								.set("prompt", "异瞳：请记录一个花色")
								.forResult()
						: { control: suits[0] };
				const suit = result.control;
				if (suit) {
					player.markAuto("dcyitong", [suit]);
					player.addTip("dcyitong", get.translation("dcyitong") + player.getStorage("dcyitong").reduce((str, suit) => str + get.translation(suit), ""));
				}
			} else {
				const gains = [];
				for (const suitx of suits) {
					for (const suit of lib.suit.slice().reverse()) {
						if (suitx === suit) {
							continue;
						}
						const card = get.cardPile(card => get.suit(card) === suit && !gains.includes(card));
						if (card) {
							gains.push(card);
						}
					}
				}
				if (gains.length) {
					await player.gain(gains, "gain2");
				}
			}
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		intro: { content: "已记录$花色" },
	},
	dcpeiniang: {
		audio: 2,
		mod: {
			cardUsable(card) {
				if (card?.storage?.dcpeiniang) {
					return Infinity;
				}
			},
		},
		locked: false,
		enable: "chooseToUse",
		filterCard(card, player) {
			return player.getStorage("dcyitong").includes(get.suit(card));
		},
		viewAsFilter(player) {
			return player.hasCards("hes", card => player.getStorage("dcyitong").includes(get.suit(card)));
		},
		viewAs: {
			name: "jiu",
			storage: { dcpeiniang: true },
		},
		prompt() {
			const player = get.player();
			return `将${player.getStorage("dcyitong").reduce((str, suit) => str + get.translation(suit), "")}牌当作【酒】使用`;
		},
		check(card, player) {
			return 0 + lib.skill.oljiuchi?.check?.(card, player);
		},
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
		},
		position: "hes",
		group: ["dcpeiniang_dying"],
		subSkill: {
			dying: {
				trigger: {
					global: "dying",
				},
				filter(event, player) {
					return event.player !== player;
				},
				direct: true,
				async content(event, trigger, player) {
					await player.chooseToUse({
						prompt: `醅酿：是否对${get.translation(trigger.player)}使用一张酒？`,
						prompt2: `当前体力：${trigger.player.hp}`,
						filterCard(card, player) {
							return get.name(card) === "jiu";
						},
						filterTarget(card, player, target) {
							if (target !== _status.event.dying) {
								return false;
							}
							if (!card) {
								return false;
							}
							const info = get.info(card);
							if (!info.singleCard || ui.selected.targets.length === 0) {
								let mod = game.checkMod(card, player, target, "unchanged", "playerEnabled", player);
								if (mod === false) {
									return false;
								}
								mod = game.checkMod(card, player, target, "unchanged", "targetEnabled", target);
								if (mod !== "unchanged") {
									return mod ?? false;
								}
							}
							return true;
						},
						ai1(card) {
							if (typeof card === "string") {
								const info = get.info(card);
								if (info.ai && info.ai.order) {
									if (typeof info.ai.order === "number") {
										return info.ai.order;
									} else if (typeof info.ai.order === "function") {
										return info.ai.order();
									}
								}
							}
							return 1;
						},
						ai2(target) {
							const effect_use = get.effect_use(target);
							if (effect_use <= 0) {
								return effect_use;
							}
							return get.effect(target);
						},
						dying: trigger.player,
					});
				},
			},
		},
		ai: {
			combo: "dcyitong",
		},
	},
};

export const translate = {
	pangfengyi: "庞凤衣",
	dcyitong: "异瞳",
	dcyitong_info: `锁定技。①游戏开始时，你记录一个花色。②每回合〖异瞳①〗记录花色的牌首次因使用而进入弃牌堆后，你从牌堆或弃牌堆获得与此花色不同的牌各一张。`,
	dcpeiniang: "醅酿",
	dcpeiniang_info: `①你可以将${get.poptip("dcyitong")}记录花色的牌当作【酒】使用（无任何次数限制）。②其他角色进入濒死状态时，你可以对其使用【酒】（回复效果）。`,
	"#dcyitong1": "清风与明月，皆入我眸中。",
	"#dcyitong2": "原来，荷包里藏了好东西呀。",
	"#dcpeiniang1": "今日以酒会友，不醉不归！",
	"#dcpeiniang2": "来半斤牛肉，再酿一壶好酒！",
	"#pangfengyi:die": "我为这大火，再添一坛烈酒如何！",
};

export const characterTitle = {
	pangfengyi: "瞳悉万机",
};

export const characterIntro = {
	pangfengyi: "游卡桌游虚构人物，设定为庞统之女。",
};

export const rank = "b";

export const rarity = "rare";
