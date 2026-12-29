import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_yangbiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 4,
		skills: ["jsrgzhaohan", "jsrgrangjie", "jsrgyizheng"],
		dieAudios: ["yangbiao"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	//杨彪
	jsrgzhaohan: {
		audio: "zhaohan",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		//locked:false,
		filter(event, player) {
			if (game.shuffleNumber == 0) {
				return player.isDamaged();
			}
			return true;
		},
		async content(event, trigger, player) {
			await player[game.shuffleNumber > 0 ? "loseHp" : "recover"]();
		},
	},
	jsrgrangjie: {
		audio: "rangjie",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.canMoveCard() && event.num > 0;
		},
		check(event, player) {
			return player.canMoveCard(true);
		},
		getIndex: event => event.num,
		async content(event, trigger, player) {
			if (!player.canMoveCard()) {
				return;
			}
			const result = await player.moveCard(true).forResult();
			if (!result?.card) {
				return;
			}
			const suit = get.suit(result.card, false);
			const cards = Array.from(ui.discardPile.childNodes);
			const gains = [];
			const history = game.getGlobalHistory("cardMove", evt => {
				if (evt.name == "lose") {
					return evt.position == ui.discardPile;
				}
				return evt.name == "cardsDiscard";
			});
			for (let i = history.length - 1; i >= 0; i--) {
				let evt = history[i];
				let cards2 = evt.cards.filter(card => {
					return cards.includes(card) && get.suit(card, false) == suit;
				});
				if (cards2.length) {
					gains.addArray(cards2);
					cards.removeArray(cards2);
				}
				if (!cards.length) {
					break;
				}
			}
			if (gains.length) {
				const result = await player
					.chooseButton(["让节：是否获得一张" + get.translation(suit) + "牌？", gains])
					.set("ai", get.buttonValue)
					.forResult();
				if (result?.bool && result?.links?.length) {
					await player.gain(result.links, "gain2");
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (target._jsrgrangjie_aiChecking) {
							return;
						}
						target._jsrgrangjie_aiChecking = true;
						let moveCard = target.canMoveCard(true);
						delete target._jsrgrangjie_aiChecking;
						if (!moveCard || !target.hasFriend()) {
							return;
						}
						let num = 1;
						if (get.attitude(player, target) > 0) {
							if (player.needsToDiscard()) {
								num = 0.5;
							} else {
								num = 0.3;
							}
						}
						if (target.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp == 3) {
							return [1, num * 1.5];
						}
						if (target.hp == 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
		},
	},
	jsrgyizheng: {
		audio: "yizheng",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("h") > player.countCards("h") && player.canCompare(current);
			});
		},
		filterTarget(card, player, current) {
			return current.countCards("h") > player.countCards("h") && player.canCompare(current);
		},
		async content(event, trigger, player) {
			const { target } = event;

			let result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				target.skip("phaseDraw");
				target.addTempSkill("jsrgyizheng_mark", { player: "phaseDrawSkipped" });
				return;
			}

			result = await target
				.chooseControl({
					prompt: `是否对${get.translation(player)}造成至多2点伤害？`,
					controls: ["1", "2", "cancel"],
					ai() {
						return get.event().choice;
					},
				})
				.set("choice", get.damageEffect(player, target, target) > 0 ? (get.attitude(target, player) > 0 ? 0 : 1) : "cancel2")
				.forResult();

			if (result.control != "cancel2") {
				const num = result.index + 1;
				target.line(player);
				await player.damage({
					num,
					source: target,
				});
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (target.skipList.includes("phaseDraw") || target.hasSkill("pingkou")) {
						return 0;
					}
					let hs = player.getCards("h").sort(function (a, b) {
						return b.number - a.number;
					});
					let ts = target.getCards("h").sort(function (a, b) {
						return b.number - a.number;
					});
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (hs[0].number > ts[0].number) {
						return -1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			mark: {
				charlotte: true,
				mark: true,
				intro: { content: "跳过下一个摸牌阶段" },
			},
		},
	},
};

export const translate = {
	jsrg_yangbiao: "起杨彪",
	jsrg_yangbiao_prefix: "起",
	jsrgzhaohan: "昭汉",
	jsrgzhaohan_info: "锁定技，准备阶段，若本局游戏：未洗过牌，你回复1点体力；洗过牌，你失去1点体力。",
	jsrgrangjie: "让节",
	jsrgrangjie_info: "当你受到1点伤害后，你可以移动场上的一张牌，然后你可以于弃牌堆中选择获得一张本回合进入弃牌堆且与此牌花色相同的牌。",
	jsrgyizheng: "义争",
	jsrgyizheng_info: "出牌阶段限一次。你可以与一名手牌数大于你的角色拼点。若你：赢，其跳过下一个摸牌阶段；没赢，其可以对你造成至多2点伤害。",
};

export const characterTitle = {
	jsrg_yangbiao: "德彰海内",
};

export const rank = "c";

export const rarity = "rare";
