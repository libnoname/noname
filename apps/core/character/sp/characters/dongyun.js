import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongyun: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["bingzheng", "sheyan"],
	},
};

export const skill = {
	sheyan: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			if (!event.targets?.includes(player)) {
				return false;
			}
			const info = get.info(event.card);
			if (!info || info.type != "trick") {
				return false;
			}
			if (info.multitarget) {
				return false;
			}
			if (event.targets.length > 1) {
				return true;
			}
			return game.hasPlayer(current => {
				return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, event.player, current);
			});
		},
		async cost(event, trigger, player) {
			const bool1 = game.hasPlayer(current => {
				return !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, trigger.player, current);
			});
			const bool2 = trigger.targets.length > 1;
			let str = "";
			if (bool1) {
				str += `为${get.translation(trigger.card)}增加一个目标`;
			}
			if (bool1 && bool2) {
				str += `，或`;
			}
			if (bool2) {
				str += `令${get.translation(trigger.card)}对其中一个目标无效`;
			}
			const next = player
				.chooseTarget(get.prompt(event.skill), str, (card, player, target) => {
					const trigger = get.event().getTrigger();
					if (trigger.targets.includes(target) && trigger.targets.length > 1) {
						return true;
					}
					return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, trigger.player, target);
				})
				.set("ai", target => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					return get.effect(target, trigger.card, player, player) * (trigger.targets.includes(target) ? -1 : 1);
				})
				.set("targets", trigger.targets);
			next.targetprompt2.add(target => {
				const trigger = get.event().getTrigger();
				if (!target.classList.contains("selectable") || !trigger.targets.includes(target)) {
					return;
				}
				return "可无效";
			});
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			event.type = trigger.targets.includes(target) ? "remove" : "add";
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			if (event.type == "remove") {
				trigger.getParent().excluded.add(target);
				game.log(trigger.card, "对", target, "无效");
			} else {
				trigger.targets.add(target);
				game.log(target, "成为了", trigger.card, "的目标");
			}
		},
		ai: { expose: 0.2 },
	},
	bingzheng: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("bingzheng"), function (card, player, target) {
					return target.countCards("h") != target.hp;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					var att = get.attitude(player, target);
					var nh = target.countCards("h");
					if (att > 0) {
						if (nh == target.hp - 1) {
							if (player == target) {
								return att + 1;
							}
							return att + 2;
						}
						if (player == target && player.needsToDiscard()) {
							return att / 3;
						}
						return att;
					} else {
						if (nh == target.hp + 1) {
							return -att;
						}
						if (nh == 0) {
							return 0;
						}
						return -att / 2;
					}
				})
				.forResult();
			if (result.bool) {
				player.logSkill("bingzheng", result.targets);
				event.target = result.targets[0];
			} else {
				event.finish();
				return;
			}
			let result2;
			if (event.target.countCards("h")) {
				result2 = await player
					.chooseControl(function (event, player) {
						var target = event.target;
						if (get.attitude(player, target) < 0) {
							return 1;
						}
						return 0;
					})
					.set("choiceList", ["令" + get.translation(event.target) + "摸一张牌", "令" + get.translation(event.target) + "弃置一张手牌"])
					.forResult();
			} else {
				event.directfalse = true;
			}
			if (event.directfalse || result2.index == 0) {
				await event.target.draw();
			} else {
				await event.target.chooseToDiscard("h", true);
			}
			if (event.target.countCards("h") == event.target.hp) {
				const drawNext = player.draw();
				if (event.target == player) {
					event.finish();
					return;
				}
				const next = player.chooseCard("是否交给" + get.translation(event.target) + "一张牌？", "he");
				next.set("ai", function (card) {
					if (get.position(card) != "h") {
						return 0;
					}
					if (_status.event.shan && card.name == "shan") {
						return 11;
					}
					if (_status.event.goon) {
						return 10 - get.value(card);
					}
					return -get.value(card, _status.event.player, "raw");
				});
				if (get.attitude(player, event.target) > 1 && player.countCards("h", "shan") > 1 && player.countCards("h") > event.target.countCards("h")) {
					next.set("shan", true);
				}
				if (get.attitude(player, event.target) > 0 && player.needsToDiscard()) {
					next.set("goon", true);
				}
				await drawNext;
				const result3 = await next.forResult();
				if (result3.bool) {
					await player.give(result3.cards, event.target);
				}
			} else {
				event.finish();
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.4,
		},
	},
};

export const translate = {
	dongyun: "董允",
	bingzheng: "秉正",
	bingzheng_info: "出牌阶段结束时，你可以令手牌数不等于体力值的一名角色弃置一张手牌或摸一张牌。然后若其手牌数等于体力值，你摸一张牌，且可以交给该角色一张牌。",
	sheyan: "舍宴",
	sheyan_info: "当你成为普通锦囊牌的目标时（【借刀杀人】等带有指向目标的锦囊除外），你可以为此牌增加一个目标或令此牌对其中一个目标无效。（有效目标数至少为一）",
	"#bingzheng1": "自古，就是邪不胜正！",
	"#bingzheng2": "主公面前，岂容小人搬弄是非。",
	"#sheyan1": "公事为重，宴席不去也罢。",
	"#sheyan2": "还是改日吧。",
	"#dongyun:die": "大汉，要亡于宦官之手了……",
};

export const characterTitle = {
	dongyun: "骨鲠良相",
};

export const characterIntro = {
	dongyun: "大汉重臣，掌军中郎将董和之子。东汉末年，其父董和事刘璋为益州太守，刘备立太子时，允被选为洗马，后为黄门侍郎，延熙六年（公元243年）加辅国将军，延熙七年（公元244年）以侍中守尚书令，任大将军费祎的副手。",
};

export const rank = "bp";

export const rarity = "rare";
