import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jianggan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbdaoshu", "spdaizui"],
	},
};

export const skill = {
	mbdaoshu: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.mbdaoshu.filterTarget(event, player, target));
		},
		filterTarget(card, player, target) {
			if (!["guozhan", "identity"].includes(get.mode()) && target.isFriendOf(player)) {
				return false;
			}
			return target != player && target.countCards("h") >= 2;
		},
		usable: 1,
		logAudio: () => 1,
		async content(event, trigger, player) {
			var target = event.target;
			var targets = [player],
				names = lib.inpile.randomGets(3);
			if (!names.length) {
				return;
			}
			var map = {};
			names.forEach(name => (map[get.translation(name)] = name));
			if (get.mode() != "identity" && get.mode() != "guozhan") {
				targets.addArray(player.getFriends());
			}
			targets.remove(target);
			targets.sortBySeat();
			var result = await target
				.chooseButton(["盗书：请选择伪装的牌和牌名", target.getCards("h"), [Object.keys(map), "tdnodes"]], 2, true)
				.set("filterButton", button => {
					var map = _status.event.map;
					if (!ui.selected.buttons.length) {
						return true;
					}
					if (typeof button.link == typeof ui.selected.buttons[0].link) {
						return false;
					}
					if (typeof button.link == "string") {
						return get.name(ui.selected.buttons[0].link, false) != map[button.link];
					}
					return map[ui.selected.buttons[0].link] != get.name(button.link, false);
				})
				.set("ai", button => {
					var map = _status.event.map;
					if (!ui.selected.buttons.length) {
						if (typeof button.link == "object") {
							if (Object.values(map).some(name => lib.card.list.some(card => card[0] == get.suit(button.link, false) && card[1] == get.number(button.link, false) && card[2] == name))) {
								return 5;
							}
							return 3.5 + Math.random();
						}
						return 0;
					}
					if (typeof button.link == "string") {
						var cardx = ui.selected.buttons[0].link;
						if (lib.card.list.some(card => card[0] == get.suit(cardx, false) && card[1] == get.number(cardx, false) && card[2] == map[button.link])) {
							return 2 + Math.random();
						}
						return 1;
					}
					return 0;
				})
				.set("map", map)
				.forResult();
			if (result.bool) {
				var guessWinner = [];
				if (typeof result.links[0] == "string") {
					result.links.reverse();
				}
				var OriginCard = result.links[0],
					ChangeName = map[result.links[1]],
					cards = target.getCards("h").slice();
				var card = game.createCard(ChangeName, get.suit(OriginCard, false), get.number(OriginCard, false));
				cards[cards.indexOf(OriginCard)] = card;
				var list = targets.map(target2 => [target2, ["请猜测" + get.translation(target) + "伪装的手牌", cards], true]);
				var result2 = await player
					.chooseButtonOL(list)
					.set("switchToAuto", () => (_status.event.result = "ai"))
					.set("processAI", () => {
						var cards = _status.event.getParent().cards ?? _status.event.dialog.buttons.map(button => button.link);
						var card = cards.find(card => lib.card.list.some(cardx => cardx[2] == card.name) && !lib.card.list.some(cardx => cardx[2] == card.name && cardx[0] == get.suit(card, false) && cardx[0] == get.number(card, false)));
						return {
							bool: true,
							links: [card ? card : cards.randomGet()],
						};
					})
					.set("cards", cards)
					.forResult();
				for (var i in result2) {
					if (result2[i].links?.[0] == card) {
						guessWinner.push((_status.connectMode ? lib.playerOL : game.playerMap)[i]);
					}
				}
				for (const target2 of targets) {
					if (guessWinner.includes(target2)) {
						target2.popup("判断正确", "wood");
						game.log(target2, "猜测", "#g正确");
						game.broadcastAll(() => {
							if (lib.config.background_speak) {
								game.playAudio("skill", "mbdaoshu2");
							}
						});
						target2.line(target);
						await target.damage(1, target2);
					} else {
						target2.popup("判断错误", "fire");
						game.log(target2, "猜测", "#y错误");
						game.broadcastAll(() => {
							if (lib.config.background_speak) {
								game.playAudio("skill", "mbdaoshu3");
							}
						});
						if (target2.countDiscardableCards(target, "h") >= 2) {
							await target2.discard(target2.getDiscardableCards(target, "h").randomGets(2));
						} else {
							await target2.loseHp();
						}
					}
				}
			}
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					return -1 / target.countCards("h");
				},
			},
		},
	},
	spdaizui: {
		audio: 2,
		trigger: { player: "damageBegin2" },
		limited: true,
		logTarget: "source",
		filter(event, player) {
			return event.num >= player.hp && event.source && event.source.isIn() && event.cards && event.cards.filterInD().length > 0;
		},
		prompt2(event) {
			return "防止即将受到的" + get.cnNumber(event.num) + "点伤害，并令" + get.translation(event.source) + "将" + get.translation(event.cards.filterInD()) + "置于武将牌上且回合结束时收回";
		},
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			trigger.source.addSkill("spdaizui2");
			const next = trigger.source.addToExpansion(trigger.cards.filterInD(), "gain2");
			next.gaintag.add("spdaizui2");
			await next;
			trigger.cancel();
		},
	},
	spdaizui2: {
		trigger: { global: "phaseEnd" },
		forced: true,
		charlotte: true,
		sourceSkill: "spdaizui",
		filter(event, player) {
			return player.getExpansions("spdaizui2").length > 0;
		},
		async content(event, trigger, player) {
			var cards = player.getExpansions("spdaizui2");
			await player.gain(cards, "gain2");
			player.removeSkill("spdaizui2");
		},
		marktext: "释",
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
	},
};

