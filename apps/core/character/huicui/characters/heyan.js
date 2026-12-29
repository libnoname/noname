import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	heyan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["yachai", "qingtan"],
	},
};

export const skill = {
	//何晏
	yachai: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && event.source.isIn();
		},
		logTarget: "source",
		check(event, player) {
			if (get.attitude(player, event.source) <= 0) {
				return true;
			}
			return event.source.countCards("h") < Math.sqrt(event.source.getHp());
		},
		async content(event, trigger, player) {
			const target = trigger.source,
				str = get.translation(player);
			const th = target.countCards("h");
			const num = Math.ceil(th / 2);
			let result;
			if (th > 0) {
				const list = ["本回合不能使用手牌，然后" + str + "摸两张牌", "展示所有手牌，并将其中一种花色的所有牌交给" + str, "弃置" + get.cnNumber(num) + "张手牌"];
				result = await target
					.chooseControl()
					.set("choiceList", list)
					.set("ai", () => get.event().idx)
					.set(
						"idx",
						(function () {
							let att = get.sgn(get.attitude(target, player)),
								use = get.effect(player, { name: "wuzhong" }, player, target),
								give = {},
								discard = [];
							target.countCards("h", i => {
								discard.add(i);
								let suit = get.suit(i, target),
									val = target.getUseValue(i, null, true);
								give[suit] ??= 0;
								give[suit] += get.value(i);
								if (val > 1) {
									use -= Math.sqrt(val);
								}
							});
							discard.sort((a, b) => get.value(a) - get.value(b));
							discard = discard.slice(0, Math.min(num, discard.length)).reduce((sum, card) => sum + get.value(card), 0);
							give = att * Math.min(...Object.values(give));
							const res = [-discard, give, use];
							return 2 - res.indexOf(Math.max(...res));
						})()
					)
					.forResult();
			} else {
				result = { index: 0 };
			}
			switch (result?.index) {
				case 0:
					target.addTempSkill("yachai_block");
					await player.draw(2);
					return;
				case 1: {
					await target.showHandcards();
					const map = {},
						hs = target.getCards("h");
					for (const i of hs) {
						map[get.suit(i, target)] ??= [];
						map[get.suit(i, target)].push(i);
					}
					const list = Object.keys(map).filter(i => lib.suit.includes(i));
					let result2;
					if (!list.length) {
						return;
					} else if (list.length == 1) {
						result2 = { control: list[0] };
					} else {
						result2 = await target
							.chooseControl({
								controls: list,
								prompt: "将一种花色的牌交给" + get.translation(player),
								choice: (() => {
									const suit = list.slice().sort((a, b) => {
										return get.value(map[a], target) - get.value(map[b], target);
									})[0];
									return list.indexOf(suit);
								})(),
							})
							.forResult();
					}
					if (result2?.control) {
						const cards = map[result2.control].filter(function (card) {
							return lib.filter.canBeGained(card, player, target, "yachai");
						});
						if (cards.length) {
							await target.give(cards, player, "give");
						}
					}
					return;
				}
				case 2:
					await target.chooseToDiscard("h", true, num);
			}
		},
		subSkill: {
			block: {
				mark: true,
				intro: { content: "不能使用手牌" },
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						let hs = player.getCards("h"),
							cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						for (let i of cards) {
							if (hs.includes(i)) {
								return false;
							}
						}
					},
					cardSavable(card, player) {
						let hs = player.getCards("h"),
							cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						for (let i of cards) {
							if (hs.includes(i)) {
								return false;
							}
						}
					},
				},
			},
		},
	},
	qingtan: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("h") > 0);
		},
		filterTarget(card, player, target) {
			return target.countCards("h") > 0;
		},
		manualConfirm: true,
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			const next = player
				.chooseCardOL(targets, "请选择要展示的牌", true)
				.set("ai", function (card) {
					return -get.value(card);
				})
				.set("source", player);
			next.aiCard = function (target) {
				const hs = target.getCards("h");
				return { bool: true, cards: [hs.randomGet()] };
			};
			next._args.remove("glow_result");
			const result = await next.forResult();
			const listMap = new Map();
			for (let i = 0; i < targets.length; i++) {
				listMap.set(result[i].cards[0], targets[i]);
			}
			const cards = Array.from(listMap.keys()).flat();
			await player
				.showCards(cards, get.translation(player) + "发动了【清谈】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						game.createButtonCardsetion(`${target.getName(true)}`, button);
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			const list = [],
				map = {};
			for (const card of cards) {
				const color = get.color(card);
				map[color] ??= [];
				map[color].push(card);
			}
			const dialog = ["清谈：你可以获得一种颜色的所有牌"];
			for (const color of Object.keys(lib.color)) {
				if (map[color]) {
					// @ts-ignore
					dialog.push([
						map[color].map(card => [card, listMap.get(card)]),
						(item, type, position, noclick, node) => {
							node = ui.create.buttonPresets.card(item[0], type, position, noclick);
							game.createButtonCardsetion(`${item[1].getName(true)}`, node);
							return node;
						},
					]);
					list.push(color);
				}
			}
			if (list.length) {
				const result = await player
					.chooseControl(list, "cancel2")
					.set("dialog", dialog)
					.set("list", list)
					.set("map", map)
					.set("listMap", listMap)
					.set("ai", () => {
						let max = 0,
							res = "cancel2";
						const { list, map, player, listMap } = get.event();
						for (let color of list) {
							let temp = 0;
							for (let card of map[color]) {
								temp += get.value(card, player) + get.sgn(get.attitude(player, listMap.get(card))) * (6 - get.value(card, listMap.get(card)));
							}
							for (let colorx in map) {
								if (colorx === color) {
									continue;
								}
								for (let cardx of map[colorx]) {
									temp -= get.sgn(get.attitude(player, listMap.get(cardx))) * get.value(cardx, listMap.get(cardx));
								}
							}
							if (temp > max) {
								res = color;
								max = temp;
							}
						}
						return res;
					})
					.forResult();
				if (result?.control != "cancel2") {
					const color = result.control;
					player.chat(get.translation(color + 2));
					game.log(player, "选择了", "#y" + get.translation(color + 2));
					const cards2 = cards.filter(card => get.color(card) == color);
					await player.gain(cards2, "give");
					const draws = cards2.map(card => listMap.get(card));
					await game.asyncDraw(draws);
					for (let i = 0; i < cards.length; i++) {
						if (!cards2.includes(cards[i])) {
							await targets[i].modedDiscard(cards[i], player);
						}
					}
					await game.delayx();
				}
			}
		},
		ai: {
			order: 7,
			result: {
				player: 0.3,
				target: -1,
			},
		},
	},
};

