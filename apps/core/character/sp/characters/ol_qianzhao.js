import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_qianzhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olweifu", "olkuansai"],
	},
};

export const skill = {
	//OL牵招
	olweifu: {
		audio: 2,
		enable: "phaseUse",
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		filter(event, player) {
			return player.hasCard(card => lib.filter.cardDiscardable(card, player), "he");
		},
		check(card) {
			var player = get.player();
			return (5 - get.value(card)) / Math.pow(Math.max(0.1, player.getUseValue(card)), 0.33);
		},
		async content(event, trigger, player) {
			await player
				.judge(card => {
					var evt = get.event().getParent("olweifu");
					if (evt.name !== "olweifu") {
						return 0;
					}
					var cardx = evt.cards[0];
					if (get.type2(card) == get.type2(cardx)) {
						return 0.5;
					}
					return 0.1;
				})
				.set("callback", async event => {
					var card = event.judgeResult.card;
					player.addTempSkill("olweifu_clear");
					player.addTempSkill("olweifu_add");
					if (!get.is.object(player.storage.olweifu_add)) {
						player.storage.olweifu_add = {};
					}
					var type = get.type2(card, player);
					if (typeof player.storage.olweifu_add[type] != "number") {
						player.storage.olweifu_add[type] = 0;
					}
					player.storage.olweifu_add[type]++;
					player.markSkill("olweifu_add");
					if (type == get.type2(event.getParent(2).cards[0], player)) {
						player.draw();
					}
				})
				.set("judge2", result => result.bool);
		},
		ai: {
			order: 7,
			result: {
				player(player) {
					return player.hasCard(card => {
						var type = get.type2(card);
						if (type == "equip") {
							return false;
						}
						return (
							player.hasUseTarget(card) &&
							player.getUseValue(card) > 5 &&
							game.countPlayer(current => {
								return lib.filter.targetEnabled2(card, player, current) && get.effect(current, card, player, player) > 0;
							}) +
								1 >
								(get.is.object(player.storage.olweifu_add) ? player.storage.olweifu_add[type] || 0 : 0)
						);
					}, "hs")
						? 1
						: 0;
				},
			},
		},
		subSkill: {
			clear: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					var type = get.type2(event.card);
					if (get.is.object(player.storage.olweifu_add) && typeof player.storage.olweifu_add[type] == "number") {
						return true;
					}
					return false;
				},
				silent: true,
				firstDo: true,
				charlotte: true,
				async content(event, trigger, player) {
					const type = get.type2(trigger.card);
					const num = player.storage.olweifu_add[type];
					delete player.storage.olweifu_add[type];
					if (get.is.empty(player.storage.olweifu_add)) {
						delete player.storage.olweifu_add;
						player.unmarkSkill("olweifu_add");
					}
					trigger._olweifu_clear = num;
				},
			},
			add: {
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (!event._olweifu_clear) {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(current => {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				onremove: true,
				charlotte: true,
				direct: true,
				async content(event, trigger, player) {
					const num = trigger._olweifu_clear;
					const result = await player
						.chooseTarget(get.prompt("olweifu"), "为" + get.translation(trigger.card) + "额外指定" + get.cnNumber(num) + "个目标。", [1, num], (card, player, target) => {
							return !_status.event.sourcex.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target);
						})
						.set("sourcex", trigger.targets)
						.set("ai", function (target) {
							var player = _status.event.player;
							return get.effect(target, _status.event.card, player, player);
						})
						.set("card", trigger.card)
						.forResult();
					if (result.bool) {
						const targets = result.targets;
						player.logSkill("olweifu_add", targets);
						trigger.targets.addArray(targets);
						game.log(targets, "也成为了", trigger.card, "的目标");
						if (!event.isMine() && !event.isOnline()) {
							await game.delayex();
						}
					}
				},
				intro: {
					markcount: () => 0,
					content: (storage, player) => {
						if (!get.is.object(storage)) {
							return;
						}
						var str = "使用下一张以下类型的牌无距离限制，且可以额外指定对应数量个目标：";
						for (var type in storage) {
							str += "<li>" + get.translation(type) + "牌：+" + storage[type];
						}
						return str;
					},
				},
				mod: {
					targetInRange: (card, player) => {
						var type = get.type2(card);
						if (get.is.object(player.storage.olweifu_add) && typeof player.storage.olweifu_add[type] == "number") {
							return true;
						}
					},
				},
			},
		},
	},
	olkuansai: {
		audio: 2,
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			return event.isFirstTarget && event.targets.length >= player.getHp();
		},
		usable: 1,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "令其中一个目标选择一项：1.交给你一张牌；2.令你回复1点体力。", (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set("targets", trigger.targets)
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (att > 0) {
						return 1;
					}
					return (1 - att) / Math.sqrt(1 + target.countCards("he"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let position = "e";
			if (player != target) {
				position += "h";
			}
			const forced = player.isHealthy();
			const str = `请交给其一张牌${forced ? "" : "或点击“取消”令其回复1点体力"}。`;
			const bool = !target.countCards(position)
				? false
				: (
						await target
							.chooseToGive(player, `${get.translation(player)}对你发动了【款塞】`, str, position, forced)
							.set("ai", card => {
								const { player, target, recover } = get.event();
								if (recover) {
									return 0;
								}
								if (get.attitude(player, target) > 0) {
									return get.value(card, player) - get.value(card, target);
								}
								if (get.tag(card, "recover")) {
									return -1;
								}
								return 6.5 - get.value(card);
							})
							.set(
								"recover",
								(() => {
									if (forced) {
										return false;
									}
									var recoverEff = get.recoverEffect(player, target, target);
									var att = get.attitude(target, player);
									if (att < 0) {
										if (recoverEff >= 0) {
											return true;
										}
										if (
											target.hasCard(card => {
												return (get.value(card) < 6.5 && !get.tag(card, "recover")) || get.value(card) <= 0.05;
											}, position)
										) {
											return false;
										}
									} else {
										if (recoverEff > 0) {
											return true;
										}
										if (
											target.hasCard(card => {
												return get.value(card, target) < get.value(card, player);
											}, position)
										) {
											return false;
										}
									}
									return true;
								})()
							)
							.forResult()
					).bool;
			if (!bool) {
				await player.recover(target);
			}
		},
	},
};

export const translate = {
	ol_qianzhao: "牵招",
	olweifu: "威抚",
	olweifu_info: "出牌阶段，你可以弃置一张牌并判定。你本回合下次使用与结果类型相同的牌无距离限制，且可以额外指定一个目标。若你弃置的牌与判定牌类型相同，你摸一张牌。",
	olkuansai: "款塞",
	olkuansai_info: "每回合限一次，当一张牌指定第一个目标后，若目标数不小于你的体力值，你可以令其中一个目标选择一项：1.交给你一张牌；2.令你回复1点体力。",
	"#olweifu1": "蛮人畏威，当束甲抚之。",
	"#olweifu2": "以威为抚，可定万世之太平。",
	"#olkuansai1": "君既以礼相待，我何干戈相向。",
	"#olkuansai2": "我备美酒，待君玉帛。",
	"#ol_qianzhao:die": "玄德兄，弟……来迟矣……",
};

export const characterTitle = {
	ol_qianzhao: "雁门无烟",
};

export const rank = "b";

export const rarity = "rare";
