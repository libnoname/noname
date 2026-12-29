import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_dengai: {
		sex: "male",
		group: "wei",
		hp: 4,
		maxHp: 5,
		skills: ["olsbjigu", "olsbjiewan"],
	},
};

export const skill = {
	//谋邓艾
	olsbjigu: {
		audio: 2,
		trigger: { global: ["cardsDiscardAfter", "phaseBegin"] },
		filter(event, player) {
			const num1 = player.maxHp,
				num2 = player.countExpansions("olsbjigu");
			if (event.name == "cardsDiscard") {
				if (num2 >= num1) {
					return false;
				}
				if (!event.cards.filterInD("d").some(card => get.suit(card) != "heart")) {
					return false;
				}
				const evtx = event.getParent();
				if (evtx.name !== "orderingDiscard") {
					return false;
				}
				const evt2 = evtx.relatedEvent || evtx.getParent();
				return evt2.name == "useCard" && evt2.player != event.getParent("phaseUse")?.player;
			}
			return event.player.maxHp == num1 && num2 && player.countCards("h");
		},
		locked: true,
		async cost(event, trigger, player) {
			if (trigger.name == "cardsDiscard") {
				event.result = {
					bool: true,
				};
			} else {
				const next = player.chooseToMove("积谷：是否交换“谷”和手牌？");
				next.set("list", [
					[get.translation(player) + "（你）的“谷”", player.getExpansions("olsbjigu")],
					["手牌区", player.getCards("h")],
				]);
				next.set("filterMove", (from, to) => {
					return typeof to != "number";
				});
				next.set("processAI", list => {
					let player = get.player(),
						cards = list[0][1].concat(list[1][1]).sort((a, b) => get.useful(a) - get.useful(b)),
						cards2 = cards.splice(0, player.getExpansions("olsbjigu").length);
					return [cards2, cards];
				});
				const { bool, moved } = await next.forResult();
				event.result = {
					bool: bool,
					cost_data: moved,
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "cardsDiscard") {
				const cards = trigger.cards.filter(card => get.position(card, true) == "d" && get.suit(card) != "heart");
				const next = player.addToExpansion(cards, "gain2");
				next.gaintag.add(event.name);
				await next;
			} else {
				const { cost_data: moved } = event;
				const pushs = moved[0],
					gains = moved[1];
				pushs.removeArray(player.getExpansions(event.name));
				gains.removeArray(player.getCards("h"));
				if (!pushs.length || pushs.length != gains.length) {
					return;
				}
				const next = player.addToExpansion(pushs);
				next.gaintag.add(event.name);
				await next;
				await player.gain(gains, "draw");
			}
		},
		marktext: "谷",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
	},
	olsbjiewan: {
		audio: 2,
		trigger: { global: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			const num1 = player.maxHp,
				num2 = player.countExpansions("olsbjigu");
			if (event.name == "phaseZhunbei") {
				if (!num1 && num2 < 1) {
					return false;
				}
				return player.countCards("hs", card => player.hasUseTarget(get.autoViewAs({ name: "shunshou", storage: { olsbjiewan: true } }, [card]), false, false));
			}
			return player.countCards("h") == num2 && !player.isMaxMaxHp(true);
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseJieshu") {
				event.result = {
					bool: true,
				};
			} else {
				const next = player.chooseButton([
					"解腕：是否选择一项执行？",
					[
						[
							["lose", "减少1点体力上限"],
							["discard", "移去两张“谷”"],
						],
						"textbutton",
					],
				]);
				next.set("filterButton", button => {
					const { link } = button,
						player = get.player();
					return (link == "lose" && player.maxHp > 0) || (link == "discard" && player.countExpansions("olsbjigu") > 1);
				});
				next.set("ai", button => {
					const { link } = button,
						player = get.player();
					if (player.getUseValue({ name: "shunshou" } <= 0)) {
						return 0;
					}
					let num1 = player.maxHp,
						num2 = player.countExpansions("olsbjigu"),
						num3 = player.countCards("h");
					if (num3 == num2 - 1 && link == "discard") {
						return 3;
					}
					if (
						(num3 == num2 + 1 || player.maxHp > 3) &&
						(player.isDamaged() || event.getRand() < 0.5) &&
						!game.hasPlayer(current => {
							if (player == current) {
								return false;
							}
							return current.maxHp <= num1 - 1 && num1 - 1 < 3;
						}) &&
						link == "lose"
					) {
						return 2;
					}
					return 0;
				});
				const { bool, links } = await next.forResult();
				event.result = {
					bool: bool,
					cost_data: links,
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseJieshu") {
				await player.gainMaxHp();
			} else {
				const { cost_data: links } = event;
				if (links.includes("lose")) {
					await player.loseMaxHp();
				} else {
					const result = await player
						.chooseButton([`解腕：移去两张“谷”`, player.getExpansions("olsbjigu")], 2, true)
						.set("ai", button => 6 - get.value(button.link))
						.set("direct", true)
						.forResult();
					if (result?.links?.length) {
						await player.loseToDiscardpile(result.links);
					}
				}
				if (!player.countCards("hs", card => player.hasUseTarget(get.autoViewAs({ name: "shunshou", storage: { olsbjiewan: true } }, [card]), void 0, false))) {
					return;
				}
				const next = player.chooseToUse();
				next.set("openskilldialog", `###${get.prompt(event.name)}###将一张手牌当距离限制为${Math.max(1, player.countExpansions("olsbjigu"))}的【顺手牵羊】使用`);
				next.set("norestore", true);
				next.set("_backupevent", `${event.name}_backup`);
				next.set("forced", true);
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.set("targetRequired", true);
				next.set("complexSelect", true);
				next.backup(`${event.name}_backup`);
				await next;
			}
		},
		locked: false,
		mod: {
			targetInRange(card, player, target) {
				if (card?.storage?.olsbjiewan) {
					return 1 - Math.max(1, player.countExpansions("olsbjigu"));
				}
			},
		},
		subSkill: {
			backup: {
				audio: "olsbjiewan",
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				viewAs: {
					name: "shunshou",
					storage: {
						olsbjiewan: true,
					},
				},
				position: "hs",
				ai1(card) {
					const player = get.player();
					if (player.hasSkill("olsbjigu") && get.suit(card) != "heart") {
						return 10;
					}
					return 6 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	ol_sb_dengai: "OL谋邓艾",
	ol_sb_dengai_prefix: "OL谋",
	olsbjigu: "积谷",
	olsbjigu_info: "锁定技，一名角色于其出牌阶段外使用的牌进入弃牌堆后，若“谷”的数量小于你的体力上限，你将其中的非♥牌置于你的武将牌上，称为“谷”。体力上限与你相同的角色的回合开始时，你可以用任意张手牌替换等量“谷”。",
	olsbjiewan: "解腕",
	olsbjiewan_info: "①每个准备阶段，你可以减少1点体力上限或移去两张“谷”，然后将一张手牌当距离限制为X的【顺手牵羊】使用（X为你的“谷”数且至少为1）。②每个结束阶段，若你的手牌数与“谷”的数量相同且你的体力上限不为全场唯一最高，你增加1点体力上限。",
	"#olsbjigu1": "积五谷以供六军，战则大胜。",
	"#olsbjigu2": "粮草先于兵马而行，无谷则不胜。",
	"#olsbjiewan1": "断一腕而存全身，为之何妨。",
	"#olsbjiewan2": "壮士解腕求存，绝境孤注一掷。",
	"#ol_sb_dengai:die": "钟会小儿得志，必遭天谴！",
};

export const characterTitle = {
	ol_sb_dengai: "曜威奋武",
};

export const rank = "am";

export const rarity = "rare";
