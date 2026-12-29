import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhanggong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xinfu_zhenxing", "xinfu_qianxin"],
	},
};

export const skill = {
	xinfu_zhenxing: {
		audio: 2,
		trigger: {
			player: ["damageEnd", "phaseJieshuBegin"],
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl("一张", "两张", "三张", "cancel2")
				.set("prompt", get.prompt2(event.skill))
				.set("ai", function () {
					return 0;
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index + 1,
			};
		},
		async content(event, trigger, player) {
			const cards = get.cards(event.cost_data);
			await game.cardsGotoOrdering(cards);
			let result = await player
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
			if (result.bool) {
				await player.gain(result.links, "gain2");
			}
		},
	},
	xinfu_qianxin: {
		audio: 2,
		group: ["xinfu_qianxin2"],
		enable: "phaseUse",
		usable: 1,
		onChooseToUse(event) {
			if (!game.online) {
				var num1 = game.players.length - 1;
				var player = event.player;
				var num2 = ui.cardPile.childElementCount;
				var num3 = num2;
				if (num1 > num2) {
					num3 = 0;
				} else if (player.storage.xinfu_qianxin) {
					for (var i = 0; i < num2; i++) {
						if (player.storage.xinfu_qianxin.includes(ui.cardPile.childNodes[i])) {
							num3 = 0;
							break;
						}
					}
				}
				event.set("qianxinNum", num3);
			}
		},
		filter(event, player) {
			return event.qianxinNum && event.qianxinNum > 0;
		},
		filterTarget(card, player, target) {
			return target != player;
		},
		filterCard: true,
		selectCard() {
			var num1 = game.players.length - 1;
			var num2 = _status.event.qianxinNum;
			return [1, Math.floor(num2 / num1)];
		},
		discard: false,
		check() {
			return -1;
		},
		delay: false,
		lose: false,
		prompt() {
			return "选择一名角色并将任意张手牌放置于牌堆中" + get.cnNumber(game.players.length) + "倍数的位置（先选择的牌在上）";
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.$throw(cards.length);
			player.storage.xinfu_qianxin = cards.slice(0);
			player.storage.xinfu_qianxin2 = target;
			game.log(player, "把", get.cnNumber(cards.length), "张牌放在了牌堆里");
			await player.lose(cards, ui.cardPile).set("insert_index", function (event, card) {
				const num1 = game.players.length,
					i = event.cards.indexOf(card);
				const num3 = num1 * (i + 1) - 1;
				return ui.cardPile.childNodes[num3];
			});
			await game.delayx();
		},
		ai: {
			order: 1,
			result: {
				target: -1,
			},
		},
	},
	xinfu_qianxin2: {
		subSkill: {
			dis: {
				mod: {
					maxHandcard(player, num) {
						return num - 2;
					},
				},
				sub: true,
			},
		},
		forced: true,
		locked: false,
		audio: "xinfu_qianxin",
		logTarget: "player",
		sourceSkill: "xinfu_qianxin",
		trigger: {
			global: "phaseDiscardBegin",
		},
		filter(event, player) {
			if (player.storage.xinfu_qianxin2 != event.player) {
				return false;
			}
			if (!player.storage.xinfu_qianxin) {
				return false;
			}
			var hs = event.player.getCards("h");
			var cs = player.storage.xinfu_qianxin;
			var bool = false;
			var history = event.player.getHistory("gain");
			for (var i = 0; i < history.length; i++) {
				for (var j = 0; j < history[i].cards.length; j++) {
					var card = history[i].cards[j];
					if (hs.includes(card) && cs.includes(card)) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			delete player.storage.xinfu_qianxin2;
			let result;
			if (player.countCards("h") >= 4) {
				result = { index: 1 };
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", ["令" + get.translation(player) + "将手牌摸至四张", "令自己本回合的手牌上限-2"])
					.set("ai", function () {
						const player = _status.event.player;
						const source = _status.event.getParent().player;
						if (get.attitude(player, source) > 0) {
							return 0;
						}
						if (player.hp - player.countCards("h") > 1) {
							return 1;
						}
						return [0, 1].randomGet();
					})
					.forResult();
			}
			if (typeof result.index == "number") {
				if (result.index == 0) {
					await player.drawTo(4);
				} else {
					target.addTempSkill("xinfu_qianxin2_dis");
				}
			}
		},
	},
};

export const translate = {
	zhanggong: "张恭",
	xinfu_zhenxing: "镇行",
	xinfu_zhenxing_info: "结束阶段开始时或当你受到伤害后，你可以观看牌堆顶的至多三张牌，然后你获得其中与其余牌花色均不相同的一张牌。",
	xinfu_qianxin: "遣信",
	xinfu_qianxin_info: "出牌阶段限一次，若牌堆中没有“信”，你可以选择一名角色并将任意张手牌放置于牌堆中X倍数的位置（X为存活人数），称为“信”。该角色的弃牌阶段开始时，若其手牌区内有于本回合内获得过的“信”，其选择一项：令你将手牌摸至四张；本回合手牌上限-2。",
	xinfu_qianxin2: "遣信",
	xinfu_qianxin2_info: "",
	"#xinfu_zhenxing1": "东征西讨，募军百里挑一。",
	"#xinfu_zhenxing2": "众口铄金，积毁销骨。",
	"#xinfu_qianxin1": "兵困绝地，将至如归！",
	"#xinfu_qianxin2": "临危之际，速速来援！",
	"#zhanggong:die": "大漠孤烟，孤立无援啊……",
};

export const characterTitle = {
	zhanggong: "西域长歌",
};

export const characterIntro = {
	zhanggong: "张恭（生卒年不详），三国时期魏国大臣，与子张就一同闻名于西域。官至西域戊己校尉、关内侯，赠执金吾。初为敦煌郡功曹。东汉末河西大乱，太守马艾卒官，他被众人推为代理长史，遂派儿子张就请曹操委任太守，直至新太守到任。魏文帝时拜西域戊己校尉。魏明帝时去世。",
};

export const rank = "b";

export const rarity = "rare";
