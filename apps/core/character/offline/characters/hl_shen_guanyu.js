import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hl_shen_guanyu: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["pewushen", "new_wuhun"],
		groupInGuozhan: "shu",
		dieAudio: ["shen_guanyu"],
	},
};

export const skill = {
	//虎牢神关羽
	pewushen: {
		audio: "wushen",
		mod: {
			cardname(card, player, name) {
				if (get.suit(card) === "heart") {
					return "sha";
				}
			},
			cardnature(card, player) {
				if (get.suit(card) === "heart") {
					return false;
				}
			},
			targetInRange(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") {
						return true;
					}
				}
			},
			cardUsable(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") {
						return Infinity;
					}
				}
			},
		},
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return event.card.name === "sha" && get.suit(event.card) === "heart";
		},
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				if (player.stat[player.stat.length - 1].card.sha > 0) {
					player.stat[player.stat.length - 1].card.sha--;
				}
			}
		},
		group: ["pewushen_gain"],
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondSha") && current < 0) {
						return 0.6;
					}
				},
			},
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.card.name === "sha" && get.suit(arg.card) === "heart";
			},
		},
		subSkill: {
			gain: {
				audio: "wushen",
				trigger: {
					global: ["loseAfter", "loseAsyncAfter"],
				},
				filter(event, player) {
					return get.info("pewushen_gain").getCards(event, player)?.length > 0;
				},
				getCards(event, player) {
					const cards = [];
					if (event.type !== "discard") {
						return cards;
					}
					game.filterPlayer2(target => target !== player, void 0, true).forEach(target => {
						const cardsx = event.getd(target, "cards2").filter(card => get.suit(card) === "heart" && get.position(card) === "d");
						if (cardsx.length) {
							cards.addArray(cardsx);
						}
					});
					return cards;
				},
				prompt2(event, player) {
					return `获得${get.translation(get.info("pewushen_gain").getCards(event, player))}`;
				},
				check: () => true,
				async content(event, trigger, player) {
					const cards = get.info(event.name).getCards(trigger, player);
					await player.gain({ cards, animate: "gain2" });
				},
			},
		},
	},
};

export const translate = {
	hl_shen_guanyu: "虎牢神关羽",
	hl_shen_guanyu_prefix: "虎牢|神",
	pewushen: "武神",
	pewushen_info: "锁定技，你的♥️手牌均视为【杀】，你使用的♥️【杀】无距离次数限制且不可被响应；其他角色的♥️牌因弃置而置入弃牌堆时，你可获得之。",
};

export const characterTitle = {
	hl_shen_guanyu: "刀炽炼狱",
};

export const rank = "am";

export const rarity = "epic";
