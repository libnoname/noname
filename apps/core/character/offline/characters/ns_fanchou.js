import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_fanchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nsyangwu"],
	},
};

export const skill = {
	//文和乱武
	nsyangwu: {
		enable: "phaseUse",
		usable: 1,
		filterCard: { suit: "heart" },
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h") > player.countCards("h");
		},
		filter(event, player) {
			const info = lib.skill.nsyangwu;
			return player.hasCards("h", info.filterCard) && game.hasPlayer(target => info.filterTarget(null, player, target));
		},
		check(card) {
			let num = 0;
			const player = _status.event.player;
			for (const current of game.filterPlayer()) {
				if (current !== player && get.attitude(player, current) < 0) {
					num = Math.max(num, current.countCards("h") - player.countCards("h"));
				}
			}
			return Math.ceil((num + 1) / 2) * 2 + 4 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const num = Math.ceil((target.countCards("h") - player.countCards("h")) / 2);
			if (num) {
				await player.gainPlayerCard({
					target,
					selectButton: num,
					position: "h",
					forced: true,
					visible: true,
				});
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					return player.countCards("h") - target.countCards("h");
				},
			},
		},
	},
};

export const translate = {
	ns_fanchou: "SP樊稠",
	ns_fanchou_prefix: "SP",
	nsyangwu: "扬武",
	nsyangwu_info: "出牌阶段限一次，你可以弃置一张♥手牌并选择一名手牌数大于你的其他角色。你观看其手牌并获得其中的X张牌（X为其与你手牌数之差的一半且向上取整）。",
	"#ns_fanchou:die": "唉，稚然疑心，甚重……",
};

export const characterTitle = {
	ns_fanchou: "文和乱武",
};

export const rank = "c";

export const rarity = "rare";
