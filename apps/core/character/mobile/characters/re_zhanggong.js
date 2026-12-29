import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhanggong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reqianxin", "rezhenxing"],
		dieAudios: ["zhanggong"],
	},
};

export const skill = {
	//通渠张恭
	rezhenxing: {
		audio: "xinfu_zhenxing",
		trigger: {
			player: ["damageEnd", "phaseJieshuBegin"],
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			const result = await player
				.chooseButton(["【镇行】：请选择要获得的牌", cards])
				.set("filterButton", function (button) {
					var cards = _status.event.cards;
					for (var i = 0; i < cards.length; i++) {
						if (button.link != cards[i] && get.suit(cards[i]) == get.suit(button.link)) {
							return false;
						}
					}
					return true;
				})
				.set("ai", function (button) {
					return get.value(button.link);
				})
				.set("cards", cards)
				.forResult();
			if (result.bool && result.links?.length) {
				await player.gain(result.links, "gain2");
			}
		},
	},
	reqianxin: {
		audio: "xinfu_qianxin",
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		selectCard() {
			return [1, Math.min(2, game.players.length - 1)];
		},
		check(card) {
			return 6 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards } = event;
			var targets = game
				.filterPlayer(function (current) {
					return current != player;
				})
				.randomGets(cards.length);
			var map = [];
			for (var i = 0; i < targets.length; i++) {
				var target = targets[i];
				target.addSkill("reqianxin2");
				target.storage.reqianxin2.push([cards[i], player]);
				map.push([target, cards[i]]);
			}
			game.loseAsync({
				gain_list: map,
				player: player,
				cards: cards,
				giver: player,
				animate: "giveAuto",
			}).setContent("gaincardMultiple");
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	reqianxin2: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "reqianxin",
		init(player, skill) {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		onremove: true,
		filter(event, player) {
			var list = player.storage.reqianxin2;
			if (Array.isArray(list)) {
				var hs = player.getCards("h");
				for (var i = 0; i < list.length; i++) {
					if (hs.includes(list[i][0]) && list[i][1].isIn()) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			while (player.storage.reqianxin2.length) {
				const current = player.storage.reqianxin2.shift();
				const source = current[1];
				if (!source.isIn() || !player.getCards("h").includes(current[0])) {
					continue;
				}
				source.logSkill("reqianxin", player);
				const result = await player
					.chooseControl()
					.set("choiceList", ["令" + get.translation(source) + "摸两张牌", "令自己本回合的手牌上限-2"])
					.set("prompt", get.translation(source) + "发动了【遣信】，请选择一项")
					.set("source", source)
					.set("ai", function () {
						var player = _status.event.player;
						if (get.attitude(player, _status.event.source) > 0) {
							return 0;
						}
						if (player.maxHp - player.countCards("h") > 1) {
							return 1;
						}
						return Math.random() > 0.5 ? 0 : 1;
					})
					.forResult();
				if (result.index == 0) {
					await source.draw(2);
				} else {
					player.addTempSkill("reqianxin3");
					player.addMark("reqianxin3", 2, false);
				}
			}
			player.removeSkill("reqianxin2");
		},
	},
	reqianxin3: {
		onremove: true,
		mod: {
			maxHandcard(player, num) {
				return num - player.countMark("reqianxin3");
			},
		},
	},
};

export const translate = {
	re_zhanggong: "手杀张恭",
	re_zhanggong_prefix: "手杀",
	reqianxin: "遣信",
	reqianxin_info: "出牌阶段限一次，你可将至多两张手牌随机交给等量的其他角色，称为「信」。这些角色的准备阶段开始时，若其手牌中有「信」，则其选择一项：令你摸两张牌，本回合手牌上限-2。",
	rezhenxing: "镇行",
	rezhenxing_info: "结束阶段开始时或当你受到伤害后，你可以观看牌堆顶的三张牌，然后你获得其中与其余牌花色均不相同的一张牌，将剩余牌以原顺序放回牌堆顶。",
};

export const characterTitle = {
	re_zhanggong: "西域长歌",
};

export const rank = "bm";

export const rarity = "rare";
