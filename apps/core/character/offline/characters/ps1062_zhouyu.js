import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps1062_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["yingzi", "psoldshiyin"],
	},
};

export const skill = {
	//官盗S周瑜·一版
	psoldshiyin: {
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		frequent: true,
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			return event.getg(player).filter(i => get.owner(i) === player).length > 0;
		},
		async content(event, trigger, player) {
			await player.showCards(
				trigger.getg(player).filter(i => get.owner(i) === player),
				`${get.translation(player)}发动了【识音】`
			);
			const suits = [];
			const cards = trigger.getg(player).filter(i => get.owner(i) === player);
			for (const card of cards) {
				suits.add(get.suit(card, player));
			}
			player.addTempSkill("psoldshiyin_effect");
			if (!player.storage.psoldshiyin_effect) {
				player.storage.psoldshiyin_effect = 0;
			}
			player.storage.psoldshiyin_effect = Math.max(player.storage.psoldshiyin_effect, suits.length);
			if (suits.length >= 2) {
				player.addMark("psoldshiyin_damage", 1, false);
			}
		},
		subSkill: {
			effect: {
				trigger: { player: "useCard" },
				charlotte: true,
				forced: true,
				onremove: ["psoldshiyin_effect", "psoldshiyin_damage"],
				async content(event, trigger, player) {
					const num = player.countMark("psoldshiyin_effect");
					if (num >= 1) {
						trigger.directHit.addArray(game.players);
					}
					if (num >= 2 && get.tag(trigger.card, "damage")) {
						trigger.baseDamage += player.countMark("psoldshiyin_damage");
					}
					if (num >= 3) {
						player.draw();
					}
					player.removeSkill("psoldshiyin_effect");
				},
				mod: {
					aiOrder(player, card, num) {
						const numx = player.countMark("psoldshiyin_effect");
						if (numx >= 2 && get.tag(card, "damage")) {
							return num + 10;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ps1062_zhouyu: "★周瑜",
	ps1062_zhouyu_prefix: "★",
	psoldshiyin: "识音",
	psoldshiyin_info: "当你于回合内得到牌后，你可以展示之，然后根据你展示的牌包含的花色数令你本回合使用的下一张牌获得对应效果：不小于1，不能被响应；不小于2，造成的伤害+1；不小于3，使用时摸一张牌。",
};

export const characterTitle = {
	ps1062_zhouyu: "盖世之才",
};

export const rank = "bm";

export const rarity = "rare";
