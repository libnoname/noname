import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["ollihuo", "rechunlao"],
	},
};

export const skill = {
	//界周仓和程普
	ollihuo: {
		mod: {
			aiOrder(player, card, num) {
				if (card.name == "sha" && !player.getHistory("useCard").length) {
					return num + 7;
				}
			},
		},
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name == "sha" && !game.hasNature(event.card)) {
				return true;
			}
			return false;
		},
		audio: "lihuo",
		locked: false,
		prompt2(event) {
			return "将" + get.translation(event.card) + "改为火属性";
		},
		audioname: ["re_chengpu"],
		check(event, player) {
			return (
				(event.baseDamage > 1 || player.getHistory("useCard").indexOf(event) == 0) &&
				(player.hp > 1 || player.getExpansions("rechunlao").length) &&
				game.hasPlayer(function (current) {
					return !event.targets.includes(current) && player.canUse(event.card, current) && get.attitude(player, current) < 0 && !current.hasShan() && get.effect(current, { name: "sha", nature: "fire" }, player, player) > 0;
				})
			);
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "fire");
			trigger.lihuo_changed = true;
		},
		group: ["ollihuo2", "ollihuo3", "ollihuo4"],
		ai: {
			fireAttack: true,
		},
	},
	ollihuo2: {
		trigger: { player: "useCard2" },
		sourceSkill: "ollihuo",
		filter(event, player) {
			if (event.card.name != "sha" || !game.hasNature(event.card, "fire")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && lib.filter.targetEnabled(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const targetResult = await player
				.chooseTarget(get.prompt("ollihuo"), "为" + get.translation(trigger.card) + "增加一个目标", function (card, player, target) {
					return !_status.event.sourcex.includes(target) && lib.filter.targetInRange(_status.event.card, player, target) && lib.filter.targetEnabled(_status.event.card, player, target);
				})
				.set("sourcex", trigger.targets)
				.set("card", trigger.card)
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			if (!event.isMine() && !_status.connectMode) {
				game.delayx();
			}
			const target = targetResult.targets[0];
			player.logSkill("ollihuo", target);
			trigger.targets.push(target);
		},
	},
	ollihuo3: {
		trigger: { player: "useCardEnd" },
		sourceSkill: "ollihuo",
		filter(event, player) {
			return (
				event.lihuo_changed == true &&
				player.getHistory("sourceDamage", function (evt) {
					return evt.card == event.card;
				}).length > 0
			);
		},
		forced: true,
		audio: "lihuo",
		audioname: ["re_chengpu"],
		async content(event, trigger, player) {
			await player.loseHp();
		},
	},
	ollihuo4: {
		trigger: { player: "useCardAfter" },
		frequent: true,
		audio: "lihuo",
		audioname: ["re_chengpu"],
		sourceSkill: "ollihuo",
		filter(event, player) {
			return event.card.name == "sha" && player.getHistory("useCard").indexOf(event) == 0 && event.cards.filterInD().length > 0;
		},
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add("rechunlao");
			await next;
		},
	},
	rechunlao: {
		trigger: { player: "phaseUseEnd" },
		audio: 2,
		filter(event, player) {
			return player.countCards("h") > 0 && (_status.connectMode || player.countCards("h", "sha") > 0) && !player.hasExpansions("rechunlao");
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					selectCard: [1, Math.max(1, player.countCards("h", "sha"))],
					prompt: get.prompt(event.skill),
					prompt2: '将任意张【杀】置于武将牌上作为"醇"',
					filterCard(card) {
						return get.name(card) == "sha";
					},
					allowChooseAll: true,
				})
				.set("ai", function () {
					return 1;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.addToExpansion({ cards, animate: "giveAuto", gaintag: [event.name] });
		},
		ai: {
			threaten: 1.4,
		},
		group: "rechunlao2",
	},
	rechunlao2: {
		enable: "chooseToUse",
		sourceSkill: "rechunlao",
		filter(event, player) {
			return event.type == "dying" && event.dying && event.dying.hp <= 0 && player.getExpansions("rechunlao").length > 0;
		},
		filterTarget(card, player, target) {
			return target == _status.event.dying;
		},
		direct: true,
		delay: false,
		selectTarget: -1,
		async content(event, trigger, player) {
			// step 0
			const target = event.targets[0];
			const result = await player.chooseCardButton(get.translation("rechunlao"), player.getExpansions("rechunlao"), true).forResult();
			// step 1
			if (result.bool) {
				player.logSkill("rechunlao");
				event.type = "dying";
				await player.loseToDiscardpile(result.links);
				await target.useCard({ name: "jiu", isCard: true }, target);
				const natures = get.natureList(result.links[0]);
				if (natures.includes("fire")) {
					await player.recover();
				}
				if (natures.includes("thunder")) {
					await player.draw(2);
				}
			}
		},
		ai: {
			order: 6,
			skillTagFilter(player) {
				return player.getExpansions("rechunlao").length > 0;
			},
			save: true,
			result: {
				target: 3,
			},
			threaten: 1.6,
		},
	},
};

export const translate = {
	re_chengpu: "界程普",
	re_chengpu_prefix: "界",
	rechunlao: "醇醪",
	rechunlao2: "醇醪",
	rechunlao_info: "出牌阶段结束时，若你没有“醇”，你可以将至少一张【杀】置于你的武将牌上，称为“醇”。当一名角色处于濒死状态时，你可以移去一张“醇”，视为该角色使用一张【酒】，然后若此“醇”的属性为：火，你回复1点体力、雷，你摸两张牌。",
	ollihuo: "疠火",
	ollihuo2: "疠火",
	ollihuo3: "疠火",
	ollihuo4: "疠火",
	ollihuo_info: "你使用普通的【杀】可以改为火【杀】，若此【杀】造成过伤害，你失去1点体力；你使用火【杀】可以多选择一个目标。你每回合使用的第一张牌如果是【杀】，则此【杀】结算完毕后可置于你的武将牌上。",
	"#rechunlao1": "醉里披甲执坚，梦中杀敌破阵。",
	"#rechunlao2": "醇醪须与明君饮，沙场无还亦不悔。",
	"#re_chengpu:die": "病疠缠身，终天命难违……",
	"#lihuo_re_chengpu1": "叛军者，非烈火灼身难泄吾恨。",
	"#lihuo_re_chengpu2": "投敌于火，烧炙其身，皮焦肉烂！",
};

export const characterTitle = {
	re_chengpu: "三朝虎臣",
};

export const rank = "bm";

export const rarity = "rare";
