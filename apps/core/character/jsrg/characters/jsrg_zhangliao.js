import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangliao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhengbing", "jsrgtuwei"],
		doubleGroup: ["wei", "qun"],
	},
};

export const skill = {
	//张辽
	jsrgzhengbing: {
		audio: 2,
		enable: "phaseUse",
		usable: 3,
		filter(event, player) {
			return player.group == "qun";
		},
		filterCard: lib.filter.cardRecastable,
		check(card) {
			let player = _status.event.player,
				val = 5 + ["shan", "tao"].includes(get.name(card)) * 1.5;
			if (player.needsToDiscard() > 2 && get.name(card) == "sha" && player.countCards("hs", "sha") > 1) {
				val += 0.5;
			}
			return val - get.value(card);
		},
		position: "he",
		groupSkill: "qun",
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			switch (get.name(cards[0])) {
				case "sha":
					player.addTempSkill("jsrgzhengbing_sha");
					player.addMark("jsrgzhengbing_sha", 2, false);
					break;
				case "shan":
					await player.draw();
					break;
				case "tao":
					await player.changeGroup("wei");
			}
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("jsrgzhengbing_sha");
					},
				},
				intro: {
					content: "手牌上限+#",
				},
			},
		},
	},
	jsrgtuwei: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return (
				player.group == "wei" &&
				game.hasPlayer(current => {
					return player.inRange(current) && current.countGainableCards(player, "he") > 0;
				})
			);
		},
		groupSkill: "wei",
		direct: true,
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseTarget(
					get.prompt("jsrgtuwei"),
					"获得攻击范围内任意名角色的各一张牌。然后回合结束时这些角色中未受过伤害的角色依次获得你的一张牌。",
					(card, player, target) => {
						return player.inRange(target) && target.countGainableCards(player, "he") > 0;
					},
					[1, Infinity]
				)
				.set("ai", target => {
					let player = _status.event.player;
					return get.effect(target, { name: "shunshou_copy2" }, player, player);
				})
				.forResult();
			if (result.bool) {
				let targets = result.targets.slice();
				targets.sortBySeat();
				player.logSkill("jsrgtuwei", targets);
				player.gainMultiple(result.targets, "he");
				player.addTempSkill("jsrgtuwei_backfire");
				player.markAuto("jsrgtuwei_backfire", targets);
			}
		},
		subSkill: {
			backfire: {
				audio: "jsrgtuwei",
				trigger: {
					player: "phaseEnd",
				},
				charlotte: true,
				onremove: true,
				forced: true,
				filter(event, player) {
					return player.getStorage("jsrgtuwei_backfire").some(target => {
						return !target.getHistory("damage").length && target.isIn();
					});
				},
				async content(event, trigger, player) {
					const targets = player.getStorage("jsrgtuwei_backfire").filter(target => !target.getHistory("damage").length && target.isIn());
					targets.sortBySeat();

					for (const target of targets) {
						if (target.isIn() && player.countGainableCards(target, "he")) {
							target.line(player);
							await target.gainPlayerCard(player, true, "he");
						}
						if (!player.countCards("he")) {
							break;
						}
					}
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (player != target && get.tag(card, "damage") && target && player.getStorage("jsrgtuwei_backfire").includes(target) && !target.getHistory("damage").length) {
								return [1, 1, 1, 0];
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhangliao: "承张辽",
	jsrg_zhangliao_prefix: "承",
	jsrgzhengbing: "整兵",
	jsrgzhengbing_info: "群势力技。出牌阶段限三次。你可以重铸一张牌，若此牌为：【杀】，你本回合手牌上限+2；【闪】，你摸一张牌；【桃】，你变更势力为魏。",
	jsrgtuwei: "突围",
	jsrgtuwei_info: "魏势力技。出牌阶段开始时，你可以获得攻击范围内任意名角色各一张牌。然后此回合结束时，这些角色中未于本回合受到过伤害的角色依次获得你的一张牌。",
	"#jsrgzhengbing1": "厉兵秣马，待敌制胜。",
	"#jsrgzhengbing2": "戎装既整，如羽扣弦。",
	"#jsrgtuwei1": "成败之机，在此一战！",
	"#jsrgtuwei2": "一相与一，勇者得前！",
	"#jsrg_zhangliao:die": "病厄缠身，君恩难报……",
};

export const characterTitle = {
	jsrg_zhangliao: "利刃风骑",
};

export const rank = "d";

export const rarity = "rare";
