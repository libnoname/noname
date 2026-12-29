import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_liuyong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["jsrgdanxin", "jsrgfengxiang"],
		dieAudios: ["liuyong"],
	},
};

export const skill = {
	//刘永
	jsrgdanxin: {
		enable: "chooseToUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			const count = event.player.getHistory("useSkill", evt => evt.skill == "jsrgdanxin").length + 1;
			event.set("jsrgdanxin_count", count);
		},
		viewAs: {
			name: "tuixinzhifu",
			storage: { jsrgdanxin: true },
		},
		filterCard: true,
		selectCard() {
			const count = get.event().jsrgdanxin_count;
			return count;
		},
		check(card) {
			let val = get.value(card);
			if (get.suit(card) == "heart") {
				return 1 / Math.max(0.1, val);
			}
			return 6 - val;
		},
		position: "hes",
		async precontent(event, trigger, player) {
			player.addTempSkill("jsrgdanxin_effect");
		},
		ai: {
			order(item, player) {
				if (game.hasPlayer(current => player != current && player.canUse({ name: "tuixinzhifu" }, current) && get.effect(current, "jsrgdanxin", player, player) > 0)) {
					return 10;
				}
				return 5;
			},
			result: {
				target(player, target) {
					if (player.isDamaged() || (get.attitude(player, target) > 0 && target.isDamaged())) {
						const bool =
							(player.hasSkillTag("viewHandcard", null, target, true) && target.hasCard({ suit: "heart" }, "h")) ||
							target.hasCard(card => {
								if (["e", "j"].includes(get.position(card))) {
									return get.suit(card) == "heart";
								}
								return get.suit(card) == "heart" && card.isKnownBy(player);
							}, "hej");
						return 1 + get.recoverEffect(player, player, player) + get.recoverEffect(target, player, player) + bool ? 2 : 0;
					}
					return lib.card.tuixinzhifu.ai.result.target(player, target);
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					player: ["gainPlayerCardBefore", "chooseToGiveBefore"],
					global: "gainAfter",
				},
				filter(event, player, name) {
					const level = name != "gainAfter" ? 1 : 2;
					return event.getParent(level).card?.storage?.jsrgdanxin;
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					if (event.triggername == "gainAfter") {
						const { targets } = trigger.getParent(2);
						await player.showCards(trigger.cards);
						if (trigger.cards.some(card => get.suit(card) == "heart")) {
							const owners = trigger.cards
								.filter(card => get.suit(card) == "heart")
								.map(card => get.owner(card))
								.toUniqued();
							for (const owner of owners) {
								if (owner && owner.isIn()) {
									await owner.recover();
									await owner.draw();
								}
							}
						}
						if (trigger.player == player) {
							return;
						}
						player.addTempSkill("jsrgdanxin_distance");
						if (!player.storage.jsrgdanxin_distance) {
							player.storage.jsrgdanxin_distance = {};
						}
						const id = targets[0].playerid;
						if (typeof player.storage.jsrgdanxin_distance[id] != "number") {
							player.storage.jsrgdanxin_distance[id] = 0;
						}
						player.storage.jsrgdanxin_distance[id]++;
						player.markSkill("jsrgdanxin_distance");
					} else if (event.triggername == "gainPlayerCardBefore") {
						trigger.ai = button => {
							const { player, target } = get.event();
							const { link: card } = button;
							if (get.recoverEffect(player, player, player) > 0 && get.suit(card) == "heart") {
								return 10;
							}
							if (get.attitude(player, target) > 0) {
								if (get.position(card) == "j") {
									const cardj = card.viewAs ? { name: card.viewAs } : card;
									return get.effect(target, cardj, target, player) < 0 ? 11 : 0;
								} else if (get.position(card) == "e") {
									return get.value(card, target) <= 0 ? 5 : 0;
								} else {
									return 6 - get.value(card);
								}
							}
							return get.value(card);
						};
					} else {
						trigger.ai = card => {
							const { player, target } = get.event();
							const recover = get.suit(card) == "heart" ? get.recoverEffect(target, player, player) : 0;
							if (get.attitude(player, target) > 0) {
								return recover + get.value(card);
							}
							return recover + 6 - get.value(card);
						};
					}
				},
			},
			distance: {
				onremove: true,
				charlotte: true,
				mod: {
					globalFrom(player, target, distance) {
						if (!player.storage.jsrgdanxin_distance) {
							return;
						}
						const dis = player.storage.jsrgdanxin_distance[target.playerid];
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
	jsrgfengxiang: {
		audio: "fengxiang",
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		forced: true,
		direct: true,
		filter(event, player, name) {
			const key = name == "damageEnd" ? "damage" : "sourceDamage";
			if (player.getHistory(key).indexOf(event) !== 0) {
				return false;
			}
			return game.hasPlayer(current => {
				return current.countCards("e");
			});
		},
		async content(event, trigger, player) {
			const { bool, targets } = await player
				.chooseTarget(
					"封乡：与一名其他角色交换装备区里的所有牌",
					(card, player, target) => {
						return target.countCards("e") + player.countCards("e") > 0 && player != target;
					},
					true
				)
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					let delta = get.value(target.getCards("e"), player) - get.value(player.getCards("e"), player);
					if (att > 0) {
						if (delta < 0) {
							delta += att / 3;
						}
					} else {
						if (delta < 0) {
							delta -= att / 3;
						}
					}
					return delta;
				})
				.forResult();
			if (bool) {
				player.logSkill("jsrgfengxiang", targets[0]);
				const num = player.countCards("e");
				await player.swapEquip(targets[0]);
				const delta = num - player.countCards("e");
				if (delta > 0) {
					await player.draw(delta);
				}
			}
		},
	},
};

export const translate = {
	jsrg_liuyong: "合刘永",
	jsrg_liuyong_prefix: "合",
	jsrgdanxin: "丹心",
	jsrgdanxin_info: "你可以将X张牌当【推心置腹】使用（X为本回合此技能发动次数），你展示以此法交出与得到的牌，以此法得到♥牌的角色回复1点体力并摸一张牌，然后你至目标角色的距离+1直到回合结束。",
	jsrgfengxiang: "封乡",
	jsrgfengxiang_info: "锁定技，你每回合首次造成或受到伤害后，你与一名其他角色交换装备区里的所有牌。若你装备区里的牌因此减少，你摸等同于减少牌数的牌。",
};

export const characterTitle = {
	jsrg_liuyong: "甘陵王",
};

export const rank = "c";

export const rarity = "rare";
