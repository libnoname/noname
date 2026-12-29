import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["lihuo", "chunlao"],
	},
};

export const skill = {
	lihuo: {
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name == "sha" && !game.hasNature(event.card)) {
				return true;
			}
			return false;
		},
		audio: 2,
		audioname: ["re_chengpu"],
		check(event, player) {
			return false;
		},
		async content(event, trigger, player) {
			const { card } = event;
			game.setNature(trigger.card, "fire");
			const next = game.createEvent("lihuo_clear");
			next.player = player;
			next.card = trigger.card;
			event.next.remove(next);
			next.forceDie = true;
			trigger.after.push(next);
			next.setContent(async (event, trigger, player) => {
				if (player.isIn() && player.getHistory("sourceDamage", evt => evt.getParent(2) === event.parent).length > 0) {
					player.loseHp();
				}
				game.setNature(event.card, [], true);
			});
		},
		group: "lihuo2",
	},
	lihuo2: {
		trigger: { player: "useCard2" },
		sourceSkill: "lihuo",
		filter(event, player) {
			if (event.card.name != "sha" || !game.hasNature(event.card, "fire")) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("lihuo"),
					prompt2: `为${get.translation(trigger.card)}增加一个目标`,
					filterTarget(card, player, target) {
						return !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target);
					},
					ai(target) {
						const player = _status.event.player;
						return get.effect(target, _status.event.card, player, player);
					},
				})
				.set("sourcex", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			if (!event.isMine() && !_status.connectMode) {
				await game.delayx();
			}
			const target = event.targets[0];
			trigger.targets.push(target);
		},
	},
	lihuo3: {
		trigger: { player: "useCardAfter" },
		vanish: true,
		sourceSkill: "lihuo",
		filter(event, player) {
			return event.card.name == "sha";
		},
		forced: true,
		audio: false,
		async content(event, trigger, player) {
			player.loseHp();
			player.removeSkill("lihuo3");
		},
	},
	chunlao: {
		trigger: { player: "phaseJieshuBegin" },
		audio: 2,
		audioname: ["xin_chengpu"],
		filter(event, player) {
			return player.countCards("h") > 0 && (_status.connectMode || player.countCards("h", "sha") > 0) && !player.getExpansions("chunlao").length;
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt("chunlao"),
					filterCard: get.filter({ name: "sha" }),
					selectCard: [1, Math.max(1, player.countCards("h", "sha"))],
					allowChooseAll: true,
					ai() {
						return 1;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "giveAuto",
				gaintag: ["chunlao"],
			});
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (_status.currentPhase != player) {
						return;
					}
					if (card.name == "sha" && !player.needsToDiscard() && !player.getExpansions("chunlao").length && target.hp > 1) {
						return "zeroplayertarget";
					}
				},
			},
			threaten: 1.4,
		},
		group: "chunlao2",
	},
	chunlao2: {
		enable: "chooseToUse",
		sourceSkill: "chunlao",
		filter(event, player) {
			return event.type == "dying" && event.dying && event.dying.hp <= 0 && player.getExpansions("chunlao").length > 0;
		},
		filterTarget(card, player, target) {
			return target == _status.event.dying;
		},
		direct: true,
		clearTime: true,
		delay: false,
		selectTarget: -1,
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player
				.chooseCardButton({
					prompt: get.translation("chunlao"),
					cards: player.getExpansions("chunlao"),
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			player.logSkill("chunlao", target);
			await player.loseToDiscardpile({
				cards: result.links,
			});
			event.type = "dying";
			await target.useCard({
				card: get.autoViewAs({ name: "jiu", isCard: true }),
				targets: [target],
			});
		},
		ai: {
			order: 6,
			skillTagFilter(player) {
				return player.getExpansions("chunlao").length > 0;
			},
			save: true,
			result: {
				target: 3,
			},
			threaten: 1.6,
		},
	},
	chunlao2_old: {
		trigger: { global: "dying" },
		sourceSkill: "chunlao",
		//priority:6,
		filter(event, player) {
			return event.player.hp <= 0 && player.storage.chunlao.length > 0;
		},
		async cost(event, trigger, player) {
			const att = get.attitude(player, trigger.player);

			event.result = await player
				.chooseCardButton({
					prompt: get.prompt("chunlao", trigger.player),
					cards: player.storage.chunlao,
					ai(button) {
						if (_status.event.att > 0) {
							return 1;
						}
						return 0;
					},
				})
				.set("att", att)
				.forResult();

			event.result.cards = event.result.links;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const cards = event.cards;
			player.$throw(cards);
			player.storage.chunlao.remove(cards[0]);
			cards[0].discard();
			player.syncStorage("chunlao");
			await trigger.player.useCard({
				card: get.autoViewAs({ name: "jiu", isCard: true }),
				targets: [trigger.player],
			});
			if (!player.storage.chunlao.length) {
				player.unmarkSkill("chunlao");
			} else {
				player.markSkill("chunlao");
			}
		},
		ai: {
			expose: 0.2,
		},
	},
};

export const translate = {
	chengpu: "程普",
	chunlao: "醇醪",
	chunlao2: "醇醪",
	chunlao_info: "结束阶段开始时，若你没有“醇”，你可以将至少一张【杀】置于你的武将牌上，称为“醇”。当一名角色处于濒死状态时，你可以移去一张“醇”，视为该角色使用一张【酒】。",
	lihuo: "疠火",
	lihuo_info: "当你声明使用普通【杀】后，你可以将此【杀】改为火【杀】。若以此法使用的【杀】造成了伤害，则此【杀】结算后你失去1点体力；你使用火【杀】选择目标后，可以额外指定一个目标。",
	"#lihuo1": "将士们，引火对敌！",
	"#lihuo2": "和我同归于尽吧！",
	"#chunlao1": "唉，帐中不可无酒啊！",
	"#chunlao2": "无碍，且饮一杯！",
	"#chengpu:die": "没，没有酒了……",
};

export const characterTitle = {
	chengpu: "三朝虎臣",
};

export const characterIntro = {
	chengpu: "字德谋，右北平土垠人。历仕孙坚、孙策、孙权三任君主。孙策死后，他与张昭等人共同辅佐孙权，并讨伐江东境内的山贼，功勋卓著。被人们尊称为“程公”。",
};

export const rank = "d";

export const rarity = "junk";
