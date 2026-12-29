import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_gongsunyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["stdhuaiyi", "stdfengbai"],
		names: "公孙|渊",
		isZhugong: true,
	},
};

export const skill = {
	//公孙渊
	stdhuaiyi: {
		audio: "rehuaiyi",
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("h");
		},
		forced: true,
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			await player.showCards(hs, get.translation(player) + "发动了【怀异】");
			const colors = [];
			for (let card of hs) {
				colors.add(get.color(card));
			}
			if (colors.length < 2) {
				return;
			}
			const result = await player
				.chooseControl(colors)
				.set("ai", () => {
					return _status.event.color;
				})
				.set(
					"color",
					(function () {
						return colors.sort((a, b) => {
							return player.countCards("h", { color: a }) - player.countCards("h", { color: b });
						})[0];
					})()
				)
				.forResult();
			const discards = player.getCards("h", { color: result.control });
			if (discards.length) {
				await player.discard(discards);
				if (game.hasPlayer(current => current != player && current.countCards("he"))) {
					const result2 = await player
						.chooseTarget(`获得至多${discards.length}名其他角色各一张牌`, [1, discards.length], true, function (card, player, target) {
							return target != player && target.countCards("he") > 0;
						})
						.set("ai", function (target) {
							const player = get.player();
							return get.effect(target, { name: "shunshou_copy2" }, player, player);
						})
						.forResult();
					await player.gainMultiple(result2.targets.sortBySeat(), "he");
					if (result2.targets.length > 1) {
						await player.loseHp();
					}
				}
			}
		},
	},
	stdfengbai: {
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		zhuSkill: true,
		logTarget: (event, player, triggername, target) => target,
		check(event, player) {
			return get.effect(event.indexedData, { name: "draw" }, player, player) > 0;
		},
		getIndex(event, player) {
			if (!event.getg || !event.getl) {
				return false;
			}
			const cards = event.getg(player);
			return game
				.filterPlayer(current => {
					if (current == player || current.group != "qun") {
						return false;
					}
					const evt = event.getl(current);
					if (!evt || !evt.es) {
						return false;
					}
					game.log(evt.es);
					return evt.es.some(card => cards.includes(card));
				})
				.sortBySeat();
		},
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
	},
};

export const translate = {
	std_gongsunyuan: "标公孙渊",
	std_gongsunyuan_prefix: "标",
	stdhuaiyi: "怀异",
	stdhuaiyi_info: "锁定技，准备阶段，你展示所有手牌，若颜色不同，你弃置其中一种颜色的所有牌，然后获得至多等量名其他角色各一张牌，若选择角色数大于1，你失去1点体力。",
	stdfengbai: "封拜",
	stdfengbai_info: "主公技，当你获得一名群势力角色装备区内的牌后，你可以令其摸一张牌。",
};

export const characterTitle = {
	std_gongsunyuan: "恣睢海外",
};

export const rank = "b";

export const rarity = "rare";
