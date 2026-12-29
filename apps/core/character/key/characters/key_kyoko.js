import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kyoko: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kyoko_juwu", "kyoko_zhengyi"],
		names: "岬|镜子",
	},
};

export const skill = {
	//岬镜子
	kyoko_juwu: {
		trigger: {
			global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		filter(event, player) {
			if (player == _status.currentPhase) {
				return false;
			}
			let cards = event.getd();
			if (!cards.length) {
				return false;
			}
			cards.removeArray(event.getd(player));
			for (const card of cards) {
				if (get.position(card, true) == "d" && get.type(card, null, false) == "equip") {
					return true;
				}
			}
			return false;
		},
		autodelay(event, player) {
			return event.delay === false;
		},
		async cost(event, trigger, player) {
			let cards = trigger.getd();
			cards.removeArray(trigger.getd(player));
			cards = cards.filter(card => {
				if (get.position(card, true) == "d" && get.type(card, null, false) == "equip") {
					return true;
				}
			});
			const result = await player
				.chooseButton([get.prompt(event.skill), cards], [1, cards.length])
				.set("ai", () => {
					return 1;
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cards: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			await player.gain(event.cards, "gain2", "log");
		},
	},
	kyoko_zhengyi: {
		locked: true,
		group: ["kyoko_jingce", "kyoko_shelie", "kyoko_zhiheng"],
		count(player) {
			let list = [];
			player.countCards("e", card => {
				list.add(get.suit(card, player));
			});
			return list.length;
		},
	},
	kyoko_jingce: {
		trigger: { player: ["phaseUseEnd", "phaseJieshuBegin"] },
		filter(event, player) {
			let num = lib.skill.kyoko_zhengyi.count(player);
			if (!num || (event.name == "phaseUse") == num > 3) {
				return false;
			}
			return (
				player.getHistory("useCard", function (evt) {
					return event.name != "phaseUse" || evt.getParent("phaseUse") == event;
				}).length >= player.hp
			);
		},
		frequent: true,
		async content(event, trigger, player) {
			if (trigger.name == "phaseUse") {
				await player.draw(2);
				return;
			}
			const history = player.getHistory("useCard");
			const list = [];
			for (const i of history) {
				list.add(get.suit(i.card));
				if (list.length >= player.hp) {
					break;
				}
			}
			if (list.length >= player.hp) {
				const next1 = player.phaseDraw();
				event.next.remove(next1);
				trigger.getParent().next.push(next1);
				const next2 = player.phaseUse();
				event.next.remove(next2);
				trigger.getParent().next.push(next2);
			} else {
				const result = await player.chooseControl("摸牌阶段", "出牌阶段").set("prompt", "精策：选择要执行的额外阶段").forResult();
				if (result.index == 0) {
					const next = player.phaseDraw();
					event.next.remove(next);
					trigger.getParent().next.push(next);
				} else {
					const next = player.phaseUse();
					event.next.remove(next);
					trigger.getParent().next.push(next);
				}
			}
		},
	},
	kyoko_shelie: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed && lib.skill.kyoko_zhengyi.count(player) > 1;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			event.cards = get.cards(5);
			game.cardsGotoOrdering(event.cards);
			event.videoId = lib.status.videoId++;
			game.broadcastAll(
				function (player, id, cards) {
					let str;
					if (player == game.me && !_status.auto) {
						str = "涉猎：获取花色各不相同的牌";
					} else {
						str = "涉猎";
					}
					let dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				player,
				event.videoId,
				event.cards
			);
			event.time = get.utc();
			game.addVideo("showCards", player, ["涉猎", get.cardsInfo(event.cards)]);
			game.addVideo("delay", null, 2);
			const result = await player
				.chooseButton([0, 5], true)
				.set("dialog", event.videoId)
				.set("filterButton", function (button) {
					for (let i = 0; i < ui.selected.buttons.length; i++) {
						if (get.suit(ui.selected.buttons[i].link) == get.suit(button.link)) {
							return false;
						}
					}
					return true;
				})
				.set("ai", button => {
					return get.value(button.link, _status.event.player);
				})
				.forResult();
			if (result.bool && result.links) {
				event.cards2 = result.links;
			} else {
				event.finish();
			}
			let time = 1000 - (get.utc() - event.time);
			if (time > 0) {
				await game.delayx(time / 1000);
			}
			game.broadcastAll("closeDialog", event.videoId);
			let cards2 = event.cards2;
			player.gain(cards2, "log", "gain2");
		},
	},
	kyoko_zhiheng: {
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filter(event, player) {
			return lib.skill.kyoko_zhengyi.count(player) > 2;
		},
		prompt() {
			let str = "弃置任意张牌并摸等量的牌";
			if (lib.skill.kyoko_zhengyi.count(_status.event.player) > 3) {
				str += "，若弃置了所有手牌则多摸一张牌。";
			}
			return str;
		},
		filterCard: lib.filter.cardDiscardable,
		discard: false,
		lose: false,
		delay: false,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		check(card) {
			let player = _status.event.player;
			if (get.position(card) == "h") {
				return 8 - get.value(card);
			}
			if (get.position(card) == "e") {
				let subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return player.getHp() - get.value(card);
				}
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard(cards);
			let num = 1;
			const hs = player.getCards("h");
			if (hs.length && lib.skill.kyoko_zhengyi.count(player) >= 4) {
				for (let i = 0; i < hs.length; i++) {
					if (!cards.includes(hs[i])) {
						num = 0;
						break;
					}
				}
			} else {
				num = 0;
			}
			await player.draw(num + cards.length);
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	//音无结弦（3v3）
	yuzuru_bujin: {
		global: "yuzuru_bujin2",
		trigger: { global: "phaseDrawBegin" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.player != player && event.player.isFriendOf(player);
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	yuzuru_bujin2: {
		mod: {
			globalFrom(from, to, num) {
				return (
					num -
					game.countPlayer(current => {
						return current != from && current.hasSkill("yuzuru_bujin") && current.isFriendOf(from);
					})
				);
			},
		},
	},
};

export const translate = {
	key_kyoko: "岬镜子",
	yuzuru_bujin: "步进",
	yuzuru_bujin_info: "锁定技，己方其他角色计算与其他角色的距离-1且摸牌阶段的额定摸牌数+1。",
	kyoko_juwu: "聚物",
	kyoko_juwu_info: "你的回合外，当有装备牌进入弃牌堆后，若这些牌不是从你的区域移动的，则你可以获得这些牌。",
	kyoko_zhengyi: "整遗",
	kyoko_zhengyi_info: `锁定技，若你装备区的花色数：大于等于1，你视为拥有${get.poptip("jingce")}；大于等于2，你视为拥有${get.poptip("shelie")}：大于等于3，你视为拥有${get.poptip("zhiheng")}；大于等于4，你将${get.poptip("jingce")}和${get.poptip("zhiheng")}改为界限突破版本。`,
	kyoko_jingce: "精策",
	kyoko_shelie: "涉猎",
	kyoko_zhiheng: "制衡",
};

export const rank = "bp";

export const rarity = "epic";
