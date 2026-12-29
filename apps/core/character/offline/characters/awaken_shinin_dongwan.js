import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	awaken_shinin_dongwan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["shinin_shengyan", "shinin_gongming"],
		isUnseen: true,
	},
};

export const skill = {
	shinin_shengyan: {
		forced: true,
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			if (!event.targets?.length) {
				return false;
			}
			const type = get.type(event.card);
			if (type != "basic" && type != "trick") {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.effectCount++;
			game.log(trigger.card, "额外结算一次");
			if (!game.hasPlayer(current => current != player)) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"圣焰：选择一项并对一名其他角色造成1点火焰伤害",
						[
							[
								["moli", "消耗1点魔力"],
								["hp", "失去1点体力"],
							],
							"tdnodes",
						],
					],
					filterTarget: lib.filter.notMe,
					ai1(button) {
						const player = get.player();
						if (player.hp > 1 && player.hasSkill("shinin_gongming")) {
							return button.link == "hp" ? 2 : 1;
						}
						return button.link == "hp" ? 1 : 2;
					},
					ai2(target) {
						const player = get.player();
						return get.damageEffect(target, player, player, "fire");
					},
					forced: true,
				})
				.forResult();
			if (result?.links?.length && result.targets?.length) {
				if (result.links[0] == "hp") {
					await player.loseHp();
				} else {
					player.removeMark("dongwan_moli", 1, false);
					game.log(player, `消耗了1点`, "<span style='color: #d69dc8ff'>魔力</span>");
				}
				const target = result.targets[0];
				player.line(target, "fire");
				target.damage("fire");
			}
		},
	},
	shinin_gongming: {
		trigger: {
			player: ["removeMark", "loseHpAfter"],
		},
		logTarget(event, player) {
			const getTitles = current => {
				return get
					.nameList(current)
					.map(name => get.characterTitle(name))
					.filter(title => title.length)
					.toUniqued();
			};
			return game.filterPlayer(current => getTitles(current).containsSome(...getTitles(player)));
		},
		filter(event, player) {
			if (event.name == "removeMark") {
				if (event.num <= 0 || event.markName != "dongwan_moli") {
					return false;
				}
			}
			const targets = get.info("shinin_gongming").logTarget(event, player);
			return targets?.length;
		},
		check(event, player) {
			const targets = get.info("shinin_gongming").logTarget(event, player);
			return targets.reduce((sum, current) => sum + get.effect(current, { name: "draw" }, player, player), 0) >= 0;
		},
		frequent(event, player) {
			const targets = get.info("shinin_gongming").logTarget(event, player);
			return player.getFriends(true).containsAll(...targets);
		},
		onremove: true,
		async content(event, trigger, player) {
			player.addMark(event.name, 1, false);
			await game.asyncDraw(event.targets, player.countMark(event.name));
		},
	},
};

export const translate = {
	awaken_shinin_dongwan: "闪耀战姬董绾",
	awaken_shinin_dongwan_prefix: "闪耀战姬",
	shinin_shengyan: "圣焰",
	shinin_shengyan_info: "锁定技，你使用牌额外结算一次，然后你消耗1点魔力或失去1点体力，对一名其他角色造成1点火焰伤害。",
	shinin_gongming: "共鸣",
	shinin_gongming_info: "你消耗1点魔力或失去1点体力后，你可以令与你称号相同的所有角色各摸X张牌（X为你此次变身期间发动此技能的次数）。",
};

export const characterTitle = {
	awaken_shinin_dongwan: "闪耀战姬",
};

export const characterIntro = {
	awaken_shinin_dongwan: "董绾在五个姐妹中排行老四，外热内冷，个性活泼，大开大合，年纪偏小。且带有一点疯批属性，使用红色火属性能量。",
};
