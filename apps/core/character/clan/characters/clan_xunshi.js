import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunshi: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["clanqingjue", "clanxsyingxiang", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀莳（族荀肘）
	clanqingjue: {
		isOnlySuit(card, player) {
			return !player.hasCard(cardx => cardx != card && get.suit(cardx) == get.suit(card), "h");
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		audio: 2,
		trigger: { player: "changeHpAfter" },
		filter(event, player) {
			if (event.changedHp == 0) {
				return false;
			}
			const hs = player.getCards("h");
			return game.getGlobalHistory("changeHp", evt => evt.player == player && evt.changedHp != 0).indexOf(event) == 0 && player.hasDiscardableCards(player, "h", card => !get.info("clanqingjue").isOnlySuit(card, player));
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard(`###${get.translation(event.name)}###弃置手牌中任意张花色数量不为一的牌，并执行等量项`, "h", [1, Infinity], true, "allowChooseAll")
				.set("filterCard", (card, player) => !get.info("clanqingjue").isOnlySuit(card, player))
				.forResult();
			const { cards } = result;
			const resultx =
				cards.length > 1
					? { bool: true, links: ["give", "gain"] }
					: await player
							.chooseButton(
								[
									`清绝：执行${get.cnNumber(Math.min(cards.length, 2))}项`,
									[
										[
											["give", `将${get.translation(cards)}交给其他角色`],
											["gain", `获得未拥有花色的牌各一张（${get.translation(lib.suit.filter(suit => !player.hasCard({ suit: suit }, "h")))}）`],
										],
										"textbutton",
									],
								],
								true
							)
							.set("ai", button => {
								if (button.link == "give") {
									if (game.hasPlayer(target => target != get.player() && get.attitude(get.player(), target) > 0)) {
										return 2;
									}
									return 0.5;
								}
								return 1;
							})
							.forResult();
			const { links } = resultx;
			if (links?.includes("give") && game.hasPlayer(target => target != player) && cards?.someInD("d")) {
				const toGive = cards?.filterInD("d");
				const result = await player
					.chooseTarget(true, lib.filter.notMe)
					.set("createDialog", [`清绝：将这些牌交给一名其他角色`, toGive, [dialog => dialog.buttons.forEach(button => button.style.setProperty("opacity", "1", "important")), "handle"]])
					.set("toGive", toGive)
					.set("ai", target => get.attitude(get.player(), target) * get.value(get.event().toGive, target))
					.forResult();
				const {
					targets: [target],
				} = result;
				player.line(target);
				const next = target.gain(toGive, "gain2");
				next.giver = player;
				await next;
			}
			if (links?.includes("gain")) {
				const hs = player.getCards("h").map(card => get.suit(card));
				const suits = lib.suit.slice().removeArray(hs);
				if (suits?.length) {
					const cards = [];
					for (const suit of suits) {
						const card = get.cardPile2(card => get.suit(card) == suit);
						if (card) {
							cards.push(card);
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				}
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.info("clanqingjue").isOnlySuit(card, player)) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard") {
					if (get.info("clanqingjue").isOnlySuit(card, player)) {
						return false;
					}
				}
			},
		},
		subSkill: {
			mark: {
				//太棒了，是宝宝标记，我们有救了！
				charlotte: true,
				init(player, skill) {
					player.removeGaintag(skill);
					player.addGaintag(
						player.getCards("h", card => get.info("clanqingjue").isOnlySuit(card, player)),
						skill
					);
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: ["loseEnd", "enterGame"],
					global: ["gainEnd", "equipEnd", "addJudgeEnd", "loseAsyncEnd", "addToExpansionEnd", "phaseBefore"],
				},
				silent: true,
				filter(event, player, name) {
					if (event.name == "phase") {
						return game.phaseNumber == 0;
					}
					return name == "enterGame" || event.getg?.(player)?.length || event.getl?.(player)?.hs?.length;
				},
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				},
			},
		},
	},
	clanxsyingxiang: {
		audio: 2,
		trigger: {
			global: ["useCardAfter", "loseAfter", "loseAsyncAfter", "gainAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (event.name === "useCard") {
				return event.player.hasHistory("lose", evt => {
					if ((evt.relatedEvent || evt.getParent()) != event) {
						return false;
					}
					return Object.values(evt.gaintag_map).flat().includes("clanxsyingxiang");
				});
			}
			if (player.hasSkill("clanxsyingxiang_used") || !player.countDiscardableCards(player, "h", card => !get.info("clanqingjue").isOnlySuit(card, player))) {
				return false;
			}
			if (event.name === "lose" && event.getParent().name === "useCard") {
				return false;
			}
			return game.hasPlayer(target => {
				const evt = event.getl?.(target);
				return evt?.hs?.some(card => evt.gaintag_map?.[card.cardid]?.includes("clanxsyingxiang"));
			});
		},
		logTarget(event, player) {
			if (event.name === "useCard") {
				return game
					.filterPlayer(i => {
						if (i === event.player) {
							return true;
						}
						return i.hasCard(card => card.hasGaintag("clanxsyingxiang"), "h");
					})
					.sortBySeat();
			}
			return player;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				await game.asyncDraw([player, ...event.targets].sortBySeat());
				await game.delayx();
			} else {
				const skill = "clanqingjue";
				player.logSkill(skill);
				player.addTempSkill(`${event.name}_used`, "roundStart");
				const next = game.createEvent(skill);
				next.player = player;
				next.setContent(get.info(skill).content);
				await next;
			}
		},
		group: "clanxsyingxiang_mark",
		subSkill: {
			used: {
				charlotte: true,
				init(player, skill) {
					player.addTip(skill, `${get.translation(skill)} 已${get.translation("clanqingjue")}`);
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
			},
			mark: {
				audio: "clanxsyingxiang",
				forced: true,
				trigger: {
					global: ["gainEnd", "loseAsyncEnd"],
				},
				getIndex(event, player) {
					return game
						.filterPlayer(target => {
							if (target == player) {
								return false;
							}
							const gain = event.getg?.(target) ?? [];
							const lose = event.getl?.(player)?.cards2 ?? [];
							return gain.length > 0 && (event.giver === player || lose.some(i => gain.includes(i)));
						})
						.sortBySeat();
				},
				filter(event, player, name, target) {
					return target?.isIn();
				},
				logTarget(event, player, name, target) {
					return target;
				},
				async content(event, trigger, player) {
					const target = event.indexedData;
					const gain = trigger.getg?.(target);
					const lose = trigger.getl?.(player)?.cards2;
					target.addGaintag(
						gain.filter(i => trigger.giver === player || lose.includes(i)),
						"clanxsyingxiang"
					);
				},
			},
		},
	},
	clandaojie: {
		audio: 2,
		audioname: ["clan_xunshu", "clan_xunchen", "clan_xuncai", "clan_xuncan", "clan_xunyou", "clan_xunyu", "clan_xunshuang", "clan_xunshi", "clan_xunguan"],
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return (
				get.type(event.card, null, false) == "trick" &&
				!get.tag(event.card, "damage") &&
				event.cards.filterInD().length > 0 &&
				player
					.getHistory("useCard", evt => {
						return get.type(evt.card, null, false) == "trick" && !get.tag(evt.card, "damage");
					})
					.indexOf(event) == 0
			);
		},
		forced: true,
		clanSkill: true,
		async content(event, trigger, player) {
			const skills = player.getSkills(null, false, false).filter(skill => {
				let info = get.info(skill);
				if (!info || info.charlotte || !get.is.locked(skill) || get.skillInfoTranslation(skill, player).length == 0) {
					return false;
				}
				return true;
			});
			let result;
			if (!skills.length) {
				result = { bool: false };
			} else {
				result = await player
					.chooseButton(["蹈节：失去一个锁定技，或点“取消”失去1点体力", [skills, "skill"]])
					.set("displayIndex", false)
					.set("ai", button => {
						const player = get.player();
						const skills = get.event().listx.slice();
						skills.removeArray(["clanbaichu"]);
						const { link } = button;
						if (!skills.includes(link)) {
							return 0;
						}
						const info = get.info(link);
						if (info?.ai?.neg || info?.ai?.halfneg) {
							return 3;
						}
						if (get.effect(player, { name: "losehp" }, player, player) >= 0 || player.hp > 3 || player.countCards("hs", card => player.canSaveCard(card, player))) {
							return 0;
						}
						if (Math.random() < 0.75 && link == "clandaojie") {
							if (player.hasSkill("clanbaichu")) return 0;
							return 2;
						} else if (get.event().removeSkillCheck) {
							return 100 - get.skillRank(link);
						}
						return 0;
					})
					.set("listx", skills)
					.set("removeSkillCheck", player.hp < 2 && !player.countCards("hs", card => get.tag(card, "save")))
					.forResult();
			}
			if (result?.bool && result?.links?.length) {
				await player.removeSkills(result.links);
			} else {
				await player.loseHp();
			}
			const targets = game.filterPlayer(current => current == player || current.hasClan("颍川荀氏"));
			if (!targets.length || !trigger.cards.someInD()) {
				return;
			}
			result =
				targets.length == 1
					? { bool: true, targets }
					: await player
							.chooseTarget("蹈节：将" + get.translation(trigger.cards.filterInD()) + "交给一名颍川荀氏角色", true, (card, player, target) => {
								return target == player || target.hasClan("颍川荀氏");
							})
							.set("ai", target => get.attitude(get.player(), target))
							.forResult();
			if (result?.bool && result?.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				if (trigger.cards.someInD()) {
					await target.gain(trigger.cards.filterInD(), player, "gain2");
				}
			}
		},
	},
};

