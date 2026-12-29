import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_zhugezhan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["old_zuilun", "old_fuyin"],
		names: "诸葛|瞻",
		dieAudios: ["zhugezhan"],
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	old_zuilun: {
		audio: "xinfu_zuilun",
		subSkill: {
			e: {},
			h: {},
		},
		enable: "phaseUse",
		usable: 2,
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			var pos = "he";
			if (player.hasSkill("old_zuilun_h")) {
				pos = "e";
			}
			if (player.hasSkill("old_zuilun_e")) {
				pos = "h";
			}
			return target.countGainableCards(player, pos) > 0;
		},
		async content(event, trigger, player) {
			const target = event.target ?? event.targets?.[0];
			if (!target) {
				return;
			}

			let pos = "he";
			if (player.hasSkill("old_zuilun_h")) {
				pos = "e";
			}
			if (player.hasSkill("old_zuilun_e")) {
				pos = "h";
			}

			const result = await player
				.gainPlayerCard({
					target,
					position: pos,
					forced: true,
				})
				.forResult();
			if (result.bool && result.cards && result.cards.length) {
				await target.draw();
				// @ts-ignore
				const originalPos = result.cards[0].original;
				if (originalPos === "h" || originalPos === "e") {
					player.addTempSkill("old_zuilun_" + originalPos, "phaseUseAfter");
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target: -1,
			},
		},
	},
	old_fuyin: {
		audio: "xinfu_fuyin",
		mod: {
			targetEnabled(card, player, target) {
				if ((card.name == "juedou" || card.name == "sha" || card.name == "huogong") && player != target && player.countCards("h") >= target.countCards("h") && target.hasEmptySlot(2)) {
					return false;
				}
			},
		},
	},
	old_jijun: {
		marktext: "方",
		audio: "xinfu_jijun",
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
		enable: "phaseUse",
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		check(card) {
			var player = _status.event.player;
			if (36 - player.getExpansions("old_jijun").length <= player.countCards("h")) {
				return 1;
			}
			return 5 - get.value(card);
		},
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { cards } = event;
			await player.addToExpansion({
				cards,
				source: player,
				animate: "give",
				gaintag: ["old_jijun"],
			});
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
			combo: "old_fangtong",
		},
	},
	old_fangtong: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		audio: "xinfu_fangtong",
		forced: true,
		skillAnimation: true,
		animationColor: "metal",
		filter(event, player) {
			return player.getExpansions("old_jijun").length > 35;
		},
		async content(event, trigger, player) {
			const winners = player.getFriends();
			game.over(player == game.me || winners.includes(game.me));
		},
		ai: {
			combo: "oldjijun",
		},
	},
	oldanxu: {
		enable: "phaseUse",
		usable: 1,
		multitarget: true,
		audio: 2,
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			var num = target.countCards("h");
			if (ui.selected.targets.length) {
				return num < ui.selected.targets[0].countCards("h");
			}
			var players = game.filterPlayer();
			for (var i = 0; i < players.length; i++) {
				if (num > players[i].countCards("h")) {
					return true;
				}
			}
			return false;
		},
		selectTarget: 2,
		async content(event, trigger, player) {
			const { targets } = event;
			let result;
			let gainner;
			let giver;

			if (targets[0].countCards("h") < targets[1].countCards("h")) {
				gainner = targets[0];
				giver = targets[1];
			} else {
				gainner = targets[1];
				giver = targets[0];
			}

			result = await gainner
				.gainPlayerCard({
					target: giver,
					position: "h",
					visible: true,
					forced: true,
				})
				.forResult();

			if (result.bool && result.links?.length && get.suit(result.links[0]) !== "spade") {
				await player.draw();
			}
		},
		ai: {
			order: 10.5,
			threaten: 2,
			result: {
				target(player, target) {
					var num = target.countCards("h");
					var att = get.attitude(player, target);
					if (ui.selected.targets.length == 0) {
						if (att > 0) {
							return -1;
						}
						var players = game.filterPlayer();
						for (var i = 0; i < players.length; i++) {
							var num2 = players[i].countCards("h");
							var att2 = get.attitude(player, players[i]);
							if (att2 >= 0 && num2 < num) {
								return -1;
							}
						}
						return 0;
					} else {
						return 1;
					}
				},
				player: 0.1,
			},
		},
	},
};

export const translate = {
	old_zhugezhan: "旧诸葛瞻",
	old_zhugezhan_prefix: "旧",
	old_jijun: "集军",
	old_jijun_info: "出牌阶段，你可以将任意张手牌置于武将牌上，称为“方”。",
	old_fangtong: "方统",
	old_fangtong_info: "锁定技，结束阶段，若你的“方”数目不小于36，则以你的阵营胜利结束本局游戏。",
	old_zuilun: "罪论",
	old_zuilun_info: "出牌阶段，你可以获得一名其他角色的一张牌（手牌、装备区各一次），然后该角色摸一张牌。",
	old_fuyin: "父荫",
	old_fuyin_info: "锁定技，若你的装备区里没有防具牌，你不能成为手牌数不小于你的其他角色使用【杀】、【决斗】或【火攻】的目标。",
	oldanxu: "安恤",
	oldanxu_info: "出牌阶段限一次。你可以选择手牌数不相等的两名其他角色，其中手牌少的角色获得手牌多的角色的一张手牌并展示之，然后若此牌不为黑桃，你摸一张牌。",
};

export const characterTitle = {
	old_zhugezhan: "决战邓艾",
};
