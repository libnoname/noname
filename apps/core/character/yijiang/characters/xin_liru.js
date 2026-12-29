import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_liru: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinjuece", "xinmieji", "xinfencheng"],
		dieAudios: ["liru"],
	},
};

export const skill = {
	xinfencheng: {
		skillAnimation: "epic",
		animationColor: "gray",
		audio: 2,
		audioname: ["re_liru"],
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return player != target;
		},
		limited: true,
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		line: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);

			const targets = event.targets.toSorted(lib.sort.seat);

			let num = 1;
			for (const target of targets) {
				if (!target.isIn()) {
					continue;
				}
				const res = get.damageEffect(target, player, target, "fire");
				const result = await target
					.chooseToDiscard({
						prompt: `弃置至少${get.cnNumber(num)}张牌或受到2点火焰伤害`,
						selectCard: [num, Infinity],
						position: "he",
						allowChooseAll: true,
						ai(card) {
							if (ui.selected.cards.length >= get.event().num) {
								return -1;
							}
							if (_status.event.player.hasSkillTag("nofire")) {
								return -1;
							}
							if (_status.event.res >= 0) {
								return 6 - get.value(card);
							}
							if (get.type(card) != "basic") {
								return 10 - get.value(card);
							}
							return 8 - get.value(card);
						},
					})
					.set("res", res)
					.set("num", num)
					.forResult();
				if (result?.bool && result.cards?.length) {
					num = result.cards.length + 1;
				} else {
					await target.damage({
						num: 2,
						nature: "fire",
					});
					num = 1;
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					var num = 0,
						eff = 0,
						players = game
							.filterPlayer(function (current) {
								return current != player;
							})
							.sortBySeat(player);
					for (var target of players) {
						if (get.damageEffect(target, player, target, "fire") >= 0) {
							num = 0;
							continue;
						}
						var shao = false;
						num++;
						if (
							target.countCards("he", function (card) {
								if (get.type(card) != "basic") {
									return get.value(card) < 10;
								}
								return get.value(card) < 8;
							}) < num
						) {
							shao = true;
						}
						if (shao) {
							eff -= 4 * (get.realAttitude || get.attitude)(player, target);
							num = 0;
						} else {
							eff -= (num * (get.realAttitude || get.attitude)(player, target)) / 4;
						}
					}
					if (eff < 4) {
						return 0;
					}
					return eff;
				},
			},
		},
	},
	xinjuece: {
		audio: "juece",
		audioname: ["dc_liru", "ol_liru"],
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("h") === 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("xinjuece"),
					prompt2: "对一名没有手牌的角色造成1点伤害",
					filterTarget(card, player, target) {
						return target.countCards("h") === 0;
					},
					ai(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.damage();
		},
	},
	xinmieji: {
		audio: "mieji",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", { type: ["trick", "delay"], color: "black" });
		},
		filterCard(card) {
			return get.color(card) == "black" && get.type(card, "trick") == "trick";
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		discard: false,
		delay: false,
		check(card) {
			return 8 - get.value(card);
		},
		loseTo: "cardPile",
		insert: true,
		visible: true,
		async content(event, trigger, player) {
			const { target, cards } = event;
			await player.showCards(cards, `${get.translation(player)}对${get.translation(target)}发动了【${get.translation(event.name)}】`);
			const result = await target.chooseToDiscard("he", true).set("prompt", "灭计：请弃置一张锦囊牌，或依次弃置两张非锦囊牌。").forResult();
			if (
				(!result.cards || get.type(result.cards[0], "trick", result.cards[0].original == "h" ? target : false) != "trick") &&
				target.countCards("he", function (card) {
					return get.type(card, "trick") != "trick";
				})
			) {
				await target
					.chooseToDiscard("he", true, function (card) {
						return get.type(card, "trick") != "trick";
					})
					.set("prompt", "灭计：请弃置第二张非锦囊牌");
			}
		},
		ai: {
			order: 9,
			result: {
				target: -1,
			},
		},
	},
	mieji: {
		trigger: { player: "useCard2" },
		audio: 2,
		filter(event, player) {
			if (get.type(event.card) != "trick" || get.color(event.card) != "black") {
				return false;
			}
			if (!event.targets || event.targets.length != 1) {
				return false;
			}
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (
					game.hasPlayer(function (current) {
						return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		position: "he",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("mieji"),
					prompt2: "为" + get.translation(trigger.card) + "增加一个额外目标",
					filterTarget(_card, _player, target) {
						const { player, card, targets } = get.event();
						if (targets.includes(target)) {
							return false;
						}
						return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
					},
					ai(target) {
						const event = get.event();
						const trigger = event.getTrigger();
						const player = event.player;
						return get.effect(target, trigger.card, player, player);
					},
				})
				.set("autodelay", true)
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			trigger.targets.push(event.targets[0]);
		},
	},
	juece: {
		audio: 2,
		audioname: ["dc_liru", "ol_liru"],
		trigger: {
			global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player) {
			if (_status.currentPhase !== player) {
				return [];
			}
			return game.filterPlayer(current => {
				if (current === player || current.countCards("h") > 0) {
					return false;
				}
				const evt = event.getl(current);
				return evt?.hs?.length > 0;
			});
		},
		filter(event, player, _name, target) {
			return _status.currentPhase === player;
		},
		check(event, player) {
			return get.damageEffect(event.player, player, player) > 0;
		},
		async cost(event, trigger, player) {
			/** @type {Player} */
			const target = event.indexedData;

			const result = await player
				.chooseBool({
					prompt: get.prompt2("juece", target),
					ai() {
						const { player, target } = get.event();
						return get.damageEffect(target, player, player) >= 0;
					},
				})
				.set("target", target)
				.forResult();

			event.result = {
				bool: result.bool,
				targets: [target],
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.damage();
		},
		ai: {
			threaten: 1.1,
		},
	},
};

export const translate = {
	xin_liru: "李儒",
	xinjuece: "绝策",
	xinjuece_info: "结束阶段，你可以对一名没有手牌的角色造成1点伤害。",
	xinmieji: "灭计",
	xinmieji_info: "出牌阶段限一次，你可以展示一张黑色锦囊牌并将之置于牌堆顶，然后令有手牌的一名其他角色选择一项：弃置一张锦囊牌；或依次弃置两张非锦囊牌。",
	xinfencheng: "焚城",
	xinfencheng_info: "限定技，出牌阶段，你可以令所有其他角色各选择一项：弃置至少X张牌(X为该角色的上家以此法弃置牌的数量+1)；或受到你对其造成的2点火焰伤害。",
	juece: "绝策",
	mieji: "灭计",
	mieji_info: "当你使用黑色普通锦囊牌选择目标后，若目标数为1，则你可以额外指定一个目标。",
	juece_info: "当其他角色在你回合内失去最后的手牌后，你可以对其造成1点伤害。",
	"#juece1": "哼！你走投无路了。",
	"#juece2": "无用之人，死！",
	"#mieji1": "宁错杀，无放过！",
	"#mieji2": "你能逃得出我的手掌心吗？",
	"#xinfencheng1": "我得不到的，你们也别想得到！",
	"#xinfencheng2": "让这一切都灰飞烟灭吧！哼哼哼哼……",
	"#liru:die": "如遇明主，大业必成……",
};

export const characterTitle = {
	xin_liru: "魔仕",
};

export const rank = "b";

export const rarity = "rare";
