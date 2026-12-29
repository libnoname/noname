import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gongsunxiu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["dcgangu", "dckuizhen"],
		names: "公孙|修",
	},
};

export const skill = {
	//公孙修
	dcgangu: {
		audio: 2,
		trigger: { global: "loseHpAfter" },
		filter(event, player) {
			return event.player !== player;
		},
		usable: 1,
		forced: true,
		async content(event, trigger, player) {
			await player.draw(3);
			if (!player.isMinHp()) {
				await player.loseHp();
			}
		},
		ai: {
			combo: "dckuizhen",
			halfneg: true,
		},
	},
	dckuizhen: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h", card => game.hasPlayer(current => current != player && lib.filter.canBeGained(card, player, current)));
		},
		filterTarget(card, player, target) {
			if (target == player || !ui.selected.cards?.length) {
				return false;
			}
			return ui.selected.cards.every(cardx => lib.filter.canBeGained(cardx, player, target));
		},
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		position: "h",
		check(card) {
			return 8 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: 0,
		usable: 1,
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			const num = cards.length;
			const next = player.give(cards, target);
			next.gaintag.add(event.name);
			await next;
			await player.randomGain({ num, position: "h", target });
		},
		ai: {
			order: 1,
			result: {
				player: 1,
				target: -1,
			},
		},
		group: ["dckuizhen_effect"],
		subSkill: {
			effect: {
				audio: "dckuizhen",
				forced: true,
				locked: false,
				trigger: { global: ["useCard", "phaseEnd"] },
				filter(event, player) {
					const target = event.player;
					if (event.name == "phase") {
						return game.hasPlayer(current => {
							return (
								!current.hasCards("h", card => card.hasGaintag("dckuizhen")) &&
								current.hasHistory("lose", evt => {
									for (const i in evt.gaintag_map) {
										if (evt.gaintag_map[i].includes("dckuizhen")) {
											return true;
										}
									}
									return false;
								})
							);
						});
					}
					return target.hasHistory("lose", evt => {
						if (evt.getParent() != event) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dckuizhen")) {
								return true;
							}
						}
						return false;
					});
				},
				logTarget(event, player) {
					if (event.name == "useCard") {
						return event.player;
					}
					return game
						.filterPlayer(current => {
							return (
								!current.hasCards("h", card => card.hasGaintag("dckuizhen")) &&
								current.hasHistory("lose", evt => {
									for (const i in evt.gaintag_map) {
										if (evt.gaintag_map[i].includes("dckuizhen")) {
											return true;
										}
									}
									return false;
								})
							);
						})
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const targets = event.targets;
					if (trigger.name == "useCard") {
						await player.draw({ num: 1 });
					} else {
						await game.doAsyncInOrder(targets, async target => {
							await target.loseHp();
						});
					}
				},
			},
		},
	},
};

export const translate = {
	gongsunxiu: "公孙修",
	dcgangu: "干蛊",
	dcgangu_info: "锁定技，每回合限一次。当其他角色失去体力后，你摸三张牌，然后若你的体力不为全场最小，你失去1点体力。",
	dckuizhen: "溃阵",
	dckuizhen_info: "出牌阶段限一次，你可以交给一名其他角色任意张手牌并随机获得其等量张手牌，以此法留在其手牌的牌成为“溃阵”牌。其他角色使用“溃阵”牌时，你摸一张牌。其失去全部“溃阵”牌的回合结束时，失去1点体力。",
	"#dcgangu1": "干父之蛊，全辽裔未竟之业。",
	"#dcgangu2": "承志奉祠，达于行伍之事。",
	"#dckuizhen1": "今一马当先，效霸王破釜！",
	"#dckuizhen2": "自古北马皆傲，视南风为鱼俎。",
	"#gongsunxiu:die": "大星坠地，父子俱亡……",
};

export const characterTitle = {
	gongsunxiu: "寸莛击钟",
};

export const characterIntro = {
	gongsunxiu: "公孙修（？－238），三国时期人物，公孙渊之子。景初元年（237年），魏明帝曹叡派出幽州刺史毌丘俭攻打公孙渊，久战不利回师。公孙渊即自立为燕王，改元绍汉，引诱鲜卑侵扰北方，背叛曹魏。景初二年（238年）春，曹魏又派司马懿和高句丽国王高位宫率军攻打公孙渊，围城日久，公孙渊粮尽之后，与儿子公孙修一起出逃后被擒获，父子二人同时被斩首示众。",
};

export const rank = "bp";

export const rarity = "junk";
