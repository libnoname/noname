import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_xiahouhan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zj_jieyi", "zj_linei", "zj_tongxin"],
		img: "image/character/xiahouhan.jpg",
	},
};

export const skill = {
	zj_jieyi: {
		trigger: {
			global: "roundStart",
		},
		filter(event, player) {
			return game.hasPlayer(current => current.hasSex("male") && current !== player && current.countCards("he"));
		},
		intro: {
			content: "结依角色：$",
		},
		onremove: true,
		async cost(event, trigger, player) {
			player.setStorage(event.skill, [], true);
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => target.hasSex("male") && target !== player && target.countCards("he"))
				.set("ai", target => get.attitude(get.player(), target) + 0.1)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target
				.chooseToGive(`###结依###交给${get.translation(player)}至少一张牌`, true, [1, Infinity], player, "he")
				.set("ai", card => {
					if (ui.selected.cards?.length) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.set("allowChooseAll", true);
			player.markAuto(event.name, target);
			const num = target
				.getHistory("lose", evt => evt.getParent(3) === event)
				.reduce((sum, evt) => {
					const length = evt?.cards2?.length || 0;
					return sum + length;
				}, 0);
			if (target.countCards("h") > num) {
				const result = await player.chooseBool("是否失去1点体力并令你本轮发动【理内】次数+1？").set("choice", false).forResult();
				if (result.bool) {
					await player.loseHp();
					player.addTempSkill("zj_linei_count", "roundStart");
					player.addMark("zj_linei_count", 1, false);
				}
			}
		},
	},
	zj_linei: {
		trigger: {
			global: ["gainAfter", "loseAfter", "loseAsyncAfter"],
		},
		filter(event, player, name, target) {
			if (!player.getStorage("zj_jieyi").includes(target)) {
				return false;
			}
			const num = player.getRoundHistory("useSkill", evt => evt.skill === "zj_linei").length;
			if (num > player.countMark("zj_linei_count")) {
				return false;
			}
			return target.countCards("h") > target.hp;
		},
		getIndex(event, player) {
			return game.filterPlayer(current => event.getg?.(current)?.length);
		},
		check(event, player, name, target) {
			return get.recoverEffect(target, player, player) > 4;
		},
		logTarget: (_1, _2, _3, target) => target,
		async content(event, trigger, player) {
			const target = event.indexedData;
			const num = Math.min(target.countGainableCards(player, "he"), Math.max(3, target.countCards("h") - target.hp));
			await player.gainPlayerCard(target, num, true, "he", "allowChooseAll");
			await target.recover();
		},
		subSkill: {
			count: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zj_tongxin: {
		trigger: {
			global: "phaseDrawEnd",
		},
		getIndex(event, player) {
			if (event.player === player) {
				return player.getStorage("zj_jieyi");
			}
			return [event.player];
		},
		filter(event, player, name, target) {
			if (event.player === player) {
				if (!target?.isIn()) {
					return false;
				}
			} else {
				if (!player.getStorage("zj_jieyi").includes(target)) {
					return false;
				}
			}
			return event.player.hasHistory("gain", evt => {
				if (evt.getParent(event.name) !== event) {
					return false;
				}
				return evt.getParent()?.name === "draw" && evt.cards?.length;
			});
		},
		logTarget: (_1, _2, _3, target) => target,
		forced: true,
		async content(event, trigger, player) {
			const num = trigger.player
				.getHistory("gain", evt => {
					if (evt.getParent(trigger.name) !== trigger) {
						return false;
					}
					return evt.getParent()?.name === "draw" && evt.cards?.length;
				})
				.reduce((sum, evt) => sum + evt.cards.length, 0);
			if (num <= 0) {
				return;
			}
			const target = trigger.player === player ? event.indexedData : player;
			await target.draw(num);
		},
	},
};

export const translate = {
	zj_xiahouhan: "结依夏侯含",
	zj_xiahouhan_ab: "夏侯含",
	zj_jieyi: "结依",
	zj_jieyi_info: `每轮开始时，你可以令一名男性角色交给你至少一张牌并成为你的“结依”角色，然后若其手牌数大于其以此法失去的牌数，你可失去1点体力，令${get.poptip("zj_linei")}本轮发动次数+1。`,
	zj_linei: "理内",
	zj_linei_info: "每轮限一次，你的“结依”角色获得牌后，若其手牌数大于体力值，你可以获得其X张牌并令其恢复1点体力（X为其手牌数与体力值之差且至少为3）。",
	zj_tongxin: "同心",
	zj_tongxin_info: "锁定技，①你的摸牌阶段结束时，你的“结依”角色摸你此阶段摸牌数张牌。②你的“结依”角色的摸牌阶段结束时，你摸其此阶段摸牌数张牌。",
};

export const characterTitle = {
	zj_xiahouhan: "飘萍半生",
};

export const rank = "bp";

export const rarity = "rare";
