import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_weiwenzhugezhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		names: "卫|温-诸葛|直",
		skills: ["jsrgfuhai"],
		dieAudios: ["weiwenzhugezhi"],
	},
};

export const skill = {
	jsrgfuhai: {
		audio: "xinfu_fuhai",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => {
				return current.countCards("h") && current != player;
			});
		},
		filterTarget(card, player, target) {
			return target.countCards("h") && target != player;
		},
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const next = player
				.chooseCardOL(targets, "请展示一张手牌", true)
				.set("ai", card => {
					return -get.value(card);
				})
				.set("aiCard", target => {
					const hs = target.getCards("h");
					return { bool: true, cards: [hs.randomGet()] };
				});
			next._args.remove("glow_result");
			let result = await next.forResult();
			const cards = [];
			for (let i = 0; i < targets.length; i++) {
				cards.push(result[i].cards[0]);
			}
			await player
				.showCards(cards, get.translation(player) + "发动了【浮海】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						game.createButtonCardsetion(`${target.getName(true)}`, button);
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			let clock = -1,
				anticlock = -1;
			for (let j = 0; j < 2; j++) {
				let increase = -Infinity,
					decrease = Infinity,
					count = 0;
				for (let i = 0; i < targets.length; i++) {
					const number = get.number(cards[i], false);
					let flag = false;
					if (number > increase) {
						increase = number;
						flag = true;
					} else {
						increase = Infinity;
					}
					if (number < decrease) {
						decrease = number;
						flag = true;
					} else {
						decrease = -Infinity;
					}
					if (flag) {
						count++;
					} else {
						break;
					}
				}
				targets.reverse();
				cards.reverse();
				if (j == 0) {
					anticlock = Math.max(1, count);
				} else {
					clock = Math.max(1, count);
				}
			}
			result = await player
				.chooseControl(`↖顺时针(${clock})`, `逆时针(${anticlock})↗`)
				.set("prompt", "请选择一个方向，摸对应数量的牌")
				.set("ai", () => get.event().choice)
				.set("choice", clock > anticlock ? 0 : 1)
				.forResult();
			if (typeof result?.index !== "number") {
				return;
			}
			await player.draw(result.index == 0 ? clock : anticlock);
		},
		ai: {
			order: 8,
			result: { player: 1 },
		},
	},
};

export const translate = {
	jsrg_weiwenzhugezhi: "合卫温诸葛直",
	jsrg_weiwenzhugezhi_prefix: "合",
	jsrgfuhai: "浮海",
	jsrgfuhai_info: "出牌阶段限一次。你可以令所有有手牌的其他角色同时展示一张手牌，然后你选择一个方向并摸X张牌（X为该方向上的角色展示的点数连续严格递增或严格递减的牌数，至少为1）。",
};

export const characterTitle = {
	jsrg_weiwenzhugezhi: "帆至夷洲",
};

export const rank = "bp";

export const rarity = "rare";
