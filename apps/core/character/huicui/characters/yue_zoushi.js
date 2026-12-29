import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_zoushi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcyunzheng", "dchuoxin"],
		names: "邹|null",
	},
};

export const skill = {
	//乐邹氏
	dcyunzheng: {
		audio: 2,
		init() {
			game.addGlobalSkill("dcyunzheng_global");
		},
		onremove() {
			if (!game.hasPlayer(i => i.hasSkill("dcyunzheng", null, null, false), true)) {
				game.removeGlobalSkill("dcyunzheng_global");
			}
		},
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			player.addGaintag(cards, "eternal_dcyunzheng_tag");
		},
		mod: {
			ignoredHandcard(card) {
				if (card.hasGaintag("eternal_dcyunzheng_tag")) {
					return true;
				}
			},
			cardDiscardable(card, _, name) {
				if (name == "phaseDiscard" && card.hasGaintag("eternal_dcyunzheng_tag")) {
					return false;
				}
			},
		},
		group: "dcyunzheng_fengyin",
		subSkill: {
			fengyin: {
				audio: "dcyunzheng",
				trigger: {
					global: ["phaseBefore", "loseAfter", "loseAsyncAfter", "gainAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
					player: ["dchuoxin_update", "enterGame"],
				},
				filter(event, player) {
					if (
						["lose", "loseAsync", "equip", "addJudge", "addToExpansion"].includes(event.name) &&
						!game.hasPlayer(target => {
							const evt = event.getl(target);
							return evt && (evt.hs || []).length;
						})
					) {
						return false;
					}
					return game.hasPlayer(target => {
						if (player === target) {
							return false;
						}
						return target.hasCard(card => card.hasGaintag("eternal_dcyunzheng_tag"), "h") == !target.hasSkill("dcyunzheng_block");
					});
				},
				logTarget(event, player) {
					return game
						.filterPlayer(target => {
							if (player === target) {
								return false;
							}
							return target.hasCard(card => card.hasGaintag("eternal_dcyunzheng_tag"), "h") == !target.hasSkill("dcyunzheng_block");
						})
						.sortBySeat();
				},
				forced: true,
				async content(event, trigger, player) {
					const targets = game
						.filterPlayer(target => {
							if (player === target) {
								return false;
							}
							return target.hasCard(card => card.hasGaintag("eternal_dcyunzheng_tag"), "h") == !target.hasSkill("dcyunzheng_block");
						})
						.sortBySeat();
					for (const target of targets) {
						target[target.hasSkill("dcyunzheng_block") ? "removeSkill" : "addSkill"]("dcyunzheng_block");
					}
				},
			},
			global: {
				mod: {
					aiValue(player, card, num) {
						if (num <= 0 || get.itemtype(card) !== "card" || !card.hasGaintag("eternal_dcyunzheng_tag")) {
							return;
						}
						if (player.hasSkill("dcyunzheng")) {
							return num * 1.2;
						}
						return num / 10;
					},
					aiUseful(player, card, num) {
						if (num <= 0 || get.itemtype(card) !== "card" || !card.hasGaintag("eternal_dcyunzheng_tag")) {
							return;
						}
						if (player.hasSkill("dcyunzheng")) {
							return num * 1.2;
						}
						return num / 10;
					},
					aiOrder(player, card, num) {
						if (num <= 0 || get.itemtype(card) !== "card" || !card.hasGaintag("eternal_dcyunzheng_tag")) {
							return;
						}
						if (player.hasSkill("dcyunzheng")) {
							return num * 0.8;
						}
						return num * 10;
					},
				},
				trigger: {
					player: ["dieAfter", "loseAfter"],
					global: ["loseAsyncAfter", "cardsDiscardAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (event.name == "die") {
						return !game.hasPlayer(cur => cur.hasSkill("dcyunzheng", null, null, false), true);
					}
					return event.getd?.(player, "cards2")?.some(card => card.hasGaintag("eternal_dcyunzheng_tag"));
				},
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					if (trigger.name == "die") {
						game.removeGlobalSkill("dcyunzheng_gloabl");
						game.countPlayer(cur => cur.removeSkill("dcyunzheng_block"));
					} else {
						for (const card of trigger.getd(player, "cards2")) {
							if (card.hasGaintag("eternal_dcyunzheng_tag")) {
								game.broadcastAll(card => {
									card.removeGaintag("eternal_dcyunzheng_tag");
								}, card);
							}
						}
					}
				},
			},
			block: {
				inherit: "fengyin",
			},
		},
	},
	dchuoxin: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return (
				get.type(event.card) !== "equip" &&
				game.hasPlayer(current => {
					return player !== current && current.countCards("h");
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return player !== target && target.countCards("h") > 0;
					},
					ai(target) {
						let att = get.attitude(get.player(), target);
						if (att > 0) {
							return 0;
						}
						if (!target.hasSkill("dcyunzheng_block")) {
							att *=
								target.getSkills(null, false, false).filter(i => {
									return lib.skill.dcyunzheng_block.skillBlocker(i, target);
								}).length + 1;
						}
						return 1 - att;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard({
					prompt: "惑心：展示" + get.translation(target) + "的一张手牌",
					position: "h",
					target,
					forced: true,
				})
				.forResult();
			const tag = "eternal_dcyunzheng_tag";
			if (result.bool) {
				let cards = result.cards.slice();
				await player.showCards(cards, get.translation(player) + "发动了【惑心】");
				const cardx = cards.filter(card => card.hasGaintag(tag) || get.suit(card) == get.suit(trigger.card));
				if (cards.some(card => !card.hasGaintag(tag))) {
					target.addGaintag(
						cards.filter(card => !card.hasGaintag(tag)),
						"eternal_dcyunzheng_tag"
					);
					await event.trigger("dchuoxin_update");
				}
				if (cardx.length) {
					const result2 = await player
						.chooseBool({
							prompt: "惑心：是否获得" + get.translation(cardx) + "？",
							choice: get.value(cardx, player) > 7,
						})
						.forResult();
					if (result2.bool) {
						await player.gain({
							cards: cardx,
							source: target,
							animate: "give",
						});
						/*if (cardx[0].hasGaintag("eternal_dcyunzheng_tag")) {
							next.gaintag.add("eternal_dcyunzheng_tag");
						}*/
						//await event.trigger("dchuoxin_update");
					}
					cards.removeArray(cardx);
				}
			}
		},
	},
};

export const translate = {
	yue_zoushi: "乐邹氏",
	yue_zoushi_prefix: "乐",
	dcyunzheng: "韵筝",
	dcyunzheng_tag: "筝",
	dcyunzheng_info: "锁定技。①游戏开始时，你将手牌标记为“筝”。②你的“筝”牌不计入手牌上限。③手牌中有“筝”的其他角色的非锁定技失效。",
	dchuoxin: "惑心",
	dchuoxin_info: "当你使用非装备牌时，你可以展示一名其他角色的一张手牌并将此牌标记为“筝”。若此牌已为“筝”牌或与你使用牌花色相同，你可以获得之。",
	"#dcyunzheng1": "佳人弄青丝，柔荑奏鸣筝。",
	"#dcyunzheng2": "玉柱冷寒雪，清商怨羽声。",
	"#dchuoxin1": "闻君精通音律，与我合奏一曲如何？",
	"#dchuoxin2": "知君有心意，此筝寄我情。",
	"#yue_zoushi:die": "雁归衡阳，良人当还……",
};

export const characterTitle = {
	yue_zoushi: "淯水吟",
};

export const rank = "b";

export const rarity = "rare";
