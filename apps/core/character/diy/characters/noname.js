import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	noname: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["noname_zhuyuan", "noname_duocai"],
		names: "null|无",
	},
};

export const skill = {
	noname_zhuyuan: {
		charlotte: true,
		enable: "phaseUse",
		position: "he",
		selectCard: 4,
		complexCard: true,
		prompt: "将四张花色各不同的牌交一名角色并令你与其获得【铁骑】和【激昂】直到各自回合结束",
		check(card) {
			if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
				return 0;
			}
			if (!ui.selected.cards.length && card.name == "du") {
				return 20;
			}
			var player = get.owner(card);
			if (ui.selected.cards.length >= Math.max(2, player.countCards("h") - player.hp)) {
				return 0;
			}
			if (player.hp == player.maxHp || player.countCards("h") <= 1) {
				var players = game.filterPlayer();
				for (var i = 0; i < players.length; i++) {
					if (players[i].hasSkill("haoshi") && !players[i].isTurnedOver() && !players[i].hasJudge("lebu") && get.attitude(player, players[i]) >= 3 && get.attitude(players[i], player) >= 3) {
						return 11 - get.value(card);
					}
				}
				if (player.countCards("h") > player.hp) {
					return 10 - get.value(card);
				}
				if (player.countCards("h") > 2) {
					return 6 - get.value(card);
				}
				return -1;
			}
			return 10 - get.value(card);
		},
		filterCard(card, player) {
			var suit = get.suit(card, player);
			for (var i = 0; i < ui.selected.cards.length; i++) {
				if (get.suit(ui.selected.cards[i], player) == suit) {
					return false;
				}
			}
			return true;
		},
		filter(event, player) {
			var suits = [];
			player.countCards("he", function (card) {
				if (suits.length < 4) {
					suits.add(get.suit(card, player));
				}
			});
			if (suits.length < 4) {
				return false;
			}
			var stat = player.getStat();
			if (!stat.noname_zhuyuan) {
				return true;
			}
			return game.hasPlayer(function (current) {
				return current != player && !stat.noname_zhuyuan.includes(current);
			});
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			var stat = player.getStat();
			if (!stat.noname_zhuyuan) {
				return true;
			}
			return !stat.noname_zhuyuan.includes(target);
		},
		discard: false,
		lose: false,
		delay: false,
		derivation: ["noname_retieji", "noname_jiang"],
		async content(event, trigger, player) {
			const stat = player.getStat();
			stat.noname_zhuyuan ??= [];
			stat.noname_zhuyuan.push(event.target);
			await player.give(event.cards, event.target, true);
			game.log(player, "获得了技能", "#g【铁骑】");
			player.addTempSkill("noname_retieji", {
				player: "phaseAfter",
			});
			game.log(player, "获得了技能", "#g【激昂】");
			player.addTempSkill("noname_jiang", {
				player: "phaseAfter",
			});
			game.log(event.target, "获得了技能", "#g【铁骑】");
			event.target.addTempSkill("noname_retieji", {
				player: "phaseAfter",
			});
			game.log(event.target, "获得了技能", "#g【激昂】");
			event.target.addTempSkill("noname_jiang", {
				player: "phaseAfter",
			});
		},
		mod: {
			targetInRange(card, player) {
				var stat = player.getStat();
				if (stat.noname_zhuyuan) {
					return true;
				}
			},
			cardUsable(card, player) {
				var stat = player.getStat();
				if (!stat.noname_zhuyuan) {
					return Infinity;
				}
			},
		},
		ai: {
			order: 5,
			result: {
				target: 10,
			},
		},
	},
	noname_retieji: {
		inherit: "retieji",
		mark: true,
		marktext: "<img style=width:21px src=" + lib.assetURL + "image/character/noname_machao.png>",
		intro: {
			name: "小无·铁骑",
			content: "你使用【杀】指定一名角色为目标后，可以进行一次判定并令该角色的非锁定技失效直到回合结束，除非该角色弃置一张与判定结果花色相同的牌，否则不能使用【闪】抵消此【杀】。",
		},
	},
	noname_jiang: {
		inherit: "jiang",
		mark: true,
		marktext: "<img style=width:21px src=" + lib.assetURL + "image/character/noname_sunce.png>",
		intro: {
			name: "小无·激昂",
			content: "每当你使用（指定目标后）或被使用（成为目标后）一张【决斗】或红色的【杀】时，你可以摸一张牌。",
		},
	},
	noname_duocai: {
		charlotte: true,
		trigger: {
			global: ["loseAfter", "gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter", "cardsDiscardAfter"],
		},
		filter(event, player) {
			return game.hasPlayer2(i => i !== player && event.getd(i, "cards2").length);
		},
		direct: true,
		async content(event, trigger, player) {
			let result;

			if (trigger.delay == false && player != game.me && !player.isOnline()) {
				await game.delayx();
			}

			const cards = game.filterPlayer2(i => i !== player && trigger.getd(i, "cards2").length).flatMap(target => trigger.getd(target, "cards2"));

			result = await player
				.chooseButton({
					createDialog: [get.prompt2("noname_duocai"), cards],
					selectButton: [1, cards.length],
					ai(button) {
						return get.value(button.link);
					},
				})
				.forResult();

			if (!result.bool) {
				return;
			}

			player.logSkill("noname_duocai");
			await player.gain({
				cards: result.links,
				animate: "gain2",
			});

			if (result.links?.length && result.links.length <= 2) {
				if (result.links.length == 2) {
					await player.draw();
				} else {
					await player.recover();
				}
				return;
			}

			const filterTarget = (card, player, target) => {
				return target !== player && target.countDiscardableCards(player, "hej") > 0;
			};

			if (!game.hasPlayer(current => filterTarget(null, player, current))) {
				return;
			}

			result = await player
				.chooseTarget({
					prompt: "弃置一名其他角色区域内的一张牌",
					forced: true,
					filterTarget,
					ai(target) {
						const player = _status.event.player;
						return get.effect(target, { name: "guohe" }, player, player);
					},
				})
				.forResult();

			if (result.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				await player.discardPlayerCard({
					target,
					position: "hej",
					forced: true,
				});
			}
		},
	},
};

export const translate = {
	noname: "小无",
	noname_zhuyuan: "祝愿",
	noname_zhuyuan_info: `①每回合每名角色限一次。出牌阶段，你可以将四张花色各不相同的牌交给一名其他角色。你与其获得技能${get.poptip("retieji")}和${get.poptip("jiang")}至各自的回合结束。②锁定技，若你于当前回合内：未发动过〖祝愿①〗，则你使用牌无次数限制，否则你使用牌无距离限制。`,
	noname_duocai: "多彩",
	noname_duocai_info: "其他角色的牌进入弃牌堆后，你可以获得之。若你以此法得到的牌数：大于2，你弃置一名角色区域内的一张牌；等于2，你摸一张牌；小于2，你回复1点体力。",
};

export const characterIntro = {
	noname: "无名杀的吉祥物。<br>画师：空城<br>技能设计：李木子",
};

export const rank = "s";

export const rarity = "legend";
