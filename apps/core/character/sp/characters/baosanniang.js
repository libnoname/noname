import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	baosanniang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["newwuniang", "newzhennan", "newxushen"],
	},
};

export const skill = {
	//OL三娘
	//苦命打工人~强烈谴责会长牢萌！！！
	newwuniang: {
		audio: "xinfu_wuniang",
		enable: "chooseToUse",
		filter(event, player) {
			return player.hasCard(card => (get.position(card) === "h" && _status.connectMode) || get.type2(card) !== "basic", "hes");
		},
		filterCard(card) {
			return get.type2(card) !== "basic";
		},
		position: "hes",
		viewAs: {
			name: "sha",
			storage: { newwuniang: true },
		},
		check(card) {
			return 7 - get.value(card);
		},
		async precontent(event, trigger, player) {
			event.result._apply_args = {
				directHit: game.players,
			};
			player.addTempSkill("newwuniang_mxzxz");
		},
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond" || !get.info("newwuniang").filter(null, player)) {
					return false;
				}
			},
			result: {
				player: 1,
			},
		},
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.newwuniang) {
					return true;
				}
			},
		},
		subSkill: {
			mxzxz: {
				charlotte: true,
				audio: "xinfu_wuniang",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill === "newwuniang" && event.targets?.some(i => i.isIn() && i.countCards("he"));
				},
				async cost(event, trigger, player) {
					const targets = trigger.targets;
					event.result = await player
						.chooseTarget(
							get.prompt(event.skill),
							(card, player, target) => {
								return get.event().targets.includes(target) && target.countCards("he");
							},
							"获得一名目标角色的一张牌"
						)
						.set("targets", targets)
						.set("ai", target => {
							const player = get.player();
							return (
								get.effect(target, { name: "shunshou_copy2" }, player, player) *
								(() => {
									if (target.hasCard(card => get.type2(card) === "basic", "he")) {
										return 3;
									}
									if (player.getHp() > 3 || (player.getHp() > 2 && player.hasSkill("newzhennan", null, null, false) && player.awakenedSkills.includes("newzhennan"))) {
										return 1;
									}
									return 0;
								})()
							);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const result = await player
						.gainPlayerCard(target, "he", true)
						.set("ai", button => {
							const { player, target } = get.event();
							const card = button.link;
							return get.value(card) * (get.type2(card) === "basic" ? 3 : 1);
						})
						.forResult();
					if (result?.bool && result.cards?.some(i => get.type2(i, target) !== "basic")) {
						const resultx = await player
							.chooseBool(`武娘：失去1点体力，重置所有角色的〖镇南〗`)
							.set("choice", player.hp > 1 && game.hasPlayer(target => get.attitude(player, target) && target.awakenedSkills.includes("newzhennan")))
							.forResult();
						if (resultx?.bool) {
							await player.loseHp();
							game.filterPlayer().forEach(target => {
								if (target.awakenedSkills.includes("newzhennan")) {
									target.restoreSkill("newzhennan");
									target.popup("newzhennan");
									game.log(target, "重置了技能", "#g【" + get.translation("newzhennan") + "】");
								}
							});
						}
					}
				},
			},
		},
	},
	newzhennan: {
		audio: "xinfu_zhennan",
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countDiscardableCards(player, "he") > 1;
		},
		skillAnimation: true,
		animationColor: "orange",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), "he", 2)
				.set("ai", card => {
					const player = get.player(),
						nanman = new lib.element.VCard({ name: "nanman", isCard: true });
					const targets = game.filterPlayer(target => player.canUse(nanman, target) && get.effect(target, nanman, player, player) > 0).sort((a, b) => get.effect(b, nanman, player, player) - get.effect(a, nanman, player, player));
					if (!targets.length) {
						return 0;
					}
					return 7 - get.value(card);
					/*
					targets.reduce((sum, target) => {
						return sum + get.effect(target, nanman, player, player);
					}, 0)*/
				})
				.set("logSkill", event.skill)
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill("newzhennan_dist");
			const nanman = new lib.element.VCard({ name: "nanman", storage: { newzhennan: true }, isCard: true });
			if (player.hasUseTarget(nanman, true, false)) {
				const result = await player.chooseUseTarget(nanman, true, false, [1, Infinity]).forResult();
				if (result?.bool && result.targets?.length) {
					const targets = result.targets.filter(target => !target.hasHistory("damage", evt => evt.getParent(4) === event)).sortBySeat();
					if (targets.length > 0) {
						player.line(targets);
						player.markAuto("newzhennan_dist", targets);
					}
				}
			}
		},
		subSkill: {
			dist: {
				charlotte: true,
				onremove: true,
				intro: { content: "players" },
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("newzhennan_dist").includes(target)) {
							return true;
						}
					},
				},
				trigger: { source: "damageSource" },
				filter(event, player) {
					const target = event.player;
					if (!event.card?.storage?.newzhennan || event.getParent().type !== "card") {
						return false;
					}
					return target.isIn() && event.getParent(2).targets?.includes(target) && target.countCards("he") > 0;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = target.getDiscardableCards(target, "he");
					if (cards.length) {
						player.line(target);
						await target.discard(cards.randomGet());
					}
				},
			},
		},
	},
	newxushen: {
		audio: "xinfu_xushen",
		limited: true,
		trigger: { player: "dying" },
		filter(event, player) {
			return game.hasPlayer(target => target !== player);
		},
		skillAnimation: true,
		animationColor: "fire",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player(),
						att = get.attitude(player, target);
					if (att <= 0) {
						return 0;
					}
					const ranks = target.getSkills(null, false, false).reduce((sum, name) => {
						_status.event.skillRankPlayer = target;
						sum += get.skillRank(name);
						delete _status.event.skillRankPlayer;
						return sum;
					}, 1);
					return att / ranks;
				})
				.set("logSkill", event.skill)
				.forResult();
		},
		derivation: ["zhengnan", "newzhennan"],
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.targets[0];
			let result;
			if (target.hasSkill("newzhennan", null, false, false)) {
				result = { index: 0 };
			} else {
				result = await target
					.chooseControl()
					.set("prompt", get.translation(event.name) + "：请选择一项")
					.set("choiceList", ["失去所有技能，然后获得技能【征南】", "获得技能【镇南】"])
					.set("ai", () => {
						const player = get.player();
						const ranks = player.getSkills(null, false, false).reduce((sum, name) => {
							return sum + get.skillRank(name, "inout");
						}, 1);
						return ranks > get.skillRank("zhengnan") ? 1 : 0;
					})
					.forResult();
			}
			if (result.index === 0) {
				await target.changeSkills(["zhengnan"], target.getSkills(null, false, false));
			} else {
				await target.addSkills("newzhennan");
			}
			//await player.recoverTo(2);
		},
	},
	xinfu_wuniang: {
		trigger: {
			player: ["useCard", "respond"],
		},
		audio: 2,
		direct: true,
		filter(event, player) {
			return event.card.name == "sha";
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("xinfu_wuniang"), "获得一名其他角色的一张牌，然后其和场上所有的“关索”摸一张牌。", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return target.countGainableCards(player, "he") > 0;
				})
				.set("ai", function (target) {
					return 10 - get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("xinfu_wuniang", target);
				player.line(target, "fire");
				event.draws = game.filterPlayer(function (current) {
					if (current == target) {
						return true;
					}
					return current.name == "guansuo" || current.name2 == "guansuo";
				});
				await player.gainPlayerCard(target, "he", true);
				await game.asyncDraw(event.draws, 1);
				await game.delay();
			} else {
				event.finish();
			}
		},
	},
	xinfu_xushen: {
		derivation: ["xinfu_zhennan"],
		audio: 2,
		subSkill: {
			count: {
				trigger: {
					player: "recoverBegin",
				},
				forced: true,
				silent: true,
				popup: false,
				filter(event, player) {
					if (!event.card || event.card.name != "tao") {
						return false;
					}
					if (!event.source || !event.source.hasSex("male")) {
						return false;
					}
					if (!player.isDying()) {
						return false;
					}
					if (
						game.hasPlayer(function (current) {
							return current.name == "guansuo" || current.name2 == "guansuo";
						})
					) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					trigger.xinfu_xushen = true;
				},
				sub: true,
			},
		},
		group: ["xinfu_xushen_count"],
		trigger: {
			player: "recoverAfter",
		},
		limited: true,
		init(player) {
			player.storage.xinfu_xushen = false;
		},
		filter(event, player) {
			if (player.storage.xinfu_xushen) {
				return false;
			}
			if (player.isDying()) {
				return false;
			}
			return event.xinfu_xushen == true;
		},
		direct: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			const result = await trigger.source
				.chooseBool("【许身】：是否将自己的一张武将牌替换为“关索”？")
				.set("ai", function () {
					return false;
				})
				.forResult();
			if (result.bool) {
				player.awakenSkill(event.name);
				player.logSkill("xinfu_xushen", trigger.source);
				let controlResult;
				if (trigger.source.name2 != undefined) {
					controlResult = await trigger.source.chooseControl(trigger.source.name1, trigger.source.name2).set("prompt", "请选择要更换的武将牌").forResult();
				} else {
					event._result = { control: trigger.source.name1 };
					controlResult = event._result;
				}
				trigger.source.reinitCharacter(controlResult.control, "guansuo");
				await player.recover();
				player.addSkills("xinfu_zhennan");
			} else {
				event.finish();
			}
		},
		mark: true,
		intro: {
			content: "limited",
		},
	},
	xinfu_zhennan: {
		audio: 2,
		trigger: {
			target: "useCardToTargeted",
		},
		filter(event, player) {
			return event.card.name == "nanman";
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("xinfu_zhennan"), "对一名其他角色造成1-3点随机伤害", function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
			if (result.bool && result.targets && result.targets.length) {
				await game.delay();
				player.logSkill("xinfu_zhennan", result.targets);
				let num = [1, 2, 3, 1, 1, 2].randomGet();
				if (get.isLuckyStar(player)) {
					num = 3;
				}
				//player.line(result.targets[0],'fire');
				await result.targets[0].damage(num);
			}
		},
		ai: {
			expose: 0.25,
		},
	},
	xinyingshi: {
		audio: "xinfu_yingshi",
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return (
				player.countCards("he") > 0 &&
				!game.hasPlayer(function (current) {
					return current.getExpansions("xinyingshi_cards").length > 0;
				})
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					filterCard: true,
					filterTarget: lib.filter.notMe,
					selectCard: [1, player.countCards("he")],
					position: "he",
					prompt: get.prompt("xinyingshi"),
					prompt2: "将任意张牌置于一名其他角色的武将牌上作为“酬”",
					ai1(card) {
						return 1 - player.getUseValue(card);
					},
					ai2(target) {
						var player = _status.event.player;
						return (
							(1 +
								game.countPlayer(function (current) {
									return get.attitude(player, current) > 0 && current.inRange(target) && get.damageEffect(target, current, player) > 0;
								})) *
							-get.attitude(player, target)
						);
					},
					allowChooseAll: true,
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0],
					cards = result.cards;
				player.logSkill("xinyingshi", target);
				target.addSkill("xinyingshi_cards");
				const expandNext = target.addToExpansion(player, "give", cards);
				expandNext.gaintag.add("xinyingshi_cards");
				target.storage.xinyingshi_source = player;
				await expandNext;
			}
		},
		subSkill: {
			cards: {
				trigger: { player: "damageSource" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return event.source && event.source.isIn() && event.card && event.getParent().type == "card" && player.getExpansions("xinyingshi_cards").length;
				},
				logTarget: "source",
				async content(event, trigger, player) {
					event.target = trigger.source;
					const result = await event.target.chooseButton(["应势：请选择你的赏金", player.getExpansions("xinyingshi_cards")]).forResult();
					if (result.bool) {
						const cards = [result.links[0]];
						for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
							const card = ui.cardPile.childNodes[i];
							if (card.number == cards[0].number && card.suit == cards[0].suit) {
								cards.push(card);
							}
						}
						player.$give(cards[0], event.target);
						if (cards.length > 1) {
							setTimeout(
								function () {
									event.target.$gain2(cards.slice(1));
								},
								get.delayx(200, 200)
							);
							game.log(event.target, "从牌堆获得了", cards.slice(1));
						}
						const delayNext = game.delay(0, get.delayx(500, 500));
						const gainNext = event.target.gain(cards);
						await delayNext;
						await gainNext;
					}
					if (!player.getExpansions("xinyingshi_cards").length) {
						player.removeSkill("xinyingshi_cards");
					}
				},
				marktext: "酬",
				intro: {
					content: "expansion",
					markcount: "expansion",
				},
				ai: { threaten: 3 },
				group: "xinyingshi_regain",
				onremove(player, skill) {
					var cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
					delete player.storage.xinyingshi_source;
				},
			},
			regain: {
				trigger: { player: "die" },
				forced: true,
				charlotte: true,
				forceDie: true,
				filter(event, player) {
					return player.storage.xinyingshi_source && player.storage.xinyingshi_source.isIn() && player.getExpansions("xinyingshi_cards").length > 0;
				},
				async content(event, trigger, player) {
					player.storage.xinyingshi_source.gain({ cards: player.getExpansions("xinyingshi_cards"), source: player, animate: "give", bySelf: true });
				},
			},
		},
	},
};

