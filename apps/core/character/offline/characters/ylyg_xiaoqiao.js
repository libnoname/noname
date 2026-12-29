import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["ylygtianxiang", "ylyghongyan"],
		names: "桥|null",
		dieAudios: ["xiaoqiao"],
	},
};

export const skill = {
	//雁翎小乔
	ylygtianxiang: {
		audio: "retianxiang",
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return player.countDiscardableCards(player, "he", { suit: "heart" }) > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill), `弃置一张红桃牌防止${trigger.source ? `${get.translation(trigger.source)}造成的` : ""}伤害`, { suit: "heart" }, "he", "chooseonly")
				.set("ai", card => {
					const { source, player, nature } = get.event().getTrigger();
					if (get.damageEffect(player, source, player, nature) < 0) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.modedDiscard(cards);
			trigger.cancel();
		},
		group: "ylygtianxiang_lose",
		subSkill: {
			lose: {
				trigger: {
					player: ["loseAfter", "compare"],
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
					target: "compare",
				},
				filter(event, player) {
					if (!["chooseToCompare", "equip"].includes(event.name) && !event.visible) {
						return false;
					}
					return get.info("ylygtianxiang_lose").getCards(event, player).length > 0;
				},
				getCards(event, player) {
					let cards;
					if (event.name === "chooseToCompare") {
						if (player === event.player) {
							if (event.iwhile > 0) {
								cards = [];
							}
							return (cards = [event.card1]);
						}
						return (cards = [event.card2]);
					} else {
						cards = event.getl?.(player)?.cards2 || [];
					}
					return cards.filter(card => get.suit(card, player) === "heart" && get.position(card) === "d");
				},
				async cost(event, trigger, player) {
					const cards = get.info(event.skill).getCards(trigger, player);
					event.result = await player
						.chooseTarget(lib.filter.notMe)
						.set("createDialog", [`###${get.prompt(event.skill)}###将这些牌交给一名其他角色，其于此回合结束时失去1点体力（不叠加）`, cards, [dialog => dialog.buttons.forEach(i => (i.style.opacity = 1)), "handle"]])
						.set("ai", target => {
							const { cardsVal, targetsList, player } = get.event();
							const att = get.attitude(player, target);
							const eff = get.effect(target, { name: "losehp" }, player, player);
							if (target.hasSkill("ylygtianxiang_loseHp") && att < 0) {
								return 0;
							}
							return att * (cardsVal - eff) * (targetsList.indexOf(target) / targetsList.length);
						})
						.set("cardsVal", get.value(cards))
						.set("targetsList", (() => game.filterPlayer(current => current !== player).sort((a, b) => get.attitude(player, b) - get.attitude(player, a)))())
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const cards = get.info(event.name).getCards(trigger, player);
					const next = target.gain(cards, "gain2");
					next.giver = player;
					target.addTempSkill(`${event.name}Hp`);
					await next;
				},
			},
			loseHp: {
				charlotte: true,
				forced: true,
				popup: false,
				mark: true,
				intro: {
					content: "回合结束时失去1点体力",
				},
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					await player.loseHp();
				},
			},
		},
	},
	ylyghongyan: {
		audio: "hongyan",
		mod: {
			suit(card, suit) {
				if (suit === "spade") {
					return "heart";
				}
			},
		},
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const keys = ["花色", "颜色", "红色", "黑色"].concat(lib.suit.flatMap(i => [get.translation(i), get.translation(`${i}2`)]));
			const map = new Map();
			game.filterPlayer(target => target !== player && target.hasSex("male")).forEach(target => {
				map.set(target, []);
				const skills = target.getSkills(null, false, false).filter(i => !get.info(i).charlotte);
				if (skills.length) {
					map.get(target).push(
						...skills.filter(i => {
							const info = get.skillInfoTranslation(i, target, true);
							return keys.some(i => info.includes(i));
						})
					);
				}
			});
			if (!Array.from(map.values()).flat().length) {
				player.chat("你走了，我们吃什么啊");
				return;
			}
			const next = player
				.chooseTarget("###红颜###选择获得其他男性角色的一个含颜色或花色的技能", true, (card, player, target) => {
					return get.event().map.get(target)?.length > 0;
				})
				.set("map", map)
				.set("ai", target => Math.random());
			next.targetprompt2.push(target => {
				const { map } = get.event();
				if (!target.classList.contains("selectable") || !map.get(target)?.length) {
					return;
				}
				return map.get(target).map(i => get.translation(i));
			});
			const result = await next.forResult();
			if (result.targets?.length) {
				const {
					targets: [target],
				} = result;
				player.line(target, "yellow");
				const skills = map.get(target);
				let result2;
				skills.length === 1
					? (result2 = { bool: true, links: skills })
					: (result2 = await player
							.chooseButton([`红颜：选择获得一个技能`, [skills, "skill"]], true)
							.set("ai", button => Math.random())
							.forResult());
				if (result2.links?.length) {
					const { links } = result2;
					await player.addSkills(links);
				}
			}
		},
	},
};

export const translate = {
	ylyg_xiaoqiao: "雁翎小乔",
	ylyg_xiaoqiao_prefix: "雁翎",
	ylygtianxiang: "天香",
	ylygtianxiang_info: "当你受到伤害时，你可以弃置一张♥牌防止之；当你正面失去♥牌时，你可以将之交给一名其他角色，其于此回合结束时失去1点体力（不叠加）。",
	ylyghongyan: "红颜",
	ylyghongyan_info: "锁定技，你的♠牌视为♥；游戏开始时，你选择获得其他男性角色的一个含颜色或花色的技能。",
};

export const characterTitle = {
	ylyg_xiaoqiao: "秋水并蒂",
};

export const rank = "bm";

export const rarity = "rare";
