import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvju: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dczhengyue"],
	},
};

export const skill = {
	//吕据
	dczhengyue: {
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object" && player.countExpansions("dczhengyue")) {
					if (["suit", "number", "name"].some(func => get[func](card) === get[func](player.getExpansions("dczhengyue")[0]))) {
						return num + 10;
					}
				}
			},
		},
		locked: false,
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return !player.getExpansions("dczhengyue").length;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl(
					Array.from({ length: 5 }).map((_, i) => `${get.cnNumber(i + 1)}张`),
					"cancel2"
				)
				.set("ai", () => {
					return 4;
				})
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "将牌堆顶至多五张牌置于武将牌上")
				.forResult();
			event.result = {
				bool: result?.control !== "cancel2",
				cost_data: result?.index + 1,
			};
		},
		async content(event, trigger, player) {
			const cards = get.cards(event.cost_data);
			await game.cardsGotoOrdering(cards);
			let result;
			if (cards.length > 1) {
				const next = player.chooseToMove("征越：将这些牌以任意顺序置于武将牌上", true);
				next.set("list", [["武将牌", cards]]);
				next.set("processAI", list => [list[0][1].slice(0).randomSort()]);
				result = await next.forResult();
			} else {
				result = { bool: true, moved: [cards] };
			}
			if (result?.moved?.[0]?.length) {
				const moved = result.moved[0].reverse();
				const next = player.addToExpansion(moved, "give");
				next.gaintag.add(event.name);
				await next;
			}
			lib.skill[event.name].update(player, event.name);
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
			lib.skill[skill].update(player, skill);
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
			player.removeSkill(`${skill}_mark`);
			player.removeTip(skill);
		},
		update(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.addTip(
					skill,
					[skill, get.suit(cards[0]), get.number(cards[0]), get.name(cards[0])]
						.map((item, index) => {
							if (index === 2) {
								return get.strNumber(item);
							}
							return get.translation(item);
						})
						.join(" ")
				);
			} else {
				player.removeTip(skill);
			}
		},
		group: "dczhengyue_useCard",
		subSkill: {
			useCard: {
				audio: "dczhengyue",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					const cards = player.getExpansions("dczhengyue");
					if (!cards.length) {
						return false;
					}
					const [card] = cards;
					if (["suit", "number", "name"].some(func => get[func](card) === get[func](event.card))) {
						return true;
					}
					return cards.length <= 5;
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions("dczhengyue");
					if (!cards.length) {
						player.removeTip("dczhengyue");
						return;
					}
					const [card] = cards;
					if (["suit", "number", "name"].some(func => get[func](card) === get[func](trigger.card))) {
						await player.loseToDiscardpile(card);
						await player.draw(2);
					} else {
						if (cards.length < 5 && trigger.cards?.someInD("odej")) {
							const puts = trigger.cards.filterInD("odej").randomGets(5 - cards.length);
							const next = player.addToExpansion(puts, "give");
							next.gaintag.add("dczhengyue");
							await next;
							const num = puts.length;
							if (num) {
								player.addTempSkill("dczhengyue_count");
								player.addMark("dczhengyue_count", num, false);
								if (player.countMark("dczhengyue_count") >= 2) {
									player.addTempSkill("dczhengyue_debuff");
								}
							}
						}
						if (player.hasExpansions("dczhengyue")) {
							const next = player.chooseToMove("征越：你可以调整“征越”牌的顺序", true);
							next.set("list", [["武将牌", player.getExpansions("dczhengyue")]]);
							next.set("processAI", list => [list[0][1].slice(0).randomSort()]);
							const result = await next.forResult();
							if (result?.moved?.[0]?.length) {
								const moved = result.moved[0].reverse();
								player.$gain2(moved);
								player.$addToExpansion(moved, null, ["dczhengyue"], false);
								player.markSkill("dczhengyue");
							}
						}
					}
					lib.skill["dczhengyue"].update(player, "dczhengyue");
				},
			},
			count: {
				charlotte: true,
				onremove: true,
			},
			debuff: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合不能使用或打出手牌" },
				mod: {
					cardEnabled2(card, player) {
						if (get.position(card) === "h") {
							return false;
						}
					},
				},
			},
			mark: {
				charlotte: true,
				trigger: {
					player: ["loseAfter", "addToExpansionAfter"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter"],
				},
				filter(event, player) {
					if (event.name === "addToExpansion") {
						return event.gaintag.includes("dczhengyue");
					}
					if (event.name === "lose" && event.getlx !== false) {
						return Object.values(event.gaintag_map).flat().includes("dczhengyue");
					}
					return game.hasGlobalHistory("cardMove", evt => {
						if (evt.name !== "lose" || event !== evt.getParent()) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("dczhengyue") && evt.player === player;
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					lib.skill["dczhengyue"].update(player, "dczhengyue");
				},
			},
		},
	},
};

export const translate = {
	lvju: "吕据",
	dczhengyue: "征越",
	dczhengyue_info: "①回合开始时，若你武将牌上没有“征越”牌，你可将牌堆顶至多五张牌以任意顺序置于武将牌上（你至多拥有五张“征越”牌）。②当你使用牌结算完毕后，若此牌与你武将牌上的第一张“征越”牌A的花色或点数或牌名相同，你将牌A置入弃牌堆并摸两张牌；否则你将此牌对应的实体牌置于武将牌上并调整任意“征越”牌的顺序，你每以此法放置两张牌，当前回合不可再使用手牌。",
	"#dczhengyue1": "本将军出手，必教尔等蛮夷俯首系颈！",
	"#dczhengyue2": "什么山越宗帅，还不是一群土鸡瓦狗！",
	"#lvju:die": "孙綝，你不当人子！",
};

export const characterTitle = {
	lvju: "仗钺征镇",
};

export const characterIntro = {
	lvju: "吕据（？-256年），字世议，汝南细阳（今安徽太和）人，三国时期吴国将领，大司马吕范次子。初因父亲功勋，授任郎官。吕范卧病时，任副军校尉，辅助掌管军事。黄武七年（228年），吕范去世，吕据袭封南昌侯爵位，拜安军中郎将。多次征讨山越，每次皆能取胜。随潘濬讨伐五谿，并立战功；随朱然进攻樊城，与朱异攻破樊城外围。回师后任偏将军，入朝任马闲右部督、越骑校尉。太元元年（251年），升任荡魏将军。孙权病重时，以为太子右部督。孙权死后，太子孙亮即位，以为右将军。建兴元年（252年），率军抵御并击退魏军。建兴二年（253年），升任骠骑将军，兼管西宫事务。五凤二年（255年），与孙峻等进攻寿春，回军途中击败魏将曹珍。太平元年（256年），吕据率军攻打魏国，途中孙峻已死，孙綝掌权。大怒之下率军返回，意图废除孙綝。孙綝得知后，命文钦、孙宪率兵迎击吕据。吕据自杀，夷三族。孙休即位，得到平反。",
};

export const rank = "b";

export const rarity = "rare";
