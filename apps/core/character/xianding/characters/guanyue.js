import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanyue: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcshouzhi", "dcfenhui"],
	},
};

export const skill = {
	//关樾
	dcshouzhi: {
		audio: 2,
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			let delt = 0;
			player.checkHistory("lose", evt => {
				delt -= evt.hs.length;
			});
			player.checkHistory("gain", evt => {
				delt += evt.cards.length;
			});
			return delt < 0 || (delt > 0 && player.countCards("h"));
		},
		locked(skill, player) {
			return !(player && player.storage.dcshouzhi_modified);
		},
		derivation: ["dcshouzhi_modified"],
		onremove: ["dcshouzhi_modified"],
		async cost(event, trigger, player) {
			let delt = 0;
			player.checkHistory("lose", evt => {
				delt -= evt.hs.length;
			});
			player.checkHistory("gain", evt => {
				delt += evt.cards.length;
			});
			const forced = !player.storage.dcshouzhi_modified;
			if (delt < 0) {
				const bool = forced ? true : (await player.chooseBool(get.prompt(event.skill), "你可以摸两张牌。").forResult()).bool;
				event.result = { bool };
			} else {
				const next = player.chooseCard("守执：请弃置一张手牌").set("filterCard", (card, player) => {
					return lib.filter.cardDiscardable(card, player, "dcshouzhi");
				});
				next.set("forced", forced);
				if (!forced) {
					next.set("prompt", get.prompt(event.skill))
						.set("prompt2", "你可以弃置一张手牌。")
						.set("ai", card => {
							const player = get.player();
							if (player.hasSkill("dcxingmen") && get.recoverEffect(player, player) > 0) {
								return 6 - get.value(card);
							}
							return 0;
						});
				}
				event.result = await next.forResult();
			}
		},
		async content(event, trigger, player) {
			const { cards } = event;
			if (cards?.length) {
				await player.discard(cards);
			} else {
				await player.draw(2);
			}
			await game.delayx();
		},
		subSkill: { modified: {} },
	},
	dcfenhui: {
		onChooseToUse(event) {
			if (game.online || event.type !== "phase") {
				return;
			}
			event.targetprompt2.add(target => {
				if (event.skill !== "dcfenhui" || !target.classList.contains("selectable")) {
					return;
				}
				const count = get.event().dcfenhui_enabled.get(target);
				const num = Math.min(5, count);
				return `${num}恨`;
			});
			const player = event.player;
			const evts = player.getAllHistory("useCard", evt => evt.targets?.length);
			event.set(
				"dcfenhui_enabled",
				game
					.filterPlayer(current => {
						return evts.filter(evt => evt.targets.includes(current)).length;
					})
					.reduce((map, current) => map.set(current, evts.filter(evt => evt.targets.includes(current)).length), new Map())
			);
		},
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			const map = get.event().dcfenhui_enabled;
			if (!map?.size) {
				return false;
			}
			return map.has(target);
		},
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		derivation: ["dcxingmen", "dcshouzhi_modified"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			const count = player.getAllHistory("useCard", evt => {
				return evt.targets?.includes(target);
			}).length;
			target.addMark("dcfenhui_mark", Math.min(5, count));
			await player.draw(Math.min(5, count));
			player.addSkill("dcfenhui_effect");
		},
		subSkill: {
			effect: {
				audio: "dcfenhui",
				trigger: { global: ["damageBegin1", "die", "dyingAfter"] },
				filter(event, player) {
					if (!event.player.hasMark("dcfenhui_mark")) {
						return false;
					}
					if (event.name === "damage") {
						return true;
					}
					if (event.name === "dying" && !event.player?.isIn()) {
						return false;
					}
					return !player.storage.dcshouzhi_modified;
				},
				logTarget: "player",
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					if (trigger.name === "damage") {
						trigger.player.removeMark("dcfenhui_mark", 1);
						trigger.num++;
					} else {
						await player.loseMaxHp();
						player.storage.dcshouzhi_modified = true;
						await player.addSkills("dcxingmen");
					}
				},
			},
			mark: {
				marktext: "恨",
				intro: {
					name: "恨(奋恚)",
					name2: "恨",
					content: "mark",
				},
			},
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					if (
						!player.hasCard(card => {
							return get.tag(card, "damage") && player.canUse(card, target, true, true) && get.effect(target, card, player, player) > 0;
						}, "hs")
					) {
						return 0;
					}
					const count = Math.min(
						5,
						player.getAllHistory("useCard", evt => {
							return evt.targets && evt.targets.includes(target);
						}).length
					);
					let value = Math.max(player.getHp(true), 3) - count;
					if (
						(count - 1) *
							(target.hasSkillTag("filterDamage", null, {
								player: player,
							})
								? 1
								: 2) >=
						target.getHp(true) +
							target.countCards("hs", card => {
								return target.canSaveCard(card, target);
							})
					) {
						value -= 2;
					}
					return Math.min(0, value);
				},
			},
		},
	},
	dcxingmen: {
		audio: 2,
		trigger: { player: "loseAfter" },
		filter(event, player) {
			return event.getParent(2).name === "dcshouzhi" && player.isDamaged();
		},
		frequent: true,
		prompt2: "你可以回复1点体力。",
		group: ["dcxingmen_norespond"],
		check(event, player) {
			return get.recoverEffect(player, player) > 0;
		},
		async content(event, trigger, player) {
			await player.recover();
		},
		derivation: "dcshouzhi",
		ai: { combo: "dcshouzhi" },
		subSkill: {
			norespond: {
				audio: "dcxingmen",
				trigger: { player: "gainAfter" },
				filter(event, player) {
					return event.getParent().name === "draw" && event.cards.length >= 2;
				},
				forced: true,
				locked: false,
				popup: false,
				async content(event, trigger, player) {
					player.addGaintag(trigger.cards, "dcxingmen");
					player.addSkill("dcxingmen_directHit");
				},
			},
			directHit: {
				audio: "dcxingmen",
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).some(tags => tags.includes("dcxingmen"));
					});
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
					trigger.directHit.addArray(game.filterPlayer());
					game.log(trigger.card, "不计次数且不可被响应");
				},
				mod: {
					cardUsable(card, player) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcxingmen"))) {
							return Infinity;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	guanyue: "关樾",
	dcshouzhi: "守执",
	dcshouzhi_info: "锁定技，一名角色的回合结束时，若你的手牌数：大于本回合开始时的手牌数，你弃置一张手牌；小于本回合开始时的手牌数，你摸两张牌。",
	dcshouzhi_modified: "守执·改",
	dcshouzhi_modified_info: "一名角色的回合结束时，若你的手牌数：大于本回合开始时的手牌数，你可以弃置一张手牌；小于本回合开始时的手牌数，你可以摸两张牌。",
	dcfenhui: "奋恚",
	dcfenhui_info: `限定技，出牌阶段，你可以令一名角色获得X枚“恨”标记，你摸等量的牌（X为本局游戏你使用牌指定其为目标的次数且至多为5）。你获得如下效果：⒈当其受到伤害时，你移去其1枚“恨”，令此伤害+1；⒉每局游戏限一次，当其脱离濒死或死亡时，若其有“恨”，你减1点体力上限，修改${get.poptip("dcshouzhi")}并获得${get.poptip("dcxingmen")}。`,
	dcxingmen: "兴门",
	dcxingmen_info: `①当你因${get.poptip("dcshouzhi")}弃置而失去牌后，你可以回复1点体力。②当你因摸牌而得到牌后，若牌数不小于2，则你使用这些牌时无次数限制且不能被响应。`,
	"#dcxingmen1": "尔等，休道我关氏无人！",
	"#dcxingmen2": "义在人心，人人皆可成关公。",
	"#dcfenhui1": "国仇家恨，不共戴天！",
	"#dcfenhui2": "手中虽无青龙吟，心有长刀仍啸月。",
	"#dcshouzhi1": "日暮且眠岗上松，散尽千金买东风。",
	"#dcshouzhi2": "这沽来的酒，哪有赊的有味道。",
	"#guanyue:die": "提履无处归，举目山河冷……",
};

export const dynamicTranslate = {
	dcshouzhi(player) {
		let skillName = "dcshouzhi";
		if (player.storage.dcshouzhi_modified) {
			skillName += "_modified";
		}
		return lib.translate[`${skillName}_info`];
	},
};

export const characterTitle = {
	guanyue: "动心忍性",
};

export const characterIntro = {
	guanyue: "关樾，传说记载之人物，声称是关羽之孙，关平长子。未见载于正史，仅记载于清朝地方志以及传说。清·《江陵县志》：“娶镇东将军女赵氏。生子樾，世居江陵。”。清·《关氏宗谱·江陵县儒学册结》：“平子樾，因守祖、父陵墓遂家于荆州焉，此荆州之关氏所由来也。”",
};

export const rank = "b";

export const rarity = "rare";
