import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_huangchengyan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["nslongyue", "nszhenyin"],
	},
};

export const skill = {
	nslongyue: {
		init: () => {
			game.addGlobalSkill("nslongyue_ai");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("nslongyue", null, null, false), true)) {
				game.removeGlobalSkill("nslongyue_ai");
			}
		},
		trigger: { global: "useCard" },
		filter(event, player) {
			return get.type(event.card, "trick") == "trick" && event.player.getHistory("useCard").indexOf(event) == 0;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
		ai: {
			expose: 0.2,
		},
	},
	nslongyue_ai: {
		mod: {
			aiOrder(player, card, num) {
				if (
					!player.getHistory("useCard").length &&
					get.type(card) == "trick" &&
					game.hasPlayer(function (current) {
						return current.hasSkill("nslongyue") && get.attitude(player, current) >= 0;
					})
				) {
					return num + 6;
				}
			},
		},
		trigger: { player: "dieAfter" },
		filter: () => {
			return !game.hasPlayer(i => i.hasSkill("nslongyue", null, null, false), true);
		},
		silent: true,
		forceDie: true,
		async content(event, trigger, player) {
			game.removeGlobalSkill("nslongyue_ai");
		},
	},
	nszhenyin: {
		trigger: { global: "judge" },
		usable: 1,
		filter(event, player) {
			return _status.currentPhase?.countCards("hs") > 0;
		},
		logTarget() {
			return _status.currentPhase;
		},
		check(event, player) {
			var target = _status.currentPhase;
			var judge = event.judge(event.player.judging[0]);
			var max = 0;
			var hs = target.getCards("h", function (card) {
				var mod2 = game.checkMod(card, target, "unchanged", "cardEnabled2", target);
				if (mod2 != "unchanged") {
					return mod2;
				}
				var mod = game.checkMod(card, target, "unchanged", "cardRespondable", target);
				if (mod != "unchanged") {
					return mod;
				}
				return true;
			});
			for (var i of hs) {
				var num = event.judge(i) - judge;
				if (num > max) {
					max = num;
				}
			}
			var att = get.attitude(player, target);
			if (att > 0) {
				return max > 0;
			}
			if (att < 0) {
				return max <= 0;
			}
			return false;
		},
		async content(event, trigger, player) {
			const target = _status.currentPhase;
			if (
				target?.hasCard(card => {
					const player = _status.currentPhase;
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				}, "hs")
			) {
				const result = await target
					.chooseCard(`${target == trigger.player ? "你" : get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，请打出一张手牌进行改判`, "hs", card => {
						const player = get.player();
						const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod2 != "unchanged") {
							return mod2;
						}
						const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
						if (mod != "unchanged") {
							return mod;
						}
						return true;
					})
					.set("ai", card => {
						const trigger = get.event().getTrigger();
						const { player, judging } = get.event();
						const result = trigger.judge(card) - trigger.judge(judging);
						const attitude = get.attitude(player, trigger.player);
						if (attitude == 0 || result == 0) {
							return 0;
						}
						if (attitude > 0) {
							return result / Math.max(0.1, get.value(card));
						} else {
							return -result / Math.max(0.1, get.value(card));
						}
					})
					.set("judging", trigger.player.judging[0])
					.forResult();
				if (result?.cards?.length) {
					const next = target.respond(result.cards, event.name, "highlight", "noOrdering").set("nopopup", true);
					await next;
					const { cards } = next;
					if (cards?.length) {
						if (trigger.player.judging[0].clone) {
							trigger.player.judging[0].clone.classList.remove("thrownhighlight");
							game.broadcast(function (card) {
								if (card.clone) {
									card.clone.classList.remove("thrownhighlight");
								}
							}, trigger.player.judging[0]);
							game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
						}
						await game.cardsDiscard(trigger.player.judging[0]);
						trigger.player.judging[0] = cards[0];
						trigger.orderingCards.addArray(cards);
						game.log(trigger.player, "的判定牌改为", cards);
						await game.delay(2);
					}
				}
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
};

export const translate = {
	ns_huangchengyan: "黄承彦",
	nslongyue: "龙岳",
	nslongyue_info: "当一名角色使用锦囊牌时，若此牌是其本回合内使用的第一张牌，则你可令其摸一张牌。",
	nszhenyin: "阵引",
	nszhenyin_info: "每回合限一次。一名角色的判定牌生效前，你可令当前回合角色打出一张手牌代替之。",
};

export const characterTitle = {
	ns_huangchengyan: "#g竹邀月",
};

export const rank = "bp";

export const rarity = "epic";
