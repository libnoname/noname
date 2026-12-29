import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	juezezhishen: {
		sex: "female",
		group: "shen",
		hp: 4,
		skills: ["dchuibian"],
		names: "null|null",
	},
};

export const skill = {
	//抉择之神
	dchuibian: {
		audio: 2,
		enable: "phaseUse",
		filterTarget: (card, player, target) => {
			return target.countCards("h") > 0;
		},
		selectTarget: 2,
		multitarget: true,
		multiline: true,
		filter(event, player) {
			return game.countPlayer(curr => curr.countCards("h") > 0) > 1;
		},
		async content(event, trigger, player) {
			let cards = [];
			await game.doAsyncInOrder(
				event.targets,
				async (target, index) => {
					if (index > 0 && cards.length == 0) {
						return;
					}
					let result = await player.choosePlayerCard("h", target, true).forResult();
					if (result.bool) {
						cards.push(result.cards[0]);
					}
				},
				() => 0
			);
			if (cards.length > 1) {
				let bool = get.color(cards[0]) == get.color(cards[1]);
				let result = await player.chooseControl(["一样", "不一样"]).set("prompt", "猜测两张牌颜色是否一样").forResult();
				if ((result.control == "一样" && bool) || (result.control == "不一样" && !bool)) {
					get.owner(cards[0])?.$giveAuto(cards[0], player);
					get.owner(cards[1])?.$giveAuto(cards[1], player);
					await player.gain(cards);
					await player.showCards(cards);
				} else {
					player.tempBanSkill(event.name);
					await game
						.loseAsync({
							lose_list: [
								[event.targets[0], [cards[0]]],
								[event.targets[1], [cards[1]]],
							],
							discarder: player,
						})
						.setContent("discardMultiple");
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	juezezhishen: "抉择之神",
	dchuibian: "慧辨",
	dchuibian_info: "出牌阶段，你可选择两名角色各一张手牌并猜测这两张牌颜色是否相同，若你猜对，你获得并展示这两张牌；若你猜错，你弃置这两张牌且此技能失效至本回合结束。",
	"#dchuibian1": "萝卜！",
	"#dchuibian2": "纸巾！",
};

export const characterTitle = {
	juezezhishen: "超级无敌大开门",
};

export const rank = "bm";

export const rarity = "rare";
