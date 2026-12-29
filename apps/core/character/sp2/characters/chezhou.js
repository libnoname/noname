import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chezhou: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcshefu", "dcpigua"],
	},
};

export const skill = {
	//侧肘
	dcshefu: {
		audio: 2,
		trigger: {
			global: "damageBefore",
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		filter(event, player) {
			if (!event.source || event.source == event.player || ![event.source, event.player].includes(player)) {
				return false;
			}
			const evt = event.getParent(2);
			return evt && evt.name == "useCard";
		},
		forced: true,
		logTarget(event, player) {
			return event.source == player ? event.player : event.source;
		},
		async content(event, trigger, player) {
			if (!trigger.cards?.length) {
				trigger.cancel();
				return;
			}
			const evt = trigger.getParent(2);
			const cards = evt.cards.filter(card => {
				if (trigger.source._start_cards?.includes(card)) {
					return true;
				}
				return trigger.source.getAllHistory("gain", evt => {
					return evt.cards.includes(card);
				}).length;
			});
			trigger.num = Math.min(
				5,
				cards.length +
					cards.reduce((sum, card) => {
						let num = 0,
							history = trigger.source.actionHistory;
						for (let i = history.length - 1; i >= 0; i--) {
							if (history[i].gain.some(evtx => evtx.cards.includes(card))) {
								break;
							}
							if (history[i].isRound) {
								num++;
							}
							if (i == 0 && trigger.source._start_cards?.includes(card)) {
								num--;
							}
						}
						return sum + num;
					}, 0)
			);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (target == player || !get.tag(card, "damage")) {
						return;
					}
					//临时补丁，等有缘人重写卡牌ai吧
					if (card.name?.endsWith("damage") && lib.card[_status.event?.name]) {
						if (!(_status.event?.cards || []).length) {
							return "zerotarget";
						}
					} else {
						if (!(card.cards || []).length) {
							return "zerotarget";
						}
					}
				},
				player() {
					return lib.skill.dcshefu.ai.effect.target.apply(this, arguments);
				},
			},
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				init(player, skill) {
					const cards = player.getCards("h");
					get.info(skill).onremove(player, skill);
					if (cards.length) {
						for (const card of cards) {
							let num = 1,
								history = player.actionHistory;
							for (let i = history.length - 1; i >= 0; i--) {
								if (history[i].gain.some(evtx => evtx.cards.includes(card))) {
									break;
								}
								if (history[i].isRound) {
									num++;
								}
								if (i == 0 && player._start_cards?.includes(card)) {
									num--;
								}
							}
							num = Math.min(5, num);
							game.broadcastAll(card => {
								card.addGaintag(skill + num);
							}, card);
						}
					}
				},
				onremove(player, skill) {
					for (let i = 1; i < 6; i++) {
						player.removeGaintag(skill + i);
					}
				},
				trigger: {
					player: "gainAfter",
					global: ["loseAsyncAfter", "roundStart"],
				},
				filter(event, player, name) {
					return name == "roundStart" || event.getg?.(player)?.length;
				},
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				},
			},
		},
	},
	dcpigua: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			return event.num > 1 && event.player.isIn() && event.player.countCards("he") && game.roundNumber > 0;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			let result = await player.gainPlayerCard(target, "he", [1, game.roundNumber]).set("prompt", get.prompt2(event.skill, target)).set("logSkill", [event.skill, target]).forResult();
			result.bool = Boolean((result.cards || []).length);
			event.result = result;
		},
		popup: false,
		async content(event, trigger, player) {
			player.addTempSkill("dcpigua_effect");
			player.addGaintag(event.cards, "dcpigua_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card) {
						if (card.hasGaintag("dcpigua_effect")) {
							return true;
						}
					},
					cardDiscardable(card, _, name) {
						if (name == "phaseDiscard" && card.hasGaintag("dcpigua_effect")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	chezhou: "车胄",
	dcshefu: "慑伏",
	dcshefu_mark1: "慑伏1",
	dcshefu_mark2: "慑伏2",
	dcshefu_mark3: "慑伏3",
	dcshefu_mark4: "慑伏4",
	dcshefu_mark5: "慑伏5",
	dcshefu_info: "锁定技，你对其他角色/其他角色对你使用牌的伤害基数改为X（X为此牌对应的所有实体牌最近一次被伤害来源获得后至现在经过的轮次数之和且至多为5）。",
	dcpigua: "披挂",
	dcpigua_info: "当你对一名其他角色造成超过1点伤害后，你可以获得其至多等同于游戏轮次的牌，这些牌本回合不计入你的手牌上限。",
	"#dcshefu1": "刘备！你一介织鞋贩夫，凭什么在这耀武扬威呀？",
	"#dcshefu2": "爷们水里进火里出，是响当当的铁汉子，硬骨头！",
	"#dcpigua1": "今日披挂上阵，定要斩关羽，诛张飞！",
	"#dcpigua2": "坚城在握，你刘玄德又奈我何？",
	"#chezhou:die": "玄德兄，适才相戏耳。",
};

export const characterTitle = {
	chezhou: "当车螳臂",
};

export const characterIntro = {
	chezhou: "车胄（？－199年至200年），东汉末年武将，为曹操所置徐州刺史。建安四年，左将军刘备率军出征，前往下邳，于同年或次年杀死车胄。",
};

export const rank = "b";

export const rarity = "rare";
