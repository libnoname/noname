import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuanji: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcfangdu", "dcjiexing"],
		names: "袁|null",
	},
};

export const skill = {
	//袁姬
	dcmengchi: {
		audio: "dcfangdu",
		trigger: { player: ["linkBefore", "damageEnd"] },
		forced: true,
		filter(event, player) {
			const num = player.getStat("gain");
			if (num && num > 0) {
				return false;
			}
			if (event.name === "link") {
				return !player.isLinked();
			}
			return !event.hasNature();
		},
		async content(event, trigger, player) {
			if (trigger.name === "link") {
				trigger.cancel();
			} else {
				player.recover();
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.itemtype(player) !== "player" || player._dcmengchi_aiChecking || target.getStat("gain")) {
						return;
					}
					if (card.name === "tiesuo" && !target.isLinked()) {
						return 0;
					}
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (!get.tag(card, "damage") || get.tag(card, "natureDamage")) {
						return;
					}
					if (target.hp <= 1) {
						return 0.75;
					}
					if (
						!target.hasSkillTag("filterDamage", null, {
							player: player,
							card: card,
						}) &&
						player.hasSkillTag("damageBonus", false, {
							target: target,
							card: card,
						})
					) {
						if (target.hp > 2) {
							return 0.5;
						}
						return 0.75;
					}
					if (get.attitude(player, target) > 0) {
						return [0, 0];
					}
					let sha = player.getCardUsable({ name: "sha" });
					player._dcmengchi_aiChecking = true;
					let num = player.countCards("h", card => {
						if (get.name(card) === "sha") {
							if (sha === 0) {
								return false;
							} else {
								sha--;
							}
						}
						return player.canUse(card, target) && get.effect(target, card, player, player) > 0;
					});
					delete player._dcmengchi_aiChecking;
					if (player.hasSkillTag("damage")) {
						num++;
					}
					if (num < 2) {
						return [0, 0];
					}
				},
			},
		},
		mod: {
			cardEnabled(card, player) {
				if (!player.getStat("gain")) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (!player.getStat("gain")) {
					return false;
				}
			},
		},
	},
	dcfangdu: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		forced: true,
		filter(event, player) {
			if (player === _status.currentPhase) {
				return false;
			}
			return (!event.hasNature() && !player.hasHistory("damage", evt => !evt.hasNature() && evt !== event, event)) || (event.hasNature() && !player.hasHistory("damage", evt => evt.hasNature() && evt !== event, event) && event.source && event.source.isIn() && event.source.hasGainableCards(player, "h"));
		},
		async content(event, trigger, player) {
			if (!trigger.hasNature()) {
				await player.recover();
				return;
			}
			const cards = trigger.source.getGainableCards(player, "h");
			if (cards.length) {
				await player.gain({
					cards: [cards.randomGet()],
					source: trigger.source,
					animate: "giveAuto",
					bySelf: true,
				});
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player._dcfangdu_aiChecking || target === _status.currentPhase) {
						return;
					}
					if (!get.tag(card, "damage") || player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (_status.event.getParent("useCard", true) || _status.event.getParent("_wuxie", true)) {
						return;
					}
					if (!get.tag(card, "natureDamage")) {
						if (target.hasHistory("damage", evt => !evt.hasNature())) {
							return 1.5;
						}
						if (
							target.hp <= 1 ||
							(player.hasSkillTag("damageBonus", false, {
								target,
								card,
							}) &&
								!target.hasSkillTag("filterDamage", null, {
									player,
									card,
								}))
						) {
							return 0.75;
						}
						if (get.attitude(player, target) > 0) {
							return [0, 0];
						}
						let sha = player.getCardUsable({ name: "sha" });
						player._dcfangdu_aiChecking = true;
						let num = player.countCards("h", card => {
							if (get.name(card) === "sha") {
								if (sha === 0) {
									return false;
								}
								sha--;
							}
							return player.canUse(card, target) && get.effect(target, card, player, player) > 0;
						});
						delete player._dcfangdu_aiChecking;
						if (player.hasSkillTag("damage")) {
							num++;
						}
						if (num < 2) {
							return [0, 0];
						}
					}
					if (get.tag(card, "natureDamage") && !target.hasHistory("damage", evt => evt.hasNature()) && player.countCards("he") > 1) {
						return [1, 1, 1, -1];
					}
				},
			},
		},
	},
	dcjiexing: {
		audio: 2,
		trigger: { player: ["recoverEnd", "damageEnd", "loseHpEnd"] },
		check(event, player) {
			const current = _status.currentPhase;
			if (!player.hasSkill("dcmengchi") || get.attitude(player, current) >= 0) {
				return true;
			}
			const num = player.getStat("gain");
			if (num && num > 0) {
				return true;
			}
			if (current.countCards("hs", card => current.canUse(card, player) && get.effect(player, card, current, player) < 0) >= 2) {
				return false;
			}
			return true;
		},
		frequent: "check",
		async content(event, trigger, player) {
			player.draw().gaintag = ["dcjiexing"];
			player.addTempSkill("dcjiexing_add");
		},
		subSkill: {
			add: {
				charlotte: true,
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcjiexing")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dcjiexing")) {
							return false;
						}
					},
				},
				onremove(player) {
					player.removeGaintag("dcjiexing");
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "recover")) {
						return [1, 1];
					}
					if (get.tag(card, "damage")) {
						let draw = 0.9;
						if (target.hasSkill("dcmengchi") && target.getStat("gain")) {
							draw = 1.8;
						}
						if (
							target.hp <= 1 ||
							(card.name === "sha" && player.hasSkill("jiu")) ||
							(get.itemtype(player) === "player" &&
								!target.hasSkillTag("filterDamage", null, {
									player: player,
									card: card,
								}) &&
								player.hasSkillTag("damageBonus", false, {
									target: target,
									card: card,
								}))
						) {
							if (target.hp > 2) {
								return [1, draw];
							}
							return;
						}
						return [1, draw];
					}
				},
			},
		},
	},
	//朱建平
	olddcxiangmian: {
		audio: "dcxiangmian",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return !player.getStorage("olddcxiangmian").includes(event.player) && player !== event.player;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge: card => 2 / Math.sqrt(get.number(card, false)),
					judge2: result => result.bool,
				})
				.forResult();
			player.markAuto("olddcxiangmian", [trigger.player]);
			trigger.player.addSkill("olddcxiangmian_countdown");
			if (!trigger.player.storage["olddcxiangmian_countdown"]) {
				trigger.player.storage["olddcxiangmian_countdown"] = [];
			}
			trigger.player.storage["olddcxiangmian_countdown"].push(player.playerid, result.suit, result.number);
			trigger.player.markSkill("olddcxiangmian_countdown");
		},
		intro: { content: "已对$发动过技能" },
		ai: {
			expose: 0.3,
		},
		subSkill: {
			countdown: {
				trigger: { player: "useCardAfter" },
				mark: true,
				marktext: "噬",
				silent: true,
				forced: true,
				charlotte: true,
				intro: {
					markcount(storage) {
						if (!storage) {
							return;
						}
						const list = storage.filter((_, index) => index % 3 === 2);
						return Math.min(...list);
					},
					content(storage, player) {
						const descriptions = Array.from({ length: storage.length / 3 }, (_, index) => `${get.cnNumber(storage[index * 3 + 2])}张${get.translation(storage[index * 3 + 1])}牌`);
						return `使用${descriptions.join("、")}后，失去等同于体力值的体力`;
					},
				},
				filter(event, player) {
					if (!player.getStorage("olddcxiangmian_countdown").length) {
						return false;
					}
					return player
						.getStorage("olddcxiangmian_countdown")
						.filter((_, index) => index % 3 === 1)
						.includes(get.suit(event.card, player));
				},
				async content(event, trigger, player) {
					const storage = player.getStorage("olddcxiangmian_countdown");
					const suit = get.suit(trigger.card, player);
					storage.forEach((value, index) => {
						if (index % 3 === 1 && value === suit) {
							storage[index + 1]--;
						}
					});
					player.markSkill("olddcxiangmian_countdown");
					for (let expiredIndex = storage.findIndex((value, index) => index % 3 === 2 && value <= 0); expiredIndex !== -1; expiredIndex = storage.findIndex((value, index) => index % 3 === 2 && value <= 0)) {
						if (!event.isMine() && !event.isOnline()) {
							game.delayx();
						}
						player.logSkill("olddcxiangmian_countdown");
						storage.splice(expiredIndex - 2, 3);
						if (!storage.length) {
							player.removeSkill("olddcxiangmian_countdown");
						}
						if (player.hp > 0) {
							player.loseHp(player.hp);
						}
					}
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (typeof card !== "object") {
								return;
							}
							const storage = player.getStorage("olddcxiangmian_countdown");
							const imminent = Array.from({ length: storage.length / 3 }, (_, index) => index).some(index => get.suit(card, player) === storage[index * 3 + 1] && storage[index * 3 + 2] === 1);
							if (!imminent) {
								return;
							}
							if (!player.canSave(player) && !get.tag(card, "save")) {
								return [0, -100, 0, 0];
							}
							return [1, -2 * player.hp, 1, 0];
						},
					},
				},
			},
		},
	},
};