export const translate = {
	clandaojie: "蹈节",
	clandaojie_info: "宗族技，锁定技。当你每回合第一次使用非伤害类普通锦囊牌后，你须失去一个锁定技或失去1点体力，令你或一名颍川荀氏角色获得此牌对应的所有实体牌。",
	clan_xunshi: "族荀莳",
	clan_xunshi_prefix: "族",
	clanqingjue: "清绝",
	clanqingjue_info: "锁定技。①你手牌中每个花色仅一张的牌不计入手牌上限。②当你每回合体力值首次变化后，你弃置手牌中任意张花色数量不为一的牌，并执行以下等量项：1.将这些牌交给一名其他角色；2.从牌堆中获得手牌中未拥有花色的牌各一张。",
	clanxsyingxiang: "萦香",
	clanxsyingxiang_info: `锁定技，当其他角色获得你的牌后，将此牌称为“萦香”牌。“萦香”牌被使用后，你和手牌中有“萦香”牌的角色各摸一张牌。若“萦香”牌不因使用而失去，你发动一次${get.poptip("clanqingjue")}（每轮限一次）。`,
	"#clanqingjue1": "节草长于绝涯，唯得清寒而自立。",
	"#clanqingjue2": "芷兰生深林，非以无人而不芳。",
	"#clanxsyingxiang1": "风丝寸缕清柔肠，夜雨把盏，屏后萦香。",
	"#clanxsyingxiang2": "白马簪缨缄数语，明明公议，空留荀香。",
	"#clan_xunshi:die": "空奁满尘埃，闲愁旧恨一番新。",
	"#clandaojie_clan_xunshi1": "不慕荣华，唯守初心之节。",
	"#clandaojie_clan_xunshi2": "寒梅立雪，守此一身清贵。",
};

export const characterTitle = {
	clan_xunshi: "屏后点香谱",
};

export const rank = "b";

export const rarity = "rare";
