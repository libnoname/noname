import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_guyong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twgyshenxing", "twbingyi"],
		dieAudios: ["xin_guyong"],
	},
};

export const skill = {
	//顾雍
	twgyshenxing: {
		audio: "xinshenxing",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") >= Math.min(2, player.countMark("twgyshenxing_used"));
		},
		selectCard() {
			return Math.min(2, _status.event.player.countMark("twgyshenxing_used"));
		},
		prompt() {
			return "弃置" + get.cnNumber(Math.min(2, _status.event.player.countMark("twgyshenxing_used"))) + "张牌并摸一张牌";
		},
		check(card) {
			var num = _status.event.player.countCards("h", { color: get.color(card) });
			if (get.position(card) == "e") {
				num++;
			}
			return (Math.max(4, 7.1 - num) - get.value(card)) / num;
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		async content(event, trigger, player) {
			player.draw();
			player.addTempSkill("twgyshenxing_used", "phaseUseAfter");
			player.addMark("twgyshenxing_used", 1, false);
		},
		ai: {
			order(item, player) {
				if (!player.hasMark("twgyshenxing_used")) {
					return 10;
				}
				return 1;
			},
			result: { player: 1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				marktext: "慎",
				intro: { content: "已发动过#次" },
			},
		},
	},
	twbingyi: {
		audio: "bingyi_xin_guyong",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		filterx(event, player) {
			const cards = player.getCards("h");
			if (cards.length === 1) {
				return true;
			}
			let color = get.color(cards[0], player);
			let type = get.type2(cards[0], player);
			for (const card of cards.slice(1)) {
				if (color && get.color(card, player) !== color) {
					color = false;
				}
				if (type && get.type2(card, player) !== type) {
					type = false;
				}
				if (!color && !type) {
					return false;
				}
			}
			return true;
		},
		filtery(event, player) {
			const cards = player.getCards("h");
			if (player.countCards("h") <= 1) {
				return false;
			}
			const color = get.color(cards[0], player);
			const type = get.type2(cards[0], player);
			let colorx = true;
			let typex = true;
			for (const card of cards.slice(1)) {
				if (color && get.color(card, player) !== color) {
					colorx = false;
				}
				if (type && get.type2(card, player) !== type) {
					typex = false;
				}
			}
			return colorx && typex;
		},
		async cost(event, trigger, player) {
			const boolx = lib.skill.twbingyi.filtery(trigger, player);
			let result;
			if (lib.skill.twbingyi.filterx(trigger, player)) {
				result = await player
					.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: `选择至多${get.cnNumber(player.countCards("h"))}名角色，你展示所有手牌，这些角色各摸一张牌${boolx ? "，然后你移去所有“慎”" : ""}`,
						selectTarget: [0, player.countCards("h")],
						ai: target => get.attitude(_status.event.player, target),
					})
					.set("animate", false)
					.forResult();
			} else {
				result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: "展示所有手牌",
						ai: () => false,
					})
					.forResult();
			}
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: boolx,
			};
		},
		async content(event, trigger, player) {
			await player.showHandcards(`${get.translation(player)}发动了【秉壹】`);
			const targets = event.targets;
			if (targets && targets.length) {
				targets.sortBySeat();
				await game.asyncDraw(targets);
			}
			if (event.cost_data) {
				player.removeMark("twgyshenxing", player.countMark("twgyshenxing"));
			}
		},
		ai: { expose: 0.1 },
	},
	bingyi_xin_guyong: { audio: 2 },
};

export const translate = {
	twgyshenxing: "慎行",
	twgyshenxing_info: "出牌阶段，你可以弃置X张牌，然后摸一张牌并获得1枚“慎”标记（X为你的“慎”数且至多为2）。",
	tw_guyong: "TW顾雍",
	tw_guyong_prefix: "TW",
	twbingyi: "秉壹",
	twbingyi_info: "结束阶段，你可以展示所有手牌，若这些牌的颜色均相同或类别均相同，你可以令至多Y名角色各摸一张牌（Y为你的手牌数）。若你以此法展示的牌数大于1且这些牌的颜色均相同且类别均相同，你移去所有“慎”。",
	"#bingyi_xin_guyong1": "志爱公利，道德纯备。",
	"#bingyi_xin_guyong2": "秉持吾志，一心为公。",
};

export const characterTitle = {
	tw_guyong: "秉忠如一",
};

export const rank = "bp";

export const rarity = "rare";
