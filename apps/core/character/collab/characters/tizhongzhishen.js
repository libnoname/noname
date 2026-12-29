import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tizhongzhishen: {
		sex: "female",
		group: "shen",
		hp: 5,
		skills: ["dcgunyuan", "dczuandai"],
		names: "null|null",
	},
};

export const skill = {
	//体重之神
	dcgunyuan: {
		trigger: {
			player: "dying",
		},
		forced: true,
		mod: {
			maxHandcardBase(player) {
				return player.maxHp;
			},
		},
		filter(event, player) {
			return game.getRoundHistory("everything", evt => evt.player == player && evt.name == "dying").indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			await player.recoverTo(1);
			if (player.countMark("dcgunyuan") < 3) {
				player.addMark("dcgunyuan", 1, false);
				await player.gainMaxHp();
			}
		},
	},
	dczuandai: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			if (!get.cardPile(card => get.type(card) == "equip" && player.hasUseTarget(card))) {
				return false;
			}
			return true;
		},
		check(event, player) {
			const hs = player.getCards("h");
			return hs.length < 3 && hs.every(card => !player.hasUseTarget(card));
		},
		async content(event, trigger, player) {
			let card = get.cardPile(card => get.type(card) == "equip" && player.hasUseTarget(card));
			await player.chooseUseTarget(card, true);
			await player.draw();
			trigger.goto(5);
		},
	},
};

export const translate = {
	tizhongzhishen: "体重之神",
	dcgunyuan: "滚圆",
	dcgunyuan_info: "锁定技，①你每轮首次进入濒死时将体力值回复至1点并增加1点体力上限（至多+3）；②你的手牌上限等于你的体力上限。",
	dczuandai: "钻袋",
	dczuandai_info: "你的出牌阶段开始时，你可以从牌堆或弃牌堆随机使用一张装备牌并摸一张牌，然后立即结束出牌阶段。",
};

export const characterTitle = {
	tizhongzhishen: "唠唠叨叨",
};

export const rank = "bm";

export const rarity = "rare";
