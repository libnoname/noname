import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_minagi: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["minagi_peiquan", "minagi_huanliu"],
		names: "远野|美凪",
	},
};

export const skill = {
	//远野美凪&远野小满
	minagi_peiquan: {
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => card.hasGaintag("minagi_tag"), "h");
		},
		filterCard(card) {
			return card.hasGaintag("minagi_tag");
		},
		position: "h",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		locked: true,
		promptfunc: () => "出牌阶段，你可以赠予一张“米券”，然后执行一项本回合内未被选择过的效果：⒈对其造成1点伤害；⒉摸两张牌；⒊弃置其的两张牌；⒋亮出牌堆顶的一张牌，然后你可以使用之。",
		check: card => {
			const player = _status.event.player;
			return get.type(card) == "equip" && game.hasPlayer(current => player.canGift(card, current, true) && !current.refuseGifts(card, player) && get.effect(current, card, player, player) > 0) ? 2 : 1 + Math.random();
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.gift(cards, target);
			const list = player.getStorage("minagi_peiquan_yukito");
			if (list.length >= 4) {
				return;
			}
			const yukito = get.translation(target);
			const next = player
				.chooseButton(
					[
						"配券：请选择一项执行",
						[
							[
								["damage", "选项一：对" + yukito + "造成1点伤害"],
								["draw", "选项二：摸两张牌"],
								["discard", "选项三：弃置" + yukito + "的两张牌"],
								["use", "选项四：亮出牌堆顶的一张牌，然后可以使用之"],
							],
							"textbutton",
						],
					],
					true
				)
				.set("list", list)
				.set("filterButton", button => !_status.event.list.includes(button.link))
				.set("ai", button => {
					const player = _status.event.player;
					const target = _status.event.getParent().target;
					switch (button.link) {
						case "damage":
							return get.damageEffect(target, player, player);
						case "draw":
							return 2 * get.effect(player, { name: "draw" }, player, player);
						case "discard":
							return get.effect(target, { name: "guohe_copy2" }, player, player) * Math.min(1.6, target.countCards("he"));
						case "use":
							return _status.event.getRand("minagi_peiquan") * 4;
					}
				});
			const result = await next.forResult();
			player.markAuto("minagi_peiquan_yukito", result.links);
			player.addTempSkill("minagi_peiquan_yukito");
			const choice = result.links[0];
			switch (choice) {
				case "damage":
					target.damage("nocard");
					break;
				case "draw":
					player.draw(2);
					break;
				case "discard":
					player.discardPlayerCard(target, 2, "he", true);
					break;
			}
			if (choice !== "use") {
				return;
			}
			const card = get.cards()[0];
			game.cardsGotoOrdering(card);
			player.showCards(card);
			await player.chooseUseTarget(card, "是否使用" + get.translation(card) + "？");
		},
		ai: {
			order: 4,
			result: {
				player: (player, target) => {
					const giftEffects = ui.selected.cards.map(value => player.getGiftEffect(value, target));
					const baseEffect = Math.min(3, giftEffects.reduce((previousValue, currentValue) => previousValue + currentValue, 0) / giftEffects.length);
					const choices = ["damage", "draw", "discard", "use"];
					choices.removeArray(player.getStorage("minagi_peiquan_yukito"));
					if (choices.length <= 0) {
						return baseEffect;
					}
					return (
						baseEffect +
						Math.max(
							...choices.map(choice => {
								switch (choice) {
									case "damage":
										return get.damageEffect(target, player, player);
									case "draw":
										return 2 * get.effect(player, { name: "draw" }, player, player);
									case "discard":
										return get.effect(target, { name: "guohe_copy2" }, player, player) * Math.min(1.6, target.countCards("he"));
									case "use":
										return _status.event.getRand("minagi_peiquan") * 4;
								}
							})
						)
					);
				},
			},
		},
		group: "minagi_peiquan_umareta",
		subSkill: {
			yukito: { charlotte: true, onremove: true },
			umareta: {
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				filter(event, player) {
					return (event.name != "phase" || game.phaseNumber == 0) && player.countCards("h") > 0;
				},
				async content(event, trigger, player) {
					const hs = player.getCards("h");
					player.addGaintag(hs, "minagi_tag");
				},
			},
		},
	},
	minagi_huanliu: {
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt(event.skill), "和一名其他角色进行“协力”，并获得“远野小满”的所有对应技能")
				.set("ai", target => {
					return get.threaten(target) * Math.sqrt(1 + target.countCards("h")) * (target.isTurnedOver() || target.hasJudge("lebu") ? 0.1 : 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.chooseCooperationFor(target, "minagi_huanliu").set("ai", button => {
				let base = 0;
				switch (button.link) {
					case "cooperation_damage":
						base = 0.1;
						break;
					case "cooperation_draw":
						base = 0.6;
						break;
					case "cooperation_discard":
						base = 0.1;
						break;
					case "cooperation_use":
						base = 0.3;
						break;
				}
				return base + Math.random();
			});
			player.addAdditionalSkill("cooperation", ["minagi_huanliu_effect", "michiru_sheyuan"]);
			await game.delayx();
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "phaseJieshuBegin" },
				forced: true,
				logTarget: "player",
				filter(event, player) {
					return player.checkCooperationStatus(event.player, "minagi_huanliu") && player.countCards("h") > 0;
				},
				async content(event, trigger, player) {
					game.log(player, "和", trigger.player, "的协力成功");
					const hs = player.getCards("h");
					player.addGaintag(hs, "minagi_tag");
					await game.delayx();
				},
			},
		},
		derivation: "michiru_sheyuan",
	},
};

export const translate = {
	key_minagi: "远野美凪",
	minagi_peiquan: "配券",
	minagi_peiquan_info: "锁定技。①游戏开始时，你将你所有的手牌记录为“米券”。②出牌阶段，你可以赠予一张“米券”，然后执行一项本回合内未被选择过的效果：⒈对其造成1点伤害；⒉摸两张牌；⒊弃置其的两张牌；⒋亮出牌堆顶的一张牌，然后你可以使用之。",
	minagi_huanliu: "幻流",
	minagi_huanliu_info: `准备阶段开始时，你可与一名其他角色进行“${get.poptip("rule_xieli")}”，并获得“远野小满”的所有技能直到目标角色的结束阶段开始。若“协力”成功，则你可以将所有手牌记录为“米券”。`,
};

export const rarity = "legend";
