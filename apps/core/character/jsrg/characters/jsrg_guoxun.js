import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_guoxun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgeqian", "jsrgfusha"],
	},
};

export const skill = {
	//郭循
	jsrgeqian: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || event.targets.length != 1 || event.target == player) {
				return false;
			}
			if (event.card.name == "sha") {
				return true;
			}
			return event.getParent(3).name == "xumou_jsrg";
		},
		prompt2(event, player) {
			return `令${get.translation(event.card)}不计入次数限制，且你获得${get.translation(event.target)}一张牌，然后其可以令你本回合至其的距离+2`;
		},
		group: "jsrgeqian_prepare",
		logTarget: "target",
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				let stat = player.getStat().card,
					name = trigger.card.name;
				if (typeof stat[name] == "number") {
					stat[name]--;
				}
			}
			await player.gainPlayerCard(trigger.target, "he", true);
			const result = await trigger.target
				.chooseBool(`是否令${get.translation(player)}至你的距离于本回合内+2？`)
				.set("ai", () => true)
				.forResult();
			if (result?.bool) {
				player.addTempSkill("jsrgeqian_distance");
				if (!player.storage.jsrgeqian_distance) {
					player.storage.jsrgeqian_distance = {};
				}
				const id = trigger.target.playerid;
				if (typeof player.storage.jsrgeqian_distance[id] != "number") {
					player.storage.jsrgeqian_distance[id] = 0;
				}
				player.storage.jsrgeqian_distance[id] += 2;
				player.markSkill("jsrgeqian_distance");
			}
		},
		subSkill: {
			prepare: {
				audio: "jsrgeqian",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.countCards("h") && !player.isDisabledJudge();
				},
				direct: true,
				async content(event, trigger, player) {
					while (player.countCards("h") && !player.isDisabledJudge()) {
						const result = await player
							.chooseCard(get.prompt("jsrgeqian"), "你可以蓄谋任意次")
							.set("ai", card => {
								const player = get.player();
								if (player.hasValueTarget(card)) {
									return player.getUseValue(card);
								}
								return 0;
							})
							.forResult();
						if (result?.bool && result?.cards?.length) {
							await player.addJudge({ name: "xumou_jsrg" }, result.cards);
						} else {
							break;
						}
					}
				},
			},
			distance: {
				onremove: true,
				charlotte: true,
				mod: {
					globalFrom(player, target, distance) {
						if (!player.storage.jsrgeqian_distance) {
							return;
						}
						const dis = player.storage.jsrgeqian_distance[target.playerid];
						if (typeof dis == "number") {
							return distance + dis;
						}
					},
				},
				intro: {
					content(storage, player) {
						if (!storage) {
							return;
						}
						const map = _status.connectMode ? lib.playerOL : game.playerMap;
						let str = `你本回合：`;
						for (const id in storage) {
							str += "<li>至" + get.translation(map[id]) + "的距离+" + storage[id];
						}
						return str;
					},
				},
			},
		},
	},
	jsrgfusha: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return (
				game.countPlayer(current => {
					return player.inRange(current);
				}) == 1
			);
		},
		filterTarget(card, player, target) {
			return player.inRange(target);
		},
		selectTarget: -1,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			event.target.damage(Math.min(game.countPlayer2(), player.getAttackRange()));
		},
		ai: {
			order: 1,
			result: {
				target: -2,
			},
		},
	},
};

export const translate = {
	jsrg_guoxun: "合郭循",
	jsrg_guoxun_prefix: "合",
	jsrgeqian: "遏前",
	jsrgeqian_info: "①结束阶段，你可以蓄谋任意次。②当你使用【杀】或蓄谋牌指定其他角色为唯一目标后，你可以令此牌不计入次数限制并获得目标一张牌，然后其可以令你本回合至其的距离+2。",
	jsrgfusha: "伏杀",
	jsrgfusha_info: "限定技，出牌阶段，若你的攻击范围内仅有一名角色，你可以对其造成X点伤害（X为你的攻击范围，至多为游戏人数）。",
};

export const characterTitle = {
	jsrg_guoxun: "秉心不回",
};

export const rank = "c";

export const rarity = "rare";
