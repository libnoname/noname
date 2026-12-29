import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shiina: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["shiina_qingshen", "shiina_feiyan"],
		names: "null|椎名",
	},
};

export const skill = {
	//椎名
	shiina_qingshen: {
		audio: 1,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			return event.cards && event.cards.filterInD().length > 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD("od");
			await player.gain(cards, "gain2", "log");
			const count = cards.length;
			const heCards = player.getCards("he");
			if (heCards.length === 0) {
				event.finish();
				return;
			}
			let result;
			if (heCards.length <= count) {
				result = { bool: true, cards: heCards };
			} else {
				result = await player.chooseCard(true, "he", count, "请选择要置于武将牌上的牌").forResult();
			}
			if (result.bool && result.cards.length) {
				player.addToExpansion(result.cards, player, "give").gaintag.add("shiina_qingshen");
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		mod: {
			attackRange(from, num) {
				return num + from.getExpansions("shiina_qingshen").length;
			},
			maxHandcard(from, num) {
				return num + from.getExpansions("shiina_qingshen").length;
			},
		},
		ai: {
			notemp: true,
		},
	},
	shiina_feiyan: {
		audio: 1,
		animalList: ["key_inari", "key_doruji"],
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			if (lib.skill.shiina_feiyan.animalList.includes(event.player.name)) {
				return false;
			}
			return player.getExpansions("shiina_qingshen").length > 0 && player.inRange(event.player);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt(event.skill, trigger.player), player.getExpansions("shiina_qingshen")])
				.set("goon", get.attitude(player, trigger.player) < 0 ? 1 : -1)
				.set("ai", () => {
					return _status.event.goon;
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cards: result.links,
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.loseToDiscardpile(event.cards);
			const cardToUse = { name: "sha", isCard: true };
			if (lib.filter.targetEnabled(cardToUse, player, trigger.player)) {
				const { card } = await player.useCard(cardToUse, trigger.player);
				if (
					!player.hasHistory("sourceDamage", function (evt) {
						return evt.card === card;
					})
				) {
					await player.draw();
				}
			}
		},
		group: "shiina_retieji",
		ai: {
			combo: "shiina_qingshen",
		},
	},
	shiina_retieji: {
		audio: 1,
		trigger: { player: "useCardToPlayered" },
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		filter(event, player) {
			return event.card.name == "sha" && event.getParent(2).name == "shiina_feiyan";
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const result = await player.judge(() => 0).forResult();

			if (!trigger.target.hasSkill("fengyin")) {
				trigger.target.addTempSkill("fengyin");
			}

			const suit = get.suit(result.card);
			const target = trigger.target;
			const num = target.countCards("h", "shan");

			const discardResult = await target
				.chooseToDiscard("请弃置一张" + get.translation(suit) + "牌，否则不能使用闪抵消此杀", "he", card => get.suit(card) == _status.event.suit)
				.set("ai", card => {
					const num = _status.event.num;
					if (num == 0) {
						return 0;
					}
					if (card.name == "shan") {
						return num > 1 ? 2 : 0;
					}
					return 8 - get.value(card);
				})
				.set("num", num)
				.set("suit", suit)
				.forResult();

			if (!discardResult.bool) {
				trigger.getParent().directHit.add(trigger.target);
			}
		},
	},
};

export const translate = {
	key_shiina: "椎名",
	shiina_qingshen: "轻身",
	shiina_qingshen_info: "当你受到或造成伤害后，你可以获得此次伤害的渠道对应的实体牌，然后将等量的牌置于你的武将牌上，称为「轻」。锁定技，你的手牌上限和攻击范围+X（X为「轻」数）。",
	shiina_feiyan: "飞燕",
	shiina_feiyan_info: "一名其他角色的回合开始时，若其在你的攻击范围内，则你可以将一张「轻」置于弃牌堆，然后视为对其使用一张【杀】。若此【杀】未造成伤害，你摸一张牌。你于此【杀】的结算流程中视为拥有技能〖铁骑〗。",
	shiina_retieji: "铁骑",
	"#shiina_qingshen1": "あさはかなり…",
	// /-????
	// "#shiina_qingshen1": "哼——",
	"#shiina_retieji1": "もうその必要はない",
	"#key_shiina:die": "これは…悪夢か？",
};

export const rank = "ap";

export const rarity = "legend";
