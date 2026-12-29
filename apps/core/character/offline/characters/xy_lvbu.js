import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["xy_xiaoxi", "xy_fenqi"],
	},
};

export const skill = {
	//徐兖纵横
	//吕布
	xy_xiaoxi: {
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseDrawBegin1"],
		},
		filter(event, player) {
			if (event.name === "phaseDraw") {
				return !event.numFixed;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		locked: false,
		onremove: true,
		async content(event, trigger, player) {
			if (trigger.name === "phaseDraw") {
				trigger.num = player.countMark(event.name);
				trigger.numFixed = true;
				player.removeMark(event.name, 1);
			} else {
				player.addMark(event.name, 7);
			}
		},
		marktext: "势",
		intro: {
			name: "势",
			content: "mark",
		},
	},
	xy_fenqi: {
		enable: "phaseUse",
		filter(event, player) {
			return !player.hasSkill("xy_fenqi_used") && player.hasMark("xy_xiaoxi");
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			player.addTempSkill("xy_fenqi_used");
			player.removeMark("xy_xiaoxi", 1);
			const args = [
				["diamond", 13],
				["club", 12],
				["heart", 2],
				["spade", 1],
			].randomGet();
			const card = game.createCard2("yiguzuoqi", ...args);
			if (!lib.inpile.includes("yiguzuoqi")) {
				game.broadcastAll(() => {
					lib.inpile.add("yiguzuoqi");
				});
			}
			await player.gain(card, "gain2");
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
		ai: {
			combo: "xy_xiaoxi",
			order: 11,
			result: {
				player(player) {
					const cards = player.getCards("hs", card => {
						if (get.name(card) !== "sha") {
							return false;
						}
						return player.hasValueTarget(card, false);
					});
					if (cards.length >= player.getCardUsable("sha", true)) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	yiguzuoqi_effect: {
		trigger: {
			player: "useCard",
		},
		charlotte: true,
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number" && stat[name] > 0) {
					stat[name]--;
				}
			}
		},
		mod: {
			cardUsable: () => Infinity,
			targetInRange: () => true,
		},
	},
};

export const translate = {
	xy_lvbu: "徐兖吕布",
	xy_lvbu_prefix: "徐兖",
	xy_xiaoxi: "虓袭",
	xy_xiaoxi_info: "游戏开始时，你获得七枚“势”标记。摸牌阶段，你改为摸“势”标记数张牌，然后弃置1枚“势”标记。",
	xy_fenqi: "焚骑",
	xy_fenqi_info: "每回合限一次，出牌阶段，你可以弃置1枚“势”标记，获得一张【一鼓作气】。",
};

export const characterTitle = {
	xy_lvbu: "虓烬飞将",
};

export const rank = "a";

export const rarity = "epic";
