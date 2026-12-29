import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_luyusheng: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["nshuaishuang", "nsfengli"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	nshuaishuang: {
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		async content(event, trigger, player) {
			const card = get.cardPile(card => card.name == "tao");
			if (card) {
				await player.gain(card, "gain2");
			} else {
				return;
			}
			game.updateRoundNumber();
			await player.loseHp();
		},
	},
	nsfengli: {
		trigger: { player: "phaseEnd" },
		direct: true,
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(function (current) {
					return current != player && !current.hasSkill("nsfengli_use");
				})
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("nsfengli"), function (card, player, target) {
					return target != player && !target.hasSkill("nsfengli_use");
				})
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target) / (5 + target.countCards("h"));
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("nsfengli", target);
				const cards = player.getCards("h");
				player.addShownCards(cards, "visible_nsfengli");
				player.addSkill("nsfengli2");
				target.addSkill("nsfengli_use");
				target.storage.nsfengli_use = player;
			}
		},
		group: ["nsfengli_draw", "nsfengli_clear"],
		onremove(player) {
			player.removeSkill("nsfengli2");
		},
	},
	nsfengli_draw: {
		trigger: {
			player: ["loseAfter", "hideShownCardsAfter"],
			global: ["gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		direct: true,
		charlotte: true,
		sourceSkill: "nsfengli",
		filter(event, player, name) {
			if (event.name == "hideShownCards") {
				const hs = player.countCards("h");
				return game.hasPlayer(current => current.countCards("h") < hs);
			}
			var num = 0;
			var evt = event.getl(player);
			if (!evt || !evt.gaintag_map) {
				return false;
			}
			var bool = false;
			for (var i in evt.gaintag_map) {
				if (evt.gaintag_map[i].some(tag => tag.indexOf("visible_") == 0)) {
					num++;
				}
			}
			if (event.getg) {
				if (event.name == "gain") {
					if (event.getlx === false && event.gaintag.some(tag => tag.indexOf("visible_") == 0)) {
						num -= event.cards.length;
					}
				} else {
					player.checkHistory("gain", function (evt) {
						if (evt.parent == event && evt.gaintag.some(tag => tag.indexOf("visible_") == 0)) {
							num -= evt.cards.length;
						}
					});
				}
			}
			if (num > 0) {
				const hs = player.countCards("h");
				return game.hasPlayer(current => current.countCards("h") < hs);
			}
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "奉礼：是否令一名手牌数小于你的其他角色摸一张牌？",
					filterTarget(card, player, target) {
						return target !== player && target.countCards("h") < player.countCards("h");
					},
					ai(target) {
						const player = get.player();
						let att = get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						return att;
					},
				})
				.forResult();

			if (result.bool && result.targets?.length) {
				const target = result.targets[0];
				player.logSkill("nsfengli", target);
				await target.draw();
			}
		},
	},
	nsfengli_clear: {
		trigger: { player: "phaseBegin" },
		forced: true,
		sourceSkill: "nsfengli",
		filter(event, player) {
			return player.hasSkill("nsfengli2");
		},
		async content(event, trigger, player) {
			const cards = player.getShownCards();
			if (cards.length > 0) {
				player.hideShownCards(cards);
			}
			player.removeSkill("nsfengli2");
		},
	},
	nsfengli2: {
		onremove(player) {
			player.removeGaintag("nsfengli2");
			game.countPlayer(function (current) {
				if (current.storage.nsfengli_use == player) {
					current.removeSkill("nsfengli_use");
				}
			});
		},
	},
	nsfengli_use: {
		hiddenCard(player, name) {
			if (player == _status.currentPhase) {
				return false;
			}
			var target = player.storage.nsfengli_use;
			var cards = target.getShownCards();
			for (var i of cards) {
				if (get.name(i, target) == name) {
					return true;
				}
			}
			return false;
		},
		enable: ["chooseToUse", "chooseToRespond"],
		charlotte: true,
		onremove: true,
		sourceSkill: "nsfengli",
		filter(event, player) {
			if (player == _status.currentPhase) {
				return false;
			}
			var target = player.storage.nsfengli_use;
			var cards = target.getShownCards();
			for (var i of cards) {
				if (
					event.filterCard(
						{
							name: get.name(i, target),
							nature: get.nature(i, target),
							isCard: true,
						},
						player,
						event
					)
				) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var target = player.storage.nsfengli_use;
				var cards = target.getShownCards();
				return ui.create.dialog("奉礼", cards);
			},
			filter(button, player) {
				var evt = _status.event.getParent();
				var target = player.storage.nsfengli_use;
				return evt.filterCard(
					{
						name: get.name(button.link, target),
						nature: get.nature(button.link, target),
						isCard: true,
					},
					player,
					evt
				);
			},
			check(button) {
				var player = _status.event.player;
				var evt = _status.event.getParent();
				if (evt.dying) {
					return get.attitude(player, evt.dying);
				}
				return 1;
			},
			backup(links, player) {
				var target = player.storage.nsfengli_use;
				return {
					viewAs: {
						name: get.name(links[0], target),
						nature: get.nature(links[0], target),
						isCard: true,
					},
					card: links[0],
					filterCard: () => false,
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						const card = lib.skill.nsfengli_use_backup.card;
						const target = player.storage.nsfengli_use;
						event.target = target;
						player.logSkill("nsfengli", target);
						await player.showCards(card, get.translation(player) + "发动了【奉礼】");
						await target.hideShownCards(card);
					},
				};
			},
			ai: {
				respondSha: true,
				respondhan: true,
				skillTagFilter(player, tag) {
					var name = "s" + tag.slice("respondS".length);
					return lib.skill.nsfengli_use.hiddenCard(player, name);
				},
			},
		},
		ai: {
			order: 8,
			result: { player: 1 },
		},
	},
};

export const translate = {
	ns_luyusheng: "陆郁生",
	nshuaishuang: "怀霜",
	nshuaishuang_info: "锁定技，结束阶段，你从牌堆/弃牌堆获得一张【桃】，然后失去1点体力。",
	nsfengli: "奉礼",
	nsfengli2: "奉礼",
	nsfengli_draw: "奉礼",
	nsfengli_clear: "奉礼",
	nsfengli_use: "奉礼",
	nsfengli_info: "回合结束时，你可以选择一名其他角色并展示所有手牌直到你的下回合开始。当该角色于回合外需要使用或打出牌时，其可暗置你的一张明置手牌，然后视为使用或打出之。当你的明置手牌减少时，你可令一名手牌数小于你的角色摸一张牌。",
};

export const characterTitle = {
	ns_luyusheng: "#g猫咪大院 - 魚と水",
};

export const rank = "bp";

export const rarity = "epic";