export const translate = {
	heyan: "何晏",
	yachai: "崖柴",
	yachai_info: "当你受到伤害后，你可令伤害来源选择一项：①其本回合不能再使用手牌，然后你摸两张牌；②其展示所有手牌，然后将其手牌中一种花色的所有牌交给你；③弃置一半数量的手牌（向上取整）。",
	qingtan: "清谈",
	qingtan_info: "出牌阶段限两次，你可令所有有手牌的角色同时选择一张手牌并同时展示。你可以获得其中一种颜色的牌，然后展示此颜色牌的角色各摸一张牌。若如此做，弃置其他的牌。",
	"#yachai1": "才秀知名，无所顾惮。",
	"#yachai2": "讲论经义，为万世法。",
	"#qingtan1": "事而为事，由无以成。",
	"#qingtan2": "转蓬去其根，流飘从风移。",
	"#heyan:die": "恃无以生……",
};

export const characterTitle = {
	heyan: "傅粉何郎",
};

export const characterIntro = {
	heyan: "何晏（？－249年），字平叔。南阳郡宛县（今河南省南阳市）人。三国时期曹魏大臣、玄学家，东汉大将军何进之孙（一称何进弟何苗之孙）。何晏之父早逝，司空曹操纳其母尹氏为妾，他因而被收养，为曹操所宠爱。少年时以才秀知名，喜好老庄之学，娶曹操之女金乡公主。魏文帝在位时，未被授予官职。魏明帝认为何晏虚浮不实，也只授其冗官之职。大将军曹爽秉政时，何晏与之共事，得以累官至侍中、吏部尚书，典选举，封列侯。高平陵之变后，与大将军曹爽同为太傅司马懿所杀，被夷灭三族。何晏有文集十一卷，并曾与郑冲等共撰《论语集解》，今已佚。钟嵘《诗品》称“平叔鸿鹄之篇，风规见矣。”将何晏诗列入中品。袁宏在《名士传》中将何晏等称为正始名士。他与夏侯玄、王弼等倡导玄学，竞事清谈，遂开一时风气，为魏晋玄学的创始者之一。",
};

export const rank = "bp";

export const rarity = "rare";
