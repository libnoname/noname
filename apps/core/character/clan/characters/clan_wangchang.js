import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wangchang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["clankaiji", "clanzhongliu"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	// 族王昶
	clankaiji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!event.clankaiji_enabledTargets) {
				return false;
			}
			return game.hasPlayer(current => get.info("clankaiji").filterTarget(null, player, current));
		},
		onChooseToUse(event) {
			if (game.online || event.type !== "phase") {
				return;
			}
			const player = event.player;
			const chosen = player.getRoundHistory("useSkill", evt => evt.skill === "clankaiji").reduce((list, evt) => list.add(evt.targets[0]), []);
			event.set("clankaiji_enabledTargets", chosen);
		},
		filterTarget(card, player, target) {
			return !get.event().clankaiji_enabledTargets.includes(target) && player.countDiscardableCards(target, "h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const { links: cards } = await target
				.discardPlayerCard(player, "h", true)
				.set("ai", button => {
					const { player, target } = get.event(),
						{ link } = button;
					if (get.attitude(player, target) > 0) {
						if (target.hasUseTarget(link)) {
							return 10;
						}
						return 6 - get.value(link);
					}
					if (player.hasSkillTag("viewHandcard", null, target, true)) {
						if (!target.hasUseTarget(link)) {
							return 10;
						}
						return get.value(link);
					}
					if (get.is.shownCard(link) && !target.hasUseTarget(link)) {
						return 10;
					}
					return 1;
				})
				.forResult();
			if (!cards || !cards.someInD("d")) {
				return;
			}
			const card = cards.filterInD("d");
			await game.delayx();
			const { bool } = await player.chooseUseTarget(`你可以使用${get.translation(card)}然后摸一张牌`, card, false).forResult();
			if (bool) {
				await player.draw();
			}
		},
		ai: {
			order: 3,
			result: {
				player(player, target) {
					if (!player.hasCard(card => player.hasUseTarget(card, undefined, true), "h")) {
						return -1;
					}
					if (player == target || get.attitude(player, target) > 0) {
						return 1;
					}
					if (player.countCards("h", card => player.hasUseTarget(card, undefined, true)) >= player.countCards("h", card => !player.hasUseTarget(card, undefined, true))) {
						return -0.5 + Math.random();
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	clan_wangchang: "族王昶",
	clan_wangchang_prefix: "族",
	clankaiji: "开济",
	clankaiji_info: "出牌阶段限一次。你可以令一名本轮未以此法选择过的角色弃置你一张手牌，然后你可以使用位于弃牌堆的此牌，若如此做，你摸一张牌。",
	"#clankaiji1": "开济国朝之心，可曰昭昭。",
	"#clankaiji2": "开大胜之世，匡大魏之朝。",
	"#clan_wangchang:die": "大任未济，如何长眠九泉？",
	"#clanzhongliu_clan_wangchang1": "吾族以国为重，故可为之中流。",
	"#clanzhongliu_clan_wangchang2": "柱国之重担，击水之中流。",
};

export const characterTitle = {
	clan_wangchang: "治论识度",
};

export const rank = "am";

export const rarity = "rare";
