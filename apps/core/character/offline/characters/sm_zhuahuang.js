import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_zhuahuang: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["sm_feidian", "sm_xianxing", "zhuahuang_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_feidian: {
		audio: 2,
		forced: true,
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return get.suit(event.card) === "heart";
		},
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat("card");
				const name = trigger.card.name;
				if (typeof stat[name] === "number" && stat[name] > 0) {
					stat[name]--;
				}
			}
		},
		mod: {
			cardUsable(card, player) {
				if (["unsure", "heart"].includes(get.suit(card))) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (["unsure", "heart"].includes(get.suit(card))) {
					return true;
				}
			},
			cardnumber(card) {
				if (get.suit(card) === "heart") {
					return 13;
				}
			},
		},
		global: "sm_feidian_global",
		subSkill: {
			global: {
				mod: {
					cardEnabled(card, player) {
						let evt = get.event();
						if (evt.name !== "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						if (!evt || !evt.respondTo) {
							return;
						}
						if (!evt.respondTo[0].hasSkill("sm_feidian") || get.suit(evt.respondTo[1], evt.respondTo[0]) !== "heart") {
							return;
						}
						const num = get.number(card);
						if (num !== "unsure" && typeof num === "number" && num < 13) {
							return false;
						}
					},
					cardRespondable(card, player) {
						let evt = get.event();
						if (evt.name !== "chooseToRespond") {
							evt = evt.getParent("chooseToRespond");
						}
						if (!evt || !evt.respondTo) {
							return;
						}
						if (!evt.respondTo[0].hasSkill("sm_feidian") || get.suit(evt.respondTo[1], evt.respondTo[0]) !== "heart") {
							return;
						}
						const num = get.number(card);
						if (num !== "unsure" && typeof num === "number" && num < 13) {
							return false;
						}
					},
				},
			},
		},
	},
	sm_xianxing: {
		audio: 2,
		forced: true,
		trigger: {
			global: "roundStart",
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		logTarget(event, player) {
			return game.filterPlayer(current => player.canCompare(current));
		},
		onRound(event) {
			return !event.xianxing_phase;
		},
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(event.targets).setContent("chooseToCompareMeanwhile").forResult();
			if (!result || result.cancelled) {
				return;
			}
			if (result.winner !== player) {
				await player.damage();
				const { targets: cards, num1, num2 } = result;
				const list = cards.filter((cardx, i) => get.position(cardx) === "d" && num2[i] < num1[i]);
				if (list?.length) {
					await player.gain({
						cards: list,
						animate: "gain2",
					});
				}
				return;
			}
			const next = player.insertPhase();
			if (!trigger._finished) {
				trigger.finish();
				trigger._finished = true;
				trigger._triggered = 5;
				if (!lib.onround.includes(get.info("sm_xianxing").onRound)) {
					lib.onround.push(get.info("sm_xianxing").onRound);
				}
				const evt = trigger.player.insertPhase();
				evt.set("xianxing_phase", true);
				evt.relatedEvent = trigger.relatedEvent || trigger.getParent(2);
				evt.skill = trigger.skill;
				evt._noTurnOver = trigger._noTurnOver;
				evt.set("phaseList", trigger.phaseList);
				evt.pushHandler("xianxing_phase", (event, option) => {
					if (event.step === 0 && option.state === "begin") {
						event.step = 2;
						_status.globalHistory.push({
							cardMove: [],
							custom: [],
							useCard: [],
							changeHp: [],
							everything: [],
						});
						const players = game.players.slice(0).concat(game.dead);
						for (const current of players) {
							current.actionHistory.push({
								useCard: [],
								respond: [],
								skipped: [],
								lose: [],
								gain: [],
								sourceDamage: [],
								damage: [],
								custom: [],
								useSkill: [],
							});
							current.stat.push({ card: {}, skill: {} });
						}
					}
				});
			}
			const nexts = trigger.getParent()?.next;
			if (nexts?.length) {
				for (const evt of nexts.slice(0)) {
					if (evt.finished) {
						continue;
					}
					if (evt === next) {
						break;
					}
					nexts.remove(evt);
					nexts.push(evt);
				}
			}
		},
	},
	zhuahuang_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·爪黄",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("zhuahuang_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_zhuahuang: "爪黄·飞电",
	sm_feidian: "妃殿",
	sm_feidian_info: "锁定技，①你的♥牌无距离次数限制限制且点数视为K。②你使用的♥牌不能被点数小于K的牌响应。",
	sm_xianxing: "先行",
	sm_xianxing_info: "锁定技，每轮开始时，你可与所有角色进行一次共同拼点。若你赢，你执行一个额外回合；若你没赢，你受到1点伤害并获得拼点牌中所有点数小于你的牌。",
	zhuahuang_jipao_append: "<span style='font-family: yuanli'>以魏武之名，驱驰吧！爪黄飞电！</span>",
};

export const characterTitle = {
	sm_zhuahuang: "赛马娘",
};

export const characterIntro = {
	sm_zhuahuang: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
