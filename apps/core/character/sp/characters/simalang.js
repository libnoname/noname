import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simalang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["junbing", "quji"],
		names: "司马|朗",
	},
};

export const skill = {
	quji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			return player.getDamagedHp();
		},
		filterTarget(card, player, target) {
			return target.hp < target.maxHp;
		},
		filter(event, player) {
			return player.hp < player.maxHp;
		},
		selectTarget() {
			return [1, ui.selected.cards.length];
		},
		complexSelect: true,
		check(card) {
			if (get.color(card) == "black") {
				return -1;
			}
			return 9 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target, targets, cards } = event;
			await target.recover();
			if (target == targets[targets.length - 1]) {
				for (let i = 0; i < cards.length; i++) {
					if (get.color(cards[i], player) == "black") {
						await player.loseHp();
						break;
					}
				}
			}
		},
		ai: {
			result: {
				target: 1,
			},
			order: 6,
		},
	},
	junbing: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player.countCards("h") <= 1 && (player == event.player || player.hasSkill("junbing"));
		},
		async cost(event, trigger, player) {
			event.result = await trigger.player
				.chooseBool(player == trigger.player ? get.prompt(event.skill) : "是否响应" + get.translation(player) + "的【郡兵】？", "摸一张牌" + (player == trigger.player ? "" : "，将所有手牌交给" + get.translation(player) + "，然后其交给你等量张牌"))
				.set("ai", () => get.event().choice)
				.set(
					"choice",
					(function () {
						let num = player.countCards("h"),
							att = get.attitude(trigger.player, player);
						if (num == 0) {
							return true;
						}
						if (num == 1) {
							return att > -1;
						}
						if (num == 2) {
							return att > 0;
						}
						return att > 1;
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			if (target != player) {
				game.log(target, "响应了", player, "的", "#g【郡兵】");
			}
			await target.draw();
			let cards = target.getCards("h");
			if (target == player || !cards.length) {
				return;
			}
			await target.give(cards, player);
			let num = cards.length,
				result;
			if (player.countCards("he") > num) {
				result = await player
					.chooseCard("郡兵：请还给" + get.translation(target) + get.translation(num) + "张牌", "he", true, num)
					.set("ai", card => {
						let player = _status.event.player,
							target = get.event().target;
						if (get.attitude(player, target) <= 0) {
							if (card.name == "du") {
								return 30;
							}
							return -get.value(card);
						}
						return 6 - get.value(card);
					})
					.set("target", target)
					.forResult();
			} else {
				result = {
					bool: player.hasCard(i => true, "he"),
					cards: player.getCards("he"),
				};
			}
			if (result.bool) {
				await player.give(result.cards, target);
			}
		},
	},
	xiongyi: {
		skillAnimation: true,
		animationColor: "gray",
		enable: "phaseUse",
		audio: 2,
		limited: true,
		filterTarget(card, player, target) {
			if (get.mode() == "guozhan") {
				if (player == target) {
					return true;
				}
				if (player.identity == "unknown") {
					if (!player.wontYe("qun")) {
						return false;
					}
					return target.identity == "qun";
				}
				return target.isFriendOf(player);
			} else {
				return true;
			}
		},
		multitarget: true,
		multiline: true,
		selectTarget() {
			if (get.mode() == "guozhan") {
				return -1;
			}
			return [1, Infinity];
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await game.asyncDraw(event.targets, 3);
			if (player.isDamaged()) {
				if (get.mode() == "guozhan") {
					if (player.isMinor(true)) {
						await player.recover();
					}
				} else if (player.isMinHp()) {
					await player.recover();
				}
			}
		},
		ai: {
			order: 1,
			result: {
				target(player) {
					var num = player.countCards("h");
					if (player.hp == 1) {
						return 1;
					}
					if (player.hp == 2 && num <= 2) {
						return 1;
					}
					if (player.hp == 3 && num <= 1) {
						return 1;
					}
					if (game.phaseNumber < game.players.length * 2) {
						return 0;
					}
					if (player.hasUnknown()) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	gzshushen: {
		audio: "shushen",
		trigger: { player: "recoverAfter" },
		direct: true,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return player != current && player.sameIdentityAs(current);
			});
		},
		async content(event, trigger, player) {
			event.num = trigger.num || 1;
			while (true) {
				const result = await player
					.chooseTarget(get.prompt2("gzshushen"), function (card, player, target) {
						return target != player && player.sameIdentityAs(target);
					})
					.set("ai", function (target) {
						return get.attitude(_status.event.player, target);
					})
					.forResult();
				if (result.bool) {
					player.logSkill("gzshushen", result.targets);
					await result.targets[0].draw();
					if (event.num > 1) {
						event.num--;
						continue;
					}
				}
				break;
			}
		},
		ai: {
			threaten: 0.8,
			expose: 0.1,
		},
	},
	shushen: {
		audio: 2,
		trigger: { player: "recoverAfter" },
		filter(event, player) {
			return game.hasPlayer(current => current != player) && event.num > 0;
		},
		getIndex: event => event.num,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].chooseDrawRecover(2, true);
		},
		ai: {
			threaten: 0.8,
			expose: 0.1,
		},
	},
	shenzhi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		check(event, player) {
			if (player.hp > 2) {
				return false;
			}
			var cards = player.getCards("h");
			if (cards.length < player.hp) {
				return false;
			}
			if (cards.length > 3) {
				return false;
			}
			for (var i = 0; i < cards.length; i++) {
				if (get.value(cards[i]) > 7 || get.tag(cards[i], "recover") >= 1) {
					return false;
				}
			}
			return true;
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		preHidden: true,
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			event.bool = cards.length >= player.hp;
			await player.discard(cards);
			if (event.bool) {
				await player.recover();
			}
		},
	},
};

