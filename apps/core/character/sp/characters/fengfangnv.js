import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fengfangnv: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zhuangshu", "chuiti"],
	},
};

export const skill = {
	//冯方女
	zhuangshu: {
		audio: 2,
		trigger: {
			global: ["phaseBegin", "phaseBefore"],
			player: "enterGame",
		},
		derivation: ["zhuangshu_basic", "zhuangshu_trick", "zhuangshu_equip"],
		filter(event, player, name) {
			if (name === "phaseBegin") {
				return (
					event.player.isIn() &&
					event.player.hasEmptySlot(5) &&
					player.hasCard(card => {
						if (_status.connectMode) {
							return true;
						}
						return ["basic", "trick", "equip"].includes(get.type2(card)) && lib.filter.cardDiscardable(card, player);
					}, "he")
				);
			}
			return (event.name !== "phase" || game.phaseNumber === 0) && player.hasEnabledSlot(5);
		},
		async cost(event, trigger, player) {
			if (event.triggername == "phaseBegin") {
				const { player: target } = trigger;
				event.result = await player
					.chooseToDiscard("he", get.prompt(event.skill, target), "弃置一张牌，并根据此牌的类型，按如下关系将一张宝物牌置入该角色的装备区：{<基本牌,【琼梳】>，<锦囊牌，【犀梳】>，<装备牌，【金梳】>}。", card => {
						return ["basic", "trick", "equip"].includes(get.type2(card));
					})
					.set("ai", card => {
						const player = get.player();
						if (get.attitude(player, get.event().getTrigger().player) < 4) {
							return 0;
						}
						const name = "zhuangshu_" + get.type2(card, player);
						if (game.hasPlayer(current => current.getEquip(name) && get.attitude(player, current) > 0)) {
							return 0;
						}
						return 7 - get.value(card);
					})
					.forResult();
				if (event.result.bool) {
					event.result.targets = [target];
				}
			} else {
				const { bool, links } = await player
					.chooseButton([get.prompt(event.skill), [["zhuangshu_basic", "zhuangshu_trick", "zhuangshu_equip"], "vcard"]])
					.set("filterButton", button => {
						return !game.hasPlayer(current => current.getEquip(button.link[2]));
					})
					.forResult();
				event.result = {
					bool: bool,
					cost_data: links,
				};
			}
		},
		async content(event, trigger, player) {
			if (event.triggername == "phaseBegin") {
				const {
					cards,
					targets: [target],
				} = event;
				const name = "zhuangshu_" + get.type2(cards[0], cards[0].original == "h" ? player : false);
				if (lib.card[name] && target.isIn() && target.hasEmptySlot(5)) {
					let card;
					const target1 = game.findPlayer(current => {
						const equip = current.getEquip(name);
						return equip?.name === name;
					});
					if (target1) {
						card = target1.getEquip(name);
						target1.$give(card, target, false);
					} else {
						card = game.createCard(name, lib.card[name].cardcolor, 12);
						target.$gain2(card, false);
					}
					await game.delayx();
					await target.equip(card);
				}
			} else {
				const name = event.cost_data[0][2],
					card = game.createCard(name, lib.card[name].cardcolor, 12);
				player.$gain2(card, false);
				await game.delayx();
				await player.equip(card);
			}
		},
	},
	chuiti: {
		audio: 2,
		usable: 1,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false) {
				return false;
			}
			return game.hasPlayer(current => {
				const evt = event.getl(current);
				if (!evt?.cards2?.some(i => get.position(i, true) == "d" && player.hasUseTarget(i))) {
					return false;
				}
				return player == current || current.getEquips(5).some(card => card.name.startsWith("zhuangshu_"));
			});
		},
		async cost(event, trigger, player) {
			const cards = game
				.filterPlayer(current => {
					const evt = trigger.getl(current);
					if (!evt?.cards2?.some(i => get.position(i, true) == "d" && player.hasUseTarget(i))) {
						return false;
					}
					return player == current || current.getEquips(5).some(card => card.name.startsWith("zhuangshu_"));
				})
				.reduce((list, current) => list.addArray(trigger.getl(current).cards2.filter(i => get.position(i, true) == "d" && player.hasUseTarget(i))), []);
			const { bool, links } = await player
				.chooseButton(["垂涕：是否使用其中的一张牌？", cards])
				.set("ai", button => {
					return get.player().getUseValue(button.link);
				})
				.forResult();
			event.result = {
				bool: bool,
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const {
				cost_data: [card],
			} = event;
			player.$gain2(card, false);
			await game.delayx();
			await player.chooseUseTarget(true, card);
		},
	},
	zhuangshu_basic: {
		audio: true,
		equipSkill: true,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			const equip = player.getEquip("zhuangshu_basic");
			return (
				event.num <=
				player.countCards("he", card => {
					if (_status.connectMode) {
						return true;
					}
					return card != equip && lib.filter.cardDiscardable(card, player);
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("he", trigger.num, get.prompt(event.skill), `弃置${get.cnNumber(trigger.num)}张牌并防止伤害`, (card, player) => {
					return card != player.getEquip("zhuangshu_basic");
				})
				.set("ai", card => {
					const player = get.player();
					const targets = game.filterPlayer(current => get.attitude(player, current) > 0 && current.hasSkill("chuiti") && !current.storage.counttrigger?.chuiti);
					if (targets.length && !ui.selected.cards.length) {
						return (
							4 +
							Math.sign(
								game.countPlayer(current => {
									if (!targets.includes(current)) {
										return 0;
									}
									return current.getUseValue(card);
								})
							) -
							get.value(card, player)
						);
					}
					return 6 - get.value(card, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
	zhuangshu_trick: {
		audio: true,
		trigger: { player: ["phaseJudgeBefore"] },
		equipSkill: true,
		async cost(event, trigger, player) {
			const { control } = await player
				.chooseControl("判定阶段", "弃牌阶段", "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("prompt2", "跳过本回合的判定阶段或弃牌阶段")
				.set("ai", () => {
					const player = get.player();
					if (
						player.hasCard(card => {
							return (
								get.effect(
									player,
									{
										name: card.viewAs || card.name,
										cards: [card],
									},
									player,
									player
								) < 0
							);
						}, "j")
					) {
						return "判定阶段";
					}
					return "弃牌阶段";
				})
				.forResult();
			event.result = {
				bool: control != "cancel2",
				cost_data: control,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data == "判定阶段") {
				trigger.cancel();
				game.log(player, "跳过了", "#y判定阶段");
			} else {
				player.skip("phaseDiscard");
				game.log(player, "跳过了", "#g弃牌阶段");
			}
		},
	},
	zhuangshu_equip: {
		audio: true,
		trigger: { player: "phaseUseEnd" },
		forced: true,
		equipSkill: true,
		filter(event, player) {
			return player.countCards("h") < Math.min(5, player.getHandcardLimit());
		},
		async content(event, trigger, player) {
			player.drawTo(Math.min(5, player.getHandcardLimit()));
		},
	},
};

export const translate = {
	fengfangnv: "OL冯妤",
	fengfangnv_prefix: "OL",
	zhuangshu: "妆梳",
	zhuangshu_info: "①游戏开始时，你可将{【琼梳】，【犀梳】，【金梳】}中的一张牌置于装备区。②一名角色的回合开始时，若其宝物区为空，则你可以弃置一张牌，并根据此牌的类型，按如下关系将一张宝物牌置入该角色的装备区：{<基本牌,【琼梳】>，<锦囊牌，【犀梳】>，<装备牌，【金梳】>}。",
	chuiti: "垂涕",
	chuiti_info: `每回合限一次。当你或拥有${get.poptip("zhuangshu")}牌角色的牌因弃置而进入弃牌堆后，你可使用其中的一张牌。`,
	zhuangshu_basic: "琼梳",
	zhuangshu_basic_bg: "琼",
	zhuangshu_basic_info: "当你受到伤害时，你可以弃置X张牌并防止此伤害（X为伤害值）。当此牌不因交换装备或移动至其他装备区而离开你的装备区后，销毁之。",
	zhuangshu_trick: "犀梳",
	zhuangshu_trick_bg: "犀",
	zhuangshu_trick_info: "判定阶段开始前，你可选择：①跳过此阶段。②跳过本回合的弃牌阶段。当此牌不因交换装备或移动至其他装备区而离开你的装备区后，销毁之。",
	zhuangshu_equip: "金梳",
	zhuangshu_equip_bg: "金",
	zhuangshu_equip_info: "锁定技，出牌阶段结束时，你将手牌摸至手牌上限（至多摸五张）。当此牌不因交换装备或移动至其他装备区而离开你的装备区后，销毁之。",
	"#zhuangshu1": "殿前妆梳，风姿绝世。",
	"#zhuangshu2": "顾影徘徊，丰容靓饰。",
	"#zhuangshu_basic": "鬓怯琼梳，朱颜消瘦。",
	"#zhuangshu_trick": "犀梳斜插，醉倚阑干。",
	"#zhuangshu_equip": "金梳富贵，蒙君宠幸。",
	"#chuiti1": "悲愁垂涕，三日不食。",
	"#chuiti2": "宜数涕泣，示忧愁也。",
	"#fengfangnv:die": "毒妇妒我……",
};

export const characterTitle = {
	fengfangnv: "泣珠伊人",
};

export const characterIntro = {
	fengfangnv: "冯方之女，司隶人，袁术妻妾。在史书中被记载为天姿国色的美人。钱大昭在《三国志辨疑》中认为冯方当为冯芳误字，冯方女实为是西园八校尉之一的冯芳的女儿。然而，在曹丕《典论》、《九州春秋》等书籍都有提及她，皆作冯方女字样，并无一书写作冯芳女或是明提是冯芳之女。最关键的一点是，冯芳是荆州西陵县人，她女儿不可能是司隶籍，冯芳也没担任过任何与司隶有关的官职。同时期名字为“○女”的并不少见，如施绩女儿施淑女，曹植女儿曹行女，夏侯令女等。",
};

export const rank = "am";

export const rarity = "legend";