export const translate = {
	sp_jianggan: "手杀蒋干",
	sp_jianggan_prefix: "手杀",
	mbdaoshu: "盗书",
	mbdaoshu_info: "出牌阶段限一次，你可以选择一名手牌数不少于两张的敌方角色，其随机获得三个牌名并将一张手牌的牌名伪装成其中一个与原牌名不同的牌名，然后你和队友观看其手牌并猜测其伪装的手牌，猜对的角色对其造成1点伤害，猜错的角色随机弃置两张手牌（手牌数不足两张则改为失去1点体力）。",
	mbdaoshu_info_identity: "出牌阶段限一次，你可以选择一名手牌数不少于两张的其他角色，其随机获得三个牌名并将一张手牌的牌名伪装成其中一个与原牌名不同的牌名，然后你观看其手牌并猜测其伪装的手牌。若猜中，你对其造成1点伤害；若猜错，你随机弃置两张手牌（手牌数不足两张则改为失去1点体力）。",
	mbdaoshu_info_guozhan: "出牌阶段限一次，你可以选择一名手牌数不少于两张的其他角色，其随机获得三个牌名并将一张手牌的牌名伪装成其中一个与原牌名不同的牌名，然后你观看其手牌并猜测其伪装的手牌。若猜中，你对其造成1点伤害；若猜错，你随机弃置两张手牌（手牌数不足两张则改为失去1点体力）。",
	spdaizui: "戴罪",
	spdaizui2: "戴罪",
	spdaizui_info: "限定技，当你受到伤害值不小于体力值的伤害时，你可防止此伤害并将此伤害渠道对应的所有实体牌置于伤害来源的武将牌上，称为“释”。本回合结束时，其获得所有“释”。",
	"#mbdaoshu1": "嗨！不过区区信件，何妨故友一观？",
	"#mbdaoshu2": "幸吾有备而来，不然为汝所戏矣。",
	"#mbdaoshu3": "亏我一世英名，竟上了周瑜的大当。",
	"#spdaizui1": "望丞相权且记过，容干将功折罪啊！",
	"#spdaizui2": "干，谢丞相不杀之恩！",
	"#sp_jianggan:die": "唉！假信害我不浅啊！",
};

export const characterTitle = {
	sp_jianggan: "虚义伪诚",
};

export const rank = "b";

export const rarity = "rare";
