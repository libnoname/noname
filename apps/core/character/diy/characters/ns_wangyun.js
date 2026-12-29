import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_wangyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["liangji", "jugong", "chengmou"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	liangji: {
		derivation: ["wushuang", "lijian"],
		audio: ["liangji", 2],
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && !target.hasSkill("liangji_1");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseCard("h", "环计：将一张牌置于" + get.translation(target) + "的武将牌上", true)
				.set("ai", function (card) {
					if (get.attitude(_status.event.player, _status.event.getParent().player) > 0) {
						return 7 - get.value(card);
					}
					return -get.value(card);
				})
				.forResult();
			if (result.bool) {
				player.$give(result.cards, target);
				await player.lose(result.cards, ui.special);
				target.storage.liangji_1 = result.cards;
				target.storage.liangji_1_source = target;
				target.syncStorage("liangji_1");
				target.addSkill("liangji_1");
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (get.attitude(player, target) > 0) {
						return Math.sqrt(target.countCards("he"));
					}
					return 0;
				},
				player: 1,
			},
		},
		subSkill: {
			1: {
				trigger: {
					player: "phaseDrawBegin",
				},
				forced: true,
				mark: true,
				intro: {
					content: "cards",
				},
				async content(event, trigger, player) {
					const cards = player.storage.liangji_1;
					if (cards) {
						await player.gain(cards, "gain2");
					}
					player.storage.liangji_1 = 0;
					const skills = [];
					if (player.hasSex("male")) {
						skills.add("wushuang");
					}
					if (player.hasSex("female")) {
						skills.add("lijian");
					}
					if (skills.length) {
						await player.addTempSkills(skills);
					}
					player.removeSkill("liangji_1");
				},
				sub: true,
			},
		},
	},
	jugong: {
		audio: ["jingong", 2],
		trigger: {
			global: "damageEnd",
		},
		usable: 1,
		frequent: true,
		marktext: "功",
		init(player) {
			player.storage.jugong = [];
		},
		filter(event, player) {
			return event.card && (event.card.name == "sha" || event.card.name == "juedou") && event.notLink() && _status.currentPhase != player;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (!player.countCards("h")) return;
			const result = await player.chooseCard("将" + get.cnNumber(1) + "张手牌置于武将牌上作为”功”", 1, true).forResult();
			if (result.cards && result.cards.length) {
				await player.lose(result.cards, ui.special);
				player.storage.jugong = player.storage.jugong.concat(result.cards);
				player.syncStorage("jugong");
				player.markSkill("jugong");
				game.log(player, "将", result.cards, "置于武将牌上作为”功”");
			}
		},
		intro: {
			content: "cards",
		},
		group: "jugong_1",
		subSkill: {
			1: {
				trigger: {
					player: "damageBegin",
				},
				filter(event, player) {
					return player.storage.jugong.length > 1;
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					result = await player.chooseCardButton("移去两张“功”", 2, player.storage.jugong, true).forResult();

					// step 1
					if (event.directresult || result.bool) {
						player.logSkill("jugong");
						const links = event.directresult || result.links;
						for (const link of links) {
							player.storage.jugong.remove(link);
						}
						player.syncStorage("jugong");
						if (!player.storage.jugong.length) {
							player.unmarkSkill("jugong");
						} else {
							player.markSkill("jugong");
						}
						player.$throw(links);
						game.log(player, "被移去了", links);
						for (const link of links) {
							ui.discardPile.appendChild(link);
						}
					}

					// step 2
					trigger.cancel();
				},
				sub: true,
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [0.5, get.tag(card, "damage") * 2];
						}
						if (!target.hasSkill("paiyi") && target.hp > 1) {
							return [0.5, get.tag(card, "damage") * 1.5];
						}
						if (target.hp == 3) {
							return [0.5, get.tag(card, "damage") * 0.2];
						}
						if (target.hp == 2) {
							return [0.1, get.tag(card, "damage") * 0.1];
						}
					}
				},
			},
		},
	},
	chengmou: {
		audio: ["moucheng", 2],
		trigger: {
			player: "phaseDrawBegin",
		},
		frequent: true,
		filter(event, player) {
			return player.storage.jugong.length > 0;
		},
		async content(event, trigger, player) {
			// step 0
			if (player.storage.jugong.length > 2) {
				await player.loseHp();
			}

			// step 1
			const cards = player.storage.jugong;
			if (cards) {
				await player.gain(cards, "gain2");
			}
			player.storage.jugong = [];

			// step 2
			trigger.cancel();
		},
		ai: {
			combo: "jugong",
		},
	},
};

export const translate = {
	ns_wangyun: "王允",
	liangji: "环计",
	liangji_info: `出牌阶段限一次，你可以选择一名未以此法放置牌的其他角色并将一张手牌置于其武将牌上。目标角色于摸牌阶段开始时，获得此牌。若其为男性角色，则获得技能${get.poptip("wushuang")}，若其为女性角色，则获得技能${get.poptip("lijian")}，直到回合结束。`,
	chengmou: "逞谋",
	chengmou_info: "摸牌阶段开始时，若你有“功”牌，你获得之并跳过摸牌阶段，若你所获得的“功”牌多于两张，你须失去1点体力。",
	jugong: "居功",
	jugong_info: "回合外每名角色的回合限一次，每当场上有角色因受到【杀】或【决斗】造成的伤害，你可以摸一张牌并且将一张手牌置于你的武将牌上，称之为“功”。在你即将受到伤害时，你可以弃置两张“功”，防止此伤害。",
};

export const characterTitle = {
	ns_wangyun: "#rSukincen",
};

export const rank = "b";

export const rarity = "rare";
