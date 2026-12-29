import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simafu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xunde", "chenjie"],
		names: "司马|孚",
		groupBorder: "jin",
	},
};

export const skill = {
	//司马孚
	xunde: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && get.distance(player, event.player) <= 1;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0 && (!event.source || get.attitude(player, event.source) < 0);
		},
		async content(event, trigger, player) {
			const result = await player
				.judge()
				.set("callback", async event => {
					if (event.judgeResult.number <= 5) {
						return;
					}
					const target = event.getParent(2)._trigger.player;
					const card = event.card;
					if (get.position(card, true) === "o") {
						await target.gain({ cards: [card], animate: "gain2" });
					}
				})
				.forResult();
			if (result.number < 7) {
				const source = trigger.source;
				if (source && source.isIn() && source.hasCards("h")) {
					player.line(source);
					await source.chooseToDiscard({ position: "h", forced: true });
				}
			}
		},
	},
	chenjie: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			var suit = get.suit(event.player.judging[0], event.player);
			return (
				player.countCards("hes", function (card) {
					if (_status.connectMode && get.position(card) != "e") {
						return true;
					}
					return get.suit(card) == suit;
				}) > 0
			);
		},
		popup: false,
		preHidden: true,
		async cost(event, trigger, player) {
			const suit = get.suit(trigger.player.judging[0], trigger.player);
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const { player, suit } = get.event();
					if (get.suit(card) != suit) {
						return false;
					}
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
						return 0.1;
					}
					if (attitude > 0) {
						return result + 0.01;
					} else {
						return 0.01 - result;
					}
				})
				.set("judging", trigger.player.judging[0])
				.set("suit", suit)
				.setHiddenSkill(event.skill)
				.forResult();
		},
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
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
				await player.draw(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 0.1 },
		},
	},
};

export const translate = {
	simafu: "TW司马孚",
	simafu_prefix: "TW",
	xunde: "勋德",
	xunde_info: "一名角色受到伤害后，若你至其的距离不大于1，则你可判定。若判定结果：大于5，你令该角色获得判定牌；小于7，你令伤害来源弃置一张手牌。",
	chenjie: "臣节",
	chenjie_info: "一名角色的判定牌生效前，你可打出一张花色相同的牌。系统将你打出的牌作为新判定牌，将原判定牌置入弃牌堆。然后你摸两张牌。",
	"#xunde1": "陛下所托，臣必尽心尽力！",
	"#xunde2": "纵吾荏弱难持，亦不推诿君命！",
	"#chenjie1": "臣心怀二心，不可事君也。",
	"#chenjie2": "竭力致身，以尽臣节。",
	"#simafu:die": "身辅六公，亦难报此恩……",
};

export const characterTitle = {
	simafu: "阐忠弘道",
};

export const rank = "am";

export const rarity = "epic";
