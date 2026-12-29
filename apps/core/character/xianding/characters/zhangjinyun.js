import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangjinyun: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dchuizhi", "dcjijiao"],
	},
};

export const skill = {
	//张瑾云
	dchuizhi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const next = player.chooseToDiscard({
				prompt: get.prompt(event.skill),
				prompt2: "你可以选择弃置任意张手牌并点击“确定”，将手牌摸至与全场手牌数最多的角色数相同。",
				selectCard: [0, Infinity],
				allowChooseAll: true,
				chooseonly: true,
				ai: card => {
					if (_status.event.isMax) {
						if (ui.selected.cards.length) {
							return -get.value(card);
						}
						return 0;
					}
					return 6 - get.value(card);
				},
			});
			next.set("isMax", player.isMaxHandcard());
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			if (event.cards?.length) {
				await player.discard(event.cards);
			}
			let num = 0;
			const targets = game.filterPlayer();
			for (const current of targets) {
				if (current.isMaxHandcard()) {
					num = current.countCards("h");
					break;
				}
			}
			num = Math.max(1, Math.min(5, num - player.countCards("h")));
			await player.draw(num);
		},
	},
	dcjijiao: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		init(player) {
			player.addSkill("dcjijiao_machi");
		},
		onremove(player) {
			player.removeSkill("dcjijiao_machi");
		},
		onChooseToUse(event) {
			if (event.dcjijiao === undefined && !game.online) {
				const bool = lib.skill.dcjijiao.getCards(event.player, true);
				event.set("dcjijiao", bool);
			}
		},
		filter(event, player) {
			return event.dcjijiao;
		},
		filterTarget: true,
		getCards(player, bool) {
			const cards = Array.from(ui.discardPile.childNodes);
			const gains = game
				.getAllGlobalHistory("everything", evt => {
					if (evt.name === "lose" || evt.name === "loseAsync") {
						if (!evt.getl) {
							return false;
						}
						if (evt.type !== "discard" || evt.getlx === false) {
							return false;
						}
						return evt.getl(player)?.cards2?.length > 0;
					}
					return evt.name === "useCard" && evt.player === player && evt.cards?.length > 0;
				})
				.reduce((list, evt) => {
					if (evt.name === "useCard") {
						return list.addArray(evt.cards);
					}
					return list.addArray(evt.getl(player)?.cards2);
				}, [])
				.filter(i => cards.includes(i));
			if (bool) {
				return gains.some(card => get.type(card) === "trick");
			}
			return gains.filter(card => get.type(card) === "trick");
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			const cards = lib.skill.dcjijiao.getCards(player);
			if (cards.length) {
				target.gain(cards, "gain2").gaintag.add("dcjijiao");
				target.addSkill("dcjijiao_nowuxie");
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (ui.cardPile.childNodes.length > game.players.length * 5 && !player.hasSkill("dcjijiao_risutoa") && !game.hasPlayer(current => current.hp <= 1) && game.countPlayer(current => current.hp === 2 && current.countCards("hes") < 3) <= 1) {
						return 0;
					}
					return 5;
				},
			},
		},
		subSkill: {
			machi: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					global: ["washCard", "die"],
				},
				filter(event, player) {
					return player.hasSkill("dcjijiao", null, false, false);
				},
				async content(event, trigger, player) {
					player.addSkill("dcjijiao_risutoa");
				},
			},
			risutoa: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { global: "phaseAfter" },
				async content(event, trigger, player) {
					if (player.awakenedSkills.includes("dcjijiao")) {
						player.restoreSkill("dcjijiao");
						game.log(player, "重置了", "#g【继椒】");
						//player.removeSkill('dcjijiao_machi');
					}
					player.removeSkill("dcjijiao_risutoa");
				},
			},
			nowuxie: {
				trigger: { player: "useCard1" },
				forced: true,
				charlotte: true,
				firstDo: true,
				popup: false,
				filter(event, player) {
					if (get.type(event.card) !== "trick") {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dcjijiao")) {
								return true;
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					trigger.nowuxie = true;
				},
				onremove(player) {
					player.removeGaintag("dcjijiao");
				},
			},
		},
	},
};

export const translate = {
	zhangjinyun: "张瑾云",
	dchuizhi: "蕙质",
	dchuizhi_info: "准备阶段，你可以选择是否弃置任意张手牌，然后将手牌摸至与全场手牌数最多的角色相同（至少摸一张，至多摸五张）。",
	dcjijiao: "继椒",
	dcjijiao_info: `限定技。出牌阶段，你可以令一名角色获得所有弃牌堆中你于本局游戏内使用或弃置过的普通锦囊牌，且这些牌不能被【无懈可击】响应。一名角色的回合结束后，若本回合牌堆洗过牌或有角色死亡，你重置此技能。`,
	"#dchuizhi1": "妾有一席幽梦，予君三千暗香。",
	"#dchuizhi2": "我有玲珑之心，其情唯衷陛下。",
	"#dcjijiao1": "哀吾姊早逝，幸陛下垂怜。",
	"#dcjijiao2": "居椒之殊荣，妾得之惶恐。",
	"#zhangjinyun:die": "陛下，妾身来陪你了……",
};

export const characterTitle = {
	zhangjinyun: "慧秀淑德",
};

export const characterIntro = {
	zhangjinyun: "张瑾云，张星彩的妹妹，刘禅的第二任皇后，238年正月立为皇后。景耀六年（263年），蜀汉灭亡，刘禅被俘，此后，受封为安乐公。张皇后也随之成为安乐公夫人，咸熙元年（264年），随刘禅到洛阳。",
};

export const rank = "b";

export const rarity = "rare";
