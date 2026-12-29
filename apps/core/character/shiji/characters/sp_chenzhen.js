import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_chenzhen: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["shameng"],
	},
};

export const skill = {
	shameng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			let hs = player.getCards("h");
			if (hs.length < 2) {
				return false;
			}
			let red = 0;
			let black = 0;
			for (const i of hs) {
				if (get.color(i, player) === "red") {
					red++;
				} else {
					black++;
				}
				if (red > 1 || black > 1) {
					return true;
				}
			}
			return false;
		},
		complexCard: true,
		selectCard: 2,
		filterCard(card, player) {
			if (ui.selected.cards.length) {
				return get.color(card, player) === get.color(ui.selected.cards[0], player);
			}
			let color = get.color(card, player);
			return player.countCards("h", cardx => cardx !== card && color === get.color(cardx, player)) > 0;
		},
		filterTarget: lib.filter.notMe,
		check(card) {
			return 7 - get.value(card);
		},
		position: "h",
		async content(event, trigger, player) {
			const target = event.target;
			await target.draw(2);
			await player.draw(3);
		},
		ai: {
			order: 6,
			result: { target: 2 },
		},
	},
};

export const translate = {
	sp_chenzhen: "陈震",
	shameng: "歃盟",
	shameng_info: "出牌阶段限一次，你可弃置两张颜色相同的手牌并选择一名其他角色。其摸两张牌，然后你摸三张牌。",
	"#shameng1": "歃血盟誓，以告神明。",
	"#shameng2": "戮力一心，同讨魏贼。",
	"#sp_chenzhen:die": "震不负丞相所托……",
};

export const characterTitle = {
	sp_chenzhen: "歃盟使节",
};

export const rank = "b";

export const rarity = "rare";