export const translate = {
	olddcxiangmian: "相面",
	olddcxiangmian_info: "其他角色的结束阶段，你可以判定。然后你不能再对其发动此技能，其获得以下效果：当其使用第X张结果的花色的牌后（X为结果的点数），其失去等同于其体力值的体力。",
	yuanji: "袁姬",
	dcmengchi: "蒙斥",
	dcmengchi_info: "锁定技，若你未于当前回合得到过牌：你不能使用牌；当你横置前，取消之；当你受到无属性伤害后，回复1点体力。",
	dcfangdu: "芳妒",
	dcfangdu_info: "锁定技，当你于回合外受到伤害后，若此次伤害为你于本回合受到的：第一次无属性伤害，你回复1点体力；第一次属性伤害，你随机获得伤害来源的一张手牌。",
	dcjiexing: "节行",
	dcjiexing_info: "当你受到伤害后、失去体力后或回复体力后，你可以摸一张牌，且此牌不计入本回合的手牌上限。",
	"#dcfangdu1": "浮萍却红尘，何意染是非？",
	"#dcfangdu2": "我本无意争春，奈何群芳相妒。",
	"#dcjiexing1": "女子有节，安能贰其行？",
	"#dcjiexing2": "坐受雨露，皆为君恩。",
	"#yuanji:die": "妾本蒲柳，幸荣君恩……",
};

export const characterTitle = {
	yuanji: "袁门贵女",
};

export const characterIntro = {
	yuanji: "袁氏（生卒年不详），汝南郡汝阳县（今河南商水）人，袁术之女，孙权妃嫔。袁夫人出身世家大族汝南袁氏，其父袁术败亡后，入吴宫拜为夫人，以节操品行着称。",
};

export const rank = "b";

export const rarity = "rare";
