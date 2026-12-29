import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scs_hankui: {
		sex: "male",
		group: "qun",
		hp: 0,
		skills: ["scsxiaolu"],
		isUnseen: true,
		trashBin: ["sex:male_castrated"],
	},
};

export const skill = {
	//韩悝
	scsxiaolu: {
		audio: 1,
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			await player.draw(2);
			var num = player.countCards("h");
			if (!num) {
				return;
			}
			if (num < 2) {
				await player.chooseToDiscard(2, true, "h");
				return;
			}
			const result = await player
				.chooseControl()
				.set("choiceList", ["将两张手牌交给一名其他角色", "弃置两张手牌"])
				.set("ai", function () {
					if (
						game.hasPlayer(function (current) {
							return current != player && get.attitude(player, current) > 0;
						})
					) {
						return 0;
					}
					return 1;
				})
				.forResult();
			if (result.index == 0) {
				const result2 = await player
					.chooseCardTarget({
						position: "h",
						filterCard: true,
						selectCard: 2,
						filterTarget(card, player, target) {
							return player != target;
						},
						ai1(card) {
							return get.unuseful(card);
						},
						ai2(target) {
							var att = get.attitude(_status.event.player, target);
							if (target.hasSkillTag("nogain")) {
								att /= 10;
							}
							if (target.hasJudge("lebu")) {
								att /= 5;
							}
							return att;
						},
						prompt: "选择两张手牌，交给一名其他角色",
						forced: true,
					})
					.forResult();
				if (result2.bool) {
					var target = result2.targets[0];
					await player.give(result2.cards, target);
				}
			} else {
				await player.chooseToDiscard(2, true, "h");
			}
		},
		ai: {
			order: 9,
			result: { player: 2 },
		},
	},
};

export const translate = {
	scs_hankui: "韩悝",
	scsxiaolu: "宵赂",
	scsxiaolu_info: "出牌阶段限一次。你可以摸两张牌，然后选择一项：1.弃置两张手牌；2.将两张手牌交给一名其他角色。",
	"#scsxiaolu1": "咱家上下打点，自是要费些银子。",
};

export const characterTitle = {
	scs_hankui: "嘲嬉弄权",
};

export const rank = "a";

export const rarity = "legend";
