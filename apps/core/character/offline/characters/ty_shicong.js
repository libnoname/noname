import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_shicong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyjinzhong"],
		names: "null|null",
	},
};

export const skill = {
	//侍从
	tyjinzhong: {
		trigger: {
			player: ["phaseUseBegin", "damageEnd"],
		},
		filter(event, player) {
			if (game.hasPlayer(i => i.getSeatNum() === 1 || get.nameList(i).some(name => get.rawName(name) === "刘备"))) {
				return true;
			}
			if (player.countCards("h")) {
				return true;
			}
			return false;
		},
		seatRelated: true,
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl("选项一", "选项二", "cancel2")
				.set("choiceList", ["失去1点体力，令一号位或“刘备”回复1点体力", "交给一名角色至多两张手牌"])
				.set("prompt", get.prompt(event.skill))
				.set(
					"choice",
					(() => {
						const targets = game.filterPlayer(i => i.getSeatNum() === 1 || get.nameList(i).some(name => get.rawName(name) === "刘备"));
						if (targets?.length && targets.some(i => get.attitude(player, i) > 0 && i.hp <= player.hp && i.isDamaged())) {
							return "选项一";
						}
						if (game.hasPlayer(i => get.attitude(player, i) > 0 && player.countCards("h") > Math.min(2, player.hp))) {
							return "选项二";
						}
						return "cancel2";
					})()
				)
				.set("ai", () => get.event().choice)
				.forResult();
			if (result.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			if (result.control === "选项一") {
				event.result = await player
					.chooseTarget("尽忠：是否失去1点体力并令一号位或“刘备”回复1点体力？", (card, player, target) => target.getSeatNum() === 1 || get.nameList(target).some(name => get.rawName(name) === "刘备"))
					.set("ai", target => {
						const player = get.player();
						if (get.attitude(player, target) <= 0) {
							return 0;
						}
						return player.hp + 1 - target.hp;
					})
					.forResult();
			} else {
				event.result = await player
					.chooseCardTarget({
						filterCard: true,
						selectCard: [1, 2],
						position: "h",
						filterTarget: lib.filter.notMe,
						prompt: "尽忠：是否交给一名其他角色至多两张牌？",
						ai1(card) {
							return 8 - get.value(card);
						},
						ai2(target) {
							const player = _status.event.player;
							const card = ui.selected.cards[0];
							const att = get.attitude(player, target);
							if (att <= 0) {
								return 0;
							}
							return target.getUseValue(card) + 4;
						},
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (event.cards?.length > 0) {
				await player.give(event.cards, event.targets[0]);
			} else {
				await player.loseHp();
				await event.targets[0].recover();
			}
		},
	},
};

export const translate = {
	ty_shicong: "侍从",
	tyjinzhong: "尽忠",
	tyjinzhong_info: "出牌阶段开始时或你受到伤害后，你可以选择一项：1：失去1点体力并令一号位或「刘备」回复1点体力；2：交给一名角色至多两张手牌。",
};

export const characterTitle = {
	ty_shicong: "尽职尽忠",
};

export const rank = "bm";

export const rarity = "junk";
