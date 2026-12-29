import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_kongrong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsbliwen", "olsbzhengyi"],
	},
};

export const skill = {
	//OL谋孔融
	olsbliwen: {
		audio: 2,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && _status.currentPhase === player) {
					const evt = player.getLastUsed(1);
					if (evt && evt.card && ((get.suit(evt.card) && get.suit(evt.card) == get.suit(card)) || get.type2(evt.card) == get.type2(card))) {
						return num + 10;
					}
				}
			},
		},
		trigger: {
			global: "phaseBefore",
			player: ["phaseEnd", "useCardAfter", "respondAfter", "enterGame"],
		},
		filter(event, player, name) {
			if (name == "phaseEnd") {
				return game.hasPlayer(current => current !== player && current.countMark("olsbliwen") < 5) && player.hasMark("olsbliwen");
			}
			if (player.countMark("olsbliwen") >= 5) {
				return false;
			}
			if (!["respond", "useCard"].includes(event.name)) {
				return event.name !== "phase" || game.phaseNumber === 0;
			}
			const evts = game.getAllGlobalHistory("everything", evt => ["useCard", "respond"].includes(evt.name) && evt.player == player && evt != event);
			if (!evts.length) {
				return false;
			}
			const {
				lastItem: { card },
			} = evts;
			return get.suit(card) == get.suit(event.card) || get.type2(card) == get.type2(event.card);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			if (event.triggername == "phaseEnd") {
				const list = game.filterPlayer(current => current !== player && current.countMark("olsbliwen") < 5);
				const num = Math.min(player.countMark("olsbliwen"), list.length);
				if (num > 0) {
					const result = await player
						.chooseTarget(
							"是否发动【立文】？",
							"将任意枚“贤”标记分配给等量任意其他角色",
							(card, player, target) => {
								return target !== player && target.countMark("olsbliwen") < 5;
							},
							[1, num]
						)
						.set("ai", target => get.attitude(get.event().player, target) * (target.countCards("h") + 1))
						.forResult();
					if (result?.bool) {
						player.line(result.targets);
						player.removeMark("olsbliwen", result.targets.length);
						for (const target of result.targets.sortBySeat()) {
							target.addMark("olsbliwen", 1);
						}
					}
				}
				const targets = game.filterPlayer(target => target.hasMark("olsbliwen")).sort((a, b) => b.countMark("olsbliwen") - a.countMark("olsbliwen"));
				if (!targets.length) {
					return;
				}
				player.line(targets);
				for (const target of targets) {
					const result = await target
						.chooseToUse(
							function (card) {
								const evt = _status.event;
								if (!lib.filter.cardEnabled(card, evt.player, evt)) {
									return false;
								}
								return get.position(card) == "h";
							},
							'###立文###<div class="text center">使用一张手牌，或移去所有“贤”标记并令' + get.translation(player) + "摸等量的牌</div>"
						)
						.set("addCount", false)
						.forResult();
					if (!result?.bool) {
						const num = target.countMark("olsbliwen");
						target.clearMark("olsbliwen");
						await player.draw(num);
					}
				}
			} else {
				player.addMark("olsbliwen", ["useCard", "respond"].includes(trigger.name) ? 1 : Math.min(3, 5 - player.countMark("olsbliwen")));
			}
		},
		intro: {
			name2: "贤",
			content: "mark",
		},
		marktext: "贤",
		ai: { threaten: 3 },
	},
	olsbzhengyi: {
		audio: 2,
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			if (event.hasNature() || !event.player.hasMark("olsbliwen")) {
				return false;
			}
			return game.hasPlayer(target => target != event.player && target.hasMark("olsbliwen"));
		},
		logTarget(event, player) {
			return game.filterPlayer(target => target != event.player && target.hasMark("olsbliwen"));
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const targets = game.filterPlayer(target => target != trigger.player && target.hasMark("olsbliwen"));
			const choices = [];
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseBool, [trigger]).forResult();
			for (const current of targets) {
				const { bool } = map.get(current);
				if (bool) {
					choices.add(current);
				}
				current.chat(bool ? "同意" : "拒绝");
			}
			if (!choices.length) {
				trigger.player.chat("杯具");
			} else {
				trigger.cancel();
				trigger.player.chat("洗具");
				game.log(choices, "响应了", trigger.player, "的号召");
				const max = Math.max(...choices.slice().map(current => current.getHp()));
				const target = choices.find(current => current.getHp() == max);
				if (target) {
					await target.loseHp(trigger.num);
				}
			}
		},
		chooseBool(player, trigger, eventId) {
			return player
				.chooseBool()
				.set("prompt", "是否失去" + trigger.num + "点体力，为" + get.translation(trigger.player) + "取消此次伤害？")
				.set(
					"choice",
					(function (player, trigger) {
						const target = trigger.player;
						let eff1 = get.damageEffect(target, trigger.source, player);
						if (trigger.num > 1) {
							eff1 = Math.min(-1, eff1) * trigger.num;
						}
						const eff2 = get.effect(player, { name: "losehp" }, player, player) * trigger.num;
						return eff2 > eff1;
					})(player, trigger)
				)
				.set("id", eventId)
				.set("_global_waiting", true);
		},
		ai: { combo: "olsbliwen" },
	},
};

export const translate = {
	ol_sb_kongrong: "OL谋孔融",
	ol_sb_kongrong_prefix: "OL谋",
	olsbliwen: "立文",
	olsbliwen_info: (() => {
		let list = ["游戏开始时，你获得3枚“贤”标记（一名角色的“贤”标记上限为5）", "当你使用或打出牌后，若此牌与你使用或打出的上一张牌的花色或类型相同，则你获得1枚“贤”标记", "回合结束时，你依次执行：⒈你可以将任意枚“贤”标记分配给等量其他角色；⒉场上所有有“贤”标记的角色按照“贤”标记由大到小的顺序（“贤”标记数相同的角色按座次逆时针排序）依次选择是否使用一张手牌，若不选择使用，则其移去所有“贤”标记，然后你摸等量的牌"];
		return list.map((item, i) => ["①", "②", "③"][i] + item).join("。") + "。";
	})(),
	olsbzhengyi: "争义",
	olsbzhengyi_info: "当一名有“贤”标记的角色受到非属性伤害时，其以外所有有“贤”标记的角色同时选择是否取消此伤害，所有角色选择完毕后，若有角色选择是，则取消此伤害，然后选择是的角色中体力值最大的一名角色依次失去X点体力（X为伤害值）。",
	"#olsbliwen1": "伐竹筑学宫，大庇天下士子。",
	"#olsbliwen2": "学而不厌，诲人不倦，何有于我哉。",
	"#olsbzhengyi1": "保纳舍藏者，融也，当坐之。",
	"#olsbzhengyi2": "子曰当仁不让，当义，亦不能让。",
	"#ol_sb_kongrong:die": "为父将去，子何以不辞？",
};

export const characterTitle = {
	ol_sb_kongrong: "豪气贯长虹",
};

export const rank = "am";

export const rarity = "epic";