export const translate = {
	xinfu_wuniang: "武娘",
	xinfu_wuniang_info: "当你使用或打出【杀】时，你可以获得一名其他角色的一张牌。若如此做，该角色和场上所有的“关索”各摸一张牌。",
	xinfu_xushen: "许身",
	xinfu_xushen_info: `限定技，当一名男性角色使用【桃】令你脱离濒死状态时，若场上没有“关索”，则其可以将自己的一张武将牌变更为“关索”。然后你回复1点体力，并获得技能${get.poptip("xinfu_zhennan")}。`,
	xinfu_zhennan: "镇南",
	xinfu_zhennan_info: "当你成为【南蛮入侵】的目标时，你可以对一名其他角色造成1-3点随机伤害。",
	baosanniang: "鲍三娘",
	xinyingshi: "应势",
	xinyingshi_info: "出牌阶段开始时，若场上所有角色的武将牌上均没有“酬”，则你可以将任意张牌置于一名角色的武将牌上，称为“酬”。若如此做：当有角色使用牌对有“酬”的角色造成伤害后，其可以获得一张“酬”，并获得牌堆中所有与“酬”花色点数均相同的牌；有“酬”的角色死亡时，你获得其所有“酬”。",
	newwuniang: "武娘",
	newwuniang_info: `你可以将一张非基本牌当作无距离限制且不可响应的【杀】使用，然后你可以获得其中一名目标角色的一张牌。若此牌不为基本牌，你可失去1点体力，重置所有角色的${get.poptip("newzhennan")}。`,
	newzhennan: "镇南",
	newzhennan_info: "限定技，准备阶段，你可以弃置两张牌，视为使用一张指定任意名目标的【南蛮入侵】。然后若你对指定目标：造成了伤害，其随机弃置一张牌，未造成伤害，你本回合对其使用牌无次数限制。",
	newxushen: "许身",
	newxushen_info: `限定技，当你进入濒死状态时，你可以令一名其他角色选择一项：①失去所有技能，获得${get.poptip("zhengnan")}；②获得${get.poptip("newzhennan")}。`,
	"#xinfu_wuniang1": "虽为女子身，不输男儿郎。",
	"#xinfu_wuniang2": "剑舞轻盈，沙场克敌。",
	"#xinfu_xushen1": "救命之恩，涌泉相报。",
	"#xinfu_xushen2": "解我危难，报君华彩。",
	"#baosanniang:die": "我还想与你，共骑这雪花驹……",
};

export const characterTitle = {
	baosanniang: "南中武娘",
};

export const characterIntro = {
	baosanniang: "鲍三娘是中国民间传说中的人物，事迹多见于《花关索传》。相传她是鲍家庄鲍员外的小女儿。后来与关索成亲，关羽自传授其武艺，因此也造就了鲍三娘的文武双全。荆州失守之后鲍三娘就跟随关索一同投奔蜀汉，并随诸葛亮征讨南蛮。平定了南蛮之后，夫妻二人就此一直替诸葛亮镇守着南中，他们也的确留下了许多脍炙人口的行侠仗义故事，在民间广为流传。",
};

export const rank = "bm";

export const rarity = "legend";