export const translate = {
	simalang: "司马朗",
	shushen: "淑慎",
	shenzhi: "神智",
	xiongyi: "雄异",
	junbing: "郡兵",
	quji: "去疾",
	quji_info: "出牌阶段限一次，你可以弃置X张牌（X为你已损失的体力值），然后令至多X名已受伤的角色各回复1点体力。若你以此法弃置的牌中有黑色牌，你失去1点体力。",
	junbing_info: "一名角色的结束阶段开始时，若其手牌数不大于1，该角色可以摸一张牌。若如此做，该角色将所有手牌交给你，然后你交给其等量的牌。",
	xiongyi_info: "限定技，出牌阶段，你可以选择任意名角色，这些角色各摸三张牌。然后若你的体力值最小，你回复1点体力。",
	xiongyi_info_guozhan: "限定技，出牌阶段，你可以令与你势力相同的所有角色各摸三张牌，然后若你的势力是角色最少的势力（或之一），则你回复1点体力。",
	shenzhi_info: "准备阶段开始时，你可以弃置所有手牌。若你以此法弃置的牌数不小于X，你回复1点体力（X为你的体力值）。",
	shushen_info: "当你回复1点体力时，你可以令一名其他角色选择回复1点体力或摸两张牌。",
	"#junbing1": "男儿慷慨，军中豪迈。",
	"#junbing2": "郡国当有搜狩习战之备。",
	"#quji1": "若不去兵之疾，则将何以守国？",
	"#quji2": "愿为将士，略尽绵薄。",
	"#simalang:die": "微功未效，有辱国恩……",
	"#shushen1": "船到桥头自然直。",
	"#shushen2": "妾身无恙，相公请安心征战。",
	"#shenzhi1": "子龙将军，一切都托付给你了。",
	"#shenzhi2": "阿斗，相信妈妈，没事的。",
};

export const characterTitle = {
	simalang: "再世神农",
};

export const characterIntro = {
	simalang: "字伯达，“司马八达”之一。曹操任司空后，司马朗被辟为司空属官，又历任成皋令、堂阳长、元城令、丞相主簿、兖州刺史等职，所在皆有政绩，深受百姓爱戴。后司马朗与夏侯惇、臧霸等征讨吴国，到达居巢。军队中流行瘟疫，司马朗亲自去视察，派送医药，因此染病去世。",
};

export const rank = "bm";

export const rarity = "rare";
