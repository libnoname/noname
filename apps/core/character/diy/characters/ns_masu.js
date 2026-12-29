import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_masu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["nstanbing", "nsxinzhan"],
	},
};

export const skill = {
	nsxinzhan: {
		enable: "phaseUse",
		filterCard: [1, Infinity],
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		usable: 1,
		selectCard: [1, Infinity],
		check(card) {
			var player = _status.event.player;
			if (
				player.countCards("h") >= 8 &&
				game.hasPlayer(function (current) {
					return current.isDamaged() && get.attitude(player, current) > 3;
				})
			) {
				if (ui.selected.cards.length >= 6) {
					return 0;
				}
				return 1;
			} else {
				if (ui.selected.cards.length >= 2) {
					return 0;
				}
				if (
					player.countCards("h", function (card) {
						return get.value(card) < 0;
					})
				) {
					return 8 - get.value(card, player, "raw");
				} else {
					return 4 - get.value(card, player, "raw");
				}
			}
		},
		discard: false,
		prepare: "give2",
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { target, cards } = event;
			await target.gain({
				cards,
				source: player,
			});
			const num = Math.floor(cards.length / 2);
			if (num >= 3) {
				await target.loseMaxHp({
					forced: true,
				});
			} else if (num) {
				await target.loseHp(num);
			}
		},
		filterTarget(card, player, target) {
			return target != player;
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (ui.selected.cards.length >= 6) {
						if (target.isDamaged()) {
							return 2;
						}
						return 1;
					}
					if (ui.selected.cards.length == 1) {
						return 1;
					}
					return -1;
				},
			},
		},
	},
	nstanbing: {
		trigger: { player: "phaseDrawBegin" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			// step 0
			result = await player
				.chooseToDiscard("h", get.prompt2("nstanbing"))
				.set("ai", card => {
					if (!player.needsToDiscard(1)) {
						return get.translation(card.name).length - 1;
					}
					return 0;
				})
				.set("logSkill", "nstanbing")
				.forResult();
			// step 1
			if (result.bool) {
				await player.draw(get.translation(result.cards[0].name).length);
				player.addTempSkill("nstanbing_sha");
			}
		},
		subSkill: {
			sha: {
				mod: {
					cardEnabled(card, player) {
						if (card.name == "sha") {
							return false;
						}
					},
					cardUsable(card, player) {
						if (card.name == "sha") {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ns_masu: "马谡",
	nstanbing: "谈兵",
	nstanbing_info: "摸牌阶段开始时，你可弃置一张手牌，然后摸X张牌(X为你弃置牌的名称字数)，若如此做，本回合你不可使用或打出【杀】。",
	nsxinzhan: "心战",
	nsxinzhan_info: "出牌阶段限一次，你可将任意张手牌交给一名其他角色，若如此做，该角色失去X点体力(X为你交给其的牌张数的一半，向下取整)，若你给的牌达到六张，则改为该角色失去1点体力上限。",
};

export const characterTitle = {
	ns_masu: "#g修女",
};

export const rank = "bp";

export const rarity = "rare";
