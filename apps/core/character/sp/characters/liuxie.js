import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuxie: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["tianming", "mizhao", "twzhuiting"],
		isZhugong: true,
	},
};

export const skill = {
	tianming_caoteng: { audio: true },
	tianming: {
		audio: 2,
		audioname2: { caoteng: "tianming_caoteng" },
		trigger: { target: "useCardToTargeted" },
		check(event, player) {
			var cards = player.getCards("h");
			if (cards.length <= 2) {
				for (var i = 0; i < cards.length; i++) {
					if (cards[i].name == "shan" || cards[i].name == "tao") {
						return false;
					}
				}
			}
			return true;
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		async content(event, trigger, player) {
			await player.chooseToDiscard(2, true, "he");
			await player.draw(2);
			const players = game.filterPlayer();
			players.sort(function (a, b) {
				return b.hp - a.hp;
			});
			if (players[0].hp > players[1].hp && players[0] != player) {
				const boolNext = players[0].chooseBool(get.prompt2("tianming"));
				const result = await boolNext.forResult();
				if (result.bool) {
					await players[0].chooseToDiscard(2, true, "he");
					await players[0].draw(2);
				}
			} else {
				event.finish();
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name == "sha") {
						return [1, 0.5];
					}
				},
			},
		},
	},
	mizhao: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		selectCard: -1,
		filterTarget(card, player, target) {
			return player != target;
		},
		discard: false,
		lose: false,
		delay: false,
		ai: {
			order: 1,
			result: {
				player: 0,
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (player.countCards("h") > 1) {
						return 1;
					}
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i].countCards("h") && players[i] != target && players[i] != player && get.attitude(player, players[i]) < 0) {
							break;
						}
					}
					if (i == players.length) {
						return 1;
					}
					return -2 / (target.countCards("h") + 1);
				},
			},
		},
		async content(event, trigger, player) {
			const { targets, cards } = event;
			event.target1 = targets[0];
			await player.give(cards, targets[0], false);
			if (!targets[0].countCards("h")) {
				event.finish();
				return;
			}
			const players = game.filterPlayer();
			let i;
			for (i = 0; i < players.length; i++) {
				if (players[i] != event.target1 && players[i] != player && event.target1.canCompare(players[i])) {
					break;
				}
			}
			if (i == players.length) {
				event.finish();
				return;
			}
			const result = await player
				.chooseTarget(true, "选择拼点目标", function (card, player, target) {
					return _status.event.target1.canCompare(target) && target != player;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					var eff = get.effect(target, { name: "sha" }, _status.event.target1, player);
					var att = get.attitude(player, target);
					if (att > 0) {
						return eff - 10;
					}
					return eff;
				})
				.set("target1", event.target1)
				.set("forceDie", true)
				.forResult();
			if (result.targets.length) {
				event.target2 = result.targets[0];
				event.target1.line(event.target2);
				const compareResult = await event.target1.chooseToCompare(event.target2).forResult();
				if (!compareResult.tie) {
					if (compareResult.bool) {
						if (event.target1.canUse({ name: "sha", isCard: true }, event.target2, false)) {
							await event.target1.useCard({ name: "sha", isCard: true }, event.target2);
						}
					} else if (event.target2.canUse({ name: "sha", isCard: true }, event.target1, false)) {
						await event.target2.useCard({ name: "sha", isCard: true }, event.target1);
					}
				}
			} else {
				event.finish();
			}
		},
	},
};

export const translate = {
	liuxie: "刘协",
	tianming: "天命",
	mizhao: "密诏",
	tianming_info: "当你成为【杀】的目标后，你可以弃置两张牌（不足则全弃，无牌则不弃），然后摸两张牌；若此时全场体力值最多的角色仅有一名且不是你，该角色也可以如此做。",
	mizhao_info: "出牌阶段限一次，你可以将所有手牌交给一名其他角色。若如此做，你令该角色与你指定的另一名有手牌的角色拼点，拼点赢的角色视为对没赢的角色使用一张【杀】。",
	"#tianming_caoteng": "天命在彼，事莫强为。",
	"#tianming1": "朕乃大汉皇帝，天命之子！",
	"#tianming2": "皇汉国祚，千年不息！",
	"#mizhao1": "爱卿世受皇恩，堪此重任。",
	"#mizhao2": "此诏事关重大，切记小心行事。",
	"#liuxie:die": "为什么，不把复兴汉室的权力交给我……",
};

export const characterTitle = {
	liuxie: "受困天子",
};

export const characterIntro = {
	liuxie: "字伯和，又字合。汉族，祖籍沛县，生于洛阳。汉灵帝第三子，被董卓迎立为帝。董卓被王允和吕布诛杀后，董卓部将李傕等攻入长安，再次挟持了他，后来逃出长安。公元196年，曹操控制了刘协，并迁都许昌，“挟天子以令诸侯”。公元220年，曹操病死，刘协被曹丕控制，随后被迫禅让于曹丕。",
};

export const rank = "bp";

export const rarity = "rare";
