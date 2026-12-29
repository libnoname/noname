import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhangxuan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdtongli", "stdshezang"],
	},
};

export const skill = {
	//张璇
	stdtongli: {
		audio: "tongli",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			const evtx = event.getParent("phaseUse");
			const num = game
				.filterPlayer()
				.map(i => i.getCards("ej").map(card => get.suit(card)))
				.flat()
				.unique().length;
			return player.isPhaseUsing() && player.getHistory("useCard", evt => evt.getParent("phaseUse") == evtx).length == num && ["basic", "trick"].includes(get.type(event.card));
		},
		check(event, player) {
			return !get.tag(event.card, "norepeat") ^ (event.targets?.reduce((sum, i) => sum + get.effect(i, event.card, player, player), 0) < 0);
		},
		async content(event, trigger, player) {
			trigger.effectCount++;
			game.log(trigger.card, "额外结算一次");
		},
	},
	stdshezang: {
		audio: "shezang",
		trigger: { player: "dying" },
		filter(event, player) {
			return player.canMoveCard(
				null,
				true,
				game.filterPlayer(target => target != player),
				player
			);
		},
		check(event, player) {
			return player.canMoveCard(
				true,
				true,
				game.filterPlayer(target => target != player),
				player
			);
		},
		async content(event, trigger, player) {
			let num = 0;
			const goon = () =>
				num++ < 4 &&
				player.canMoveCard(
					null,
					true,
					game.filterPlayer(target => target != player),
					player
				);
			while (goon()) {
				await player
					.moveCard(
						num < 2,
						game.filterPlayer(target => target != player),
						player
					)
					.set("nojudge", true);
			}
		},
	},
};

export const translate = {
	std_zhangxuan: "标张嫙",
	std_zhangxuan_prefix: "标",
	stdtongli: "同礼",
	stdshezang: "奢葬",
	stdtongli_info: "出牌阶段限一次，当你使用牌时，若你本阶段已使用的牌数等于X，你可令此牌额外结算一次（X为场上牌的花色数）。",
	stdshezang_info: "当你进入濒死状态时，你可以将场上至多四张牌移动至你的装备区。",
};

export const characterTitle = {
	std_zhangxuan: "玉宇嫁蔷",
};

export const rank = "bm";

export const rarity = "rare";
