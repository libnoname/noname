import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kyouko: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kyouko_rongzhu", "kyouko_gongmian"],
		names: "伊座并|杏子",
	},
};

export const skill = {
	//伊座并杏子
	kyouko_rongzhu: {
		trigger: { global: "gainEnd" },
		filter(event, player) {
			if (player == event.player || event.getParent().name == "kyouko_rongzhu") {
				return false;
			}
			let evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.length > 0;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			await player.draw();
			const target = trigger.player;
			if (player.countCards("he") < 1 || !target.isIn()) {
				return;
			}
			const result = await player.chooseCard("he", true, "将一张牌交给" + get.translation(target)).forResult();
			if (result.bool) {
				await player.give(result.cards, trigger.player);
				const currentPhase = _status.currentPhase;
				let name;
				if (currentPhase == player) {
					name = "kyouko_rongzhu_me";
					player.addTempSkill(name);
					player.addMark(name, 1, false);
				} else if (currentPhase == trigger.player) {
					name = "kyouko_rongzhu_notme";
					currentPhase.addTempSkill(name);
					currentPhase.addMark(name, 1, false);
				}
			}
		},
		subSkill: {
			me: {
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("kyouko_rongzhu_me");
					},
				},
				intro: { content: "手牌上限+#" },
				onremove: true,
			},
			notme: {
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("kyouko_rongzhu_notme");
						}
					},
				},
				intro: { content: "使用杀的次数上限+#" },
				onremove: true,
			},
		},
	},
	kyouko_gongmian: {
		enable: "phaseUse",
		prompt: "出牌阶段，你可以选择一名未以此法选择过的角色，若其手牌：大于你，你获得其一张牌，然后交给其一张牌；小于你，其交给你一张牌，然后你交给其一张牌；等于你，你与其各摸一张牌。",
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && lib.skill.kyouko_gongmian.filterTarget(null, player, current);
			});
		},
		filterTarget(card, kyouko, hina) {
			if (kyouko == hina || kyouko.getStorage("kyouko_gongmian").includes(hina)) {
				return false;
			}
			let hs = hina.countCards("he");
			if (hs == 0) {
				return kyouko.countCards("h") == 0;
			}
			return true;
		},
		async content(event, trigger, player) {
			const { target, targets } = event;
			player.markAuto("kyouko_gongmian", targets);
			const hs = player.countCards("h");
			const ts = target.countCards("h");
			player.getHistory("custom").push({ kyouko_gongmian: true });
			let result;
			if (hs > ts) {
				result = await target.chooseCard("he", true, "交给" + get.translation(player) + "一张牌").forResult();
				if (!result.bool) return;
				target.give(result.cards, player);
			} else if (hs == ts) {
				game.asyncDraw([player, target]);
				await game.delayx();
				return;
			} else {
				result = await player.gainPlayerCard(target, true, "he").forResult();
				if (!result.bool) return;
			}
			if (player.countCards("he") > 0) {
				result = await player.chooseCard("he", true, "交给" + get.translation(target) + "一张牌").forResult();
				if (result.bool) {
					player.give(result.cards, target);
				}
			}
		},
		intro: {
			content: "已与$共勉",
		},
		group: ["kyouko_gongmian_use", "kyouko_gongmian_discard"],
		ai: {
			order: 6,
			result: {
				target(player, target) {
					if (
						player.getHistory("custom", function (evt) {
							return evt.kyouko_gongmian == true;
						}).length
					) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	kyouko_gongmian_use: {
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.getHistory("custom", function (evt) {
					return evt.kyouko_gongmian == true;
				}).length > 0 &&
				game.hasPlayer(current => {
					return current != player && current.countGainableCards(player, "hej") > 0;
				})
			);
		},
		async cost(event, trigger, player) {
			const num = player.getHistory("custom", function (evt) {
				return evt.kyouko_gongmian == true;
			}).length;
			event.result = await player
				.chooseTarget(get.prompt("kyouko_gongmian"), "获得一名其他角色的至多" + get.cnNumber(num) + "张牌，然后交给其等量的牌", function (card, player, target) {
					return target != player && target.countGainableCards(player, "hej") > 0;
				})
				.set("ai", function (target) {
					let player = _status.event.player,
						att = get.attitude(player, target);
					if (att > 0) {
						return att;
					}
					let he = player.getCards("he");
					if (
						target.countCards("he", function (card) {
							return get.value(card, target) > 7;
						}) &&
						he.length > 0
					) {
						return (
							-att +
							5 -
							Math.min.apply(
								Math,
								he.map(card => {
									return get.value(card, player);
								})
							)
						);
					}
					return 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const num = player.getHistory("custom", function (evt) {
					return evt.kyouko_gongmian == true;
				}).length,
				target = event.targets[0];
			let result = await player.gainPlayerCard(target, "hej", true, [1, num]).forResult();
			if (target.isIn() && result.bool && result.cards && result.cards.length && player.countCards("he") > 0) {
				const num = result.cards.length,
					hs = player.getCards("he");
				if (hs.length <= num) {
					result = { bool: true, cards: hs };
				} else {
					result = await player.chooseCard("he", true, num, "交给" + get.translation(target) + get.cnNumber(num) + "张牌").forResult();
				}
				if (result.bool && result.cards && result.cards.length) {
					player.give(result.cards, target);
				}
			}
		},
	},
	kyouko_gongmian_discard: {
		trigger: { player: "phaseDiscardBegin" },
		filter(event, player) {
			let hs = player.countCards("h");
			return (
				hs > 0 &&
				player.getHistory("custom", function (evt) {
					return evt.kyouko_gongmian == true;
				}).length >= player.hp &&
				game.hasPlayer(current => {
					return current != player && current.countCards("h") < hs;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt("kyouko_gongmian"), "获得一名其他角色的所有手牌，然后将一半的牌交给该角色（向上取整）", function (card, player, target) {
					return target != player && target.countCards("h") < player.countCards("h");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const hs = target.getCards("h");
			if (hs.length > 0) {
				await player.gain(hs, target, "giveAuto", "bySelf");
			}
			if (!target.isIn() || player.countCards("h") < 1) {
				return;
			}
			const playerCards = player.getCards("h"),
				num = Math.ceil(playerCards.length / 2);
			let result;
			if (playerCards.length <= num) {
				result = { bool: true, cards: playerCards };
			} else {
				result = await player.chooseCard("he", true, num, "交给" + get.translation(target) + get.cnNumber(num) + "张牌").forResult();
			}
			if (result.bool && result.cards && result.cards.length) {
				await player.give(result.cards, target);
			}
		},
	},
};

export const translate = {
	key_kyouko: "伊座并杏子",
	kyouko_rongzhu: "容助",
	kyouko_rongzhu_info: "其他角色不因此技能而得到你的牌后，你可摸一张牌，然后交给其一张牌。若其是当前回合角色，则其本回合使用【杀】的次数上限+1；若你是当前回合角色，则你本回合的手牌上限+1。",
	kyouko_gongmian: "共勉",
	kyouko_gongmian_use: "共勉",
	kyouko_gongmian_exchange: "共勉",
	kyouko_gongmian_info: "①出牌阶段，你可以选择一名未以此法选择过的角色，若其手牌：大于你，你获得其一张牌，然后交给其一张牌；小于你，其交给你一张牌，然后你交给其一张牌；等于你，你与其各摸一张牌。②出牌阶段结束时，你可以获得一名其他角色区域内的至多X张牌，然后交给其等量的牌。③弃牌阶段开始时，若X不小于你的体力值，你可以获得一名手牌数少于你的角色的所有手牌，然后将手牌数的一半（向上取整）交给该角色。（X为你本回合内发动过〖共勉①〗的次数）",
};

export const rank = "bp";

export const rarity = "legend";
