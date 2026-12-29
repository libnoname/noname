import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_maliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twrangyi", "twbaimei"],
	},
};

export const skill = {
	twrangyi: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget: lib.filter.notMe,
		delay: 0,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = player.getCards("h");
			const giveEvent = player.give(cards, target);
			giveEvent.gaintag.add("twrangyi");
			target.addTempSkill("twrangyi2");
			await giveEvent;
			const result = await target
				.chooseToUse({
					prompt: `请使用得到的一张牌，或者受到来自${get.translation(player)}的1点伤害`,
					filterCard(card, player) {
						if (get.itemtype(card) !== "card" || !card.hasGaintag("twrangyi")) {
							return false;
						}
						return lib.filter.filterCard(card, player, event);
					},
					cards,
				})
				.forResult();
			target.removeSkill("twrangyi2");
			if (!result.bool) {
				await target.damage({ nocard: true });
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					const hs = player.getCards("h");
					for (const hi of hs) {
						if (hi.name === "tao" || target.hasValueTarget(hi, null, true)) {
							return 1;
						}
					}
					return get.damageEffect(target, player, target);
				},
			},
		},
	},
	twrangyi2: {
		trigger: { player: "useCard" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "twrangyi",
		filter(event, player) {
			const evt = event.getParent(2);
			return evt.name === "twrangyi" && evt.player.isIn() && player.hasCards("h", card => card.hasGaintag("twrangyi"));
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h", card => card.hasGaintag("twrangyi"));
			await game.delayx();
			await player.give(cards, trigger.getParent(2).player);
		},
		onremove(player) {
			player.removeGaintag("twrangyi");
		},
	},
	twbaimei: {
		trigger: {
			player: "damageBegin4",
		},
		forced: true,
		filter(event, player) {
			if (player.countCards("h")) {
				return false;
			}
			if (event.hasNature()) {
				return true;
			}
			return get.type(event.card, "trick") == "trick";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (target.countCards("h")) {
						return;
					}
					if (get.tag(card, "natureDamage")) {
						return "zeroplayertarget";
					}
					if (get.type(card) == "trick" && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	tw_maliang: "TW马良",
	tw_maliang_prefix: "TW",
	twrangyi: "攘夷",
	twrangyi2: "攘夷",
	twrangyi_info: "出牌阶段限一次，你可以将所有手牌交给一名其他角色，然后令其选择一项：1.使用其中的一张牌，并于此牌被使用时将其余的牌交还给你。2.受到来自你的1点伤害。",
	twbaimei: "白眉",
	twbaimei_info: "锁定技，若你没有手牌，则防止你受到的所有属性伤害和锦囊牌造成的伤害。",
};

export const characterTitle = {
	tw_maliang: "白眉令士",
};

export const rank = "b";

export const rarity = "rare";
