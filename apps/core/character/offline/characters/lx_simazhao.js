import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_simazhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["lxqiantun", "lxxiezheng", "lxweisi"],
		dieAudios: ["jsrg_simazhao"],
		names: "司马|昭",
	},
};

export const skill = {
	//司马昭
	lxqiantun: {
		audio: ["jsrgqiantun1.mp3", "jsrgqiantun2.mp3"],
		trigger: { source: "damageSource" },
		forced: true,
		locked: false,
		getIndex: event => event.num,
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => lib.skill.jsrgjuxia.countSkill(current) >= lib.skill.jsrgjuxia.countSkill(player)).sortBySeat();
			const result =
				targets.length > 1
					? await player
							.chooseTarget({
								prompt: `令${get.translation(targets)}中的一名角色摸一张牌并展示所有手牌`,
								filterTarget(card, player, target) {
									return get.event().targets.includes(target);
								},
								ai(target) {
									const player = get.player();
									return get.effect(target, { name: "draw" }, player, player) + get.effect(target, { name: "shunshou" }, player, player) > 0;
								},
								forced: true,
							})
							.set("targets", targets)
							.forResult()
					: { bool: true, targets };
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				await target.draw();
				await target.showCards(target.getCards("h"), `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
				const position = player == target ? "ej" : "hej";
				if (target.hasCards(position)) {
					await player.gainPlayerCard({ target, position, forced: true });
				}
			}
		},
	},
	lxxiezheng: {
		audio: "jsrgxiezheng",
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		filter(event, player) {
			return game.hasPlayer(current => get.info("lxxiezheng").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.getSeatNum() == 1 && target.hasCards("he");
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (target.hasCards("he")) {
				await player.discardPlayerCard({ forced: true, target, position: "he" });
				const card = get.autoViewAs({ name: "juedou", isCard: true }, "unsure");
				if (player.hasUseTarget(card)) {
					const next = player.chooseUseTarget({ card, forced: true });
					player
						.when({ player: "damageEnd" })
						.filter(evt => evt.getParent(3) == next)
						.step(async (event, trigger, player) => {
							const source = trigger.source;
							if (source?.isIn() && source.hasCards("he")) {
								await player.gainPlayerCard({ target: source, forced: true, promisify: "he" });
							}
						});
					await next;
				}
			}
		},
	},
	lxweisi: {
		audio: "jsrgweisi",
		logAudio: () => ["jsrgweisi3.mp3"],
		derivation: "lxzhaoxiong",
		dutySkill: true,
		group: ["lxweisi_achieve", "lxweisi_fail"],
		forced: true,
		locked: false,
		trigger: {
			global: ["roundStart", "loseAsyncEnd"],
			player: "gainEnd",
		},
		getIndex(event, player, name) {
			if (name == "roundStart") {
				return 1;
			}
			const cards = event.getg?.(player);
			if (!cards?.length) {
				return 0;
			}
			return game.countPlayer(current => {
				if (current == player) {
					return false;
				}
				const cardx = event.getl?.(current)?.cards2;
				if (!cardx?.length) {
					return false;
				}
				return cards.containsSome(...cardx);
			});
		},
		jiuxiList: ["gongshi", "fuyue", "zhuhu", "chema", "nabi", "juchang", "yifu", "huben", "lexuan"],
		jiuxiLength(player) {
			return get.info("lxweisi").jiuxiList.filter(skill => player.hasSkill(`lxweisi_${skill}`)).length;
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			const list = get.info(skill).jiuxiList;
			for (const skillx of list) {
				player.removeSkill(`${skill}_${skillx}`);
			}
			player.removeSkill(skill + "_mark");
		},
		filter(event, player) {
			return get.info("lxweisi").jiuxiList.some(skill => !player.hasSkill(`lxweisi_${skill}`));
		},
		async content(event, trigger, player) {
			const skill = get
				.info("lxweisi")
				.jiuxiList.slice()
				.filter(skill => !player.hasSkill(`${event.name}_${skill}`))
				.randomGet();
			player.addSkill(`${event.name}_${skill}`);
			game.log(player, "获得了“九锡”中的", `#g${get.translation(`${event.name}_${skill}`)}`);
			player.markAuto("lxweisi_mark", [`${event.name}_${skill}`]);
			await event.trigger("gainJiuxi");
		},
		subSkill: {
			achieve: {
				audio: "jsrgweisi1.mp3",
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "wood",
				trigger: { player: "gainJiuxi" },
				filter(event, player) {
					return !get.info("lxweisi").jiuxiList.some(skill => !player.hasSkill(`lxweisi_${skill}`));
				},
				async content(event, trigger, player) {
					game.log(player, "成功完成使命");
					player.awakenSkill("lxweisi");
					player.changeSkin({ characterName: "lx_simazhao" }, "lx_simazhao_shadow");
					await player.addSkills("lxzhaoxiong");
				},
			},
			fail: {
				audio: "jsrgweisi2.mp3",
				forced: true,
				locked: false,
				trigger: { player: "dying" },
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					player.awakenSkill("lxweisi");
					await player.recoverTo(1);
					const list = get.info("lxweisi").jiuxiList.filter(skill => !player.hasSkill(`lxweisi_${skill}`));
					if (!list.length) {
						return;
					}
					for (const skillx of list) {
						player.addSkill(`lxweisi_${skillx}`);
						player.markAuto("lxweisi_mark", [`lxweisi_${skillx}`]);
						game.log(player, "获得了“九锡”中的", `#g${get.translation(`lxweisi_${skillx}`)}`);
					}
				},
			},
			mark: {
				charlotte: true,
				onremove: true,
				marktext: "九锡",
				intro: {
					name: "九锡",
					content(storage, player) {
						const jiuxi = player.getStorage("lxweisi_mark");
						if (!jiuxi.length) {
							return "当前没有“九锡”";
						}
						let str = "";
						for (const skill of jiuxi) {
							str += `<li>${get.info(skill).name}：${get.info(skill).info}`;
						}
						return str;
					},
				},
			},
			gongshi: {
				charlotte: true,
				name: "弓矢",
				info: "你的攻击范围+X（X为你获得的“九锡”牌的数量）。",
				mod: {
					attackRange(player, num) {
						return num + get.info("lxweisi").jiuxiLength(player);
					},
				},
			},
			fuyue: {
				charlotte: true,
				name: "斧钺",
				info: "你造成的伤害值+X（X为你获得的“九锡”牌的数量）。",
				forced: true,
				trigger: { source: "damageBegin2" },
				async content(event, trigger, player) {
					trigger.num += get.info("lxweisi").jiuxiLength(player);
				},
			},
			zhuhu: {
				charlotte: true,
				name: "朱户",
				info: "摸牌阶段，你将手牌摸至场上最多。",
				forced: true,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed && !player.isMaxHandcard();
				},
				async content(event, trigger, player) {
					const num = game.filterPlayer(current => current.isMaxHandcard())[0].countCards("h");
					if (player.countCards("h") < num) {
						await player.drawTo(num);
					}
				},
			},
			chema: {
				charlotte: true,
				name: "车马",
				info: "其他角色计算与你的距离+1，你计算与其他角色的距离-1。",
				mod: {
					globalFrom(from, to, distance) {
						return distance - 1;
					},
					globalTo(from, to, distance) {
						return distance + 1;
					},
				},
			},
			nabi: {
				charlotte: true,
				name: "纳陛",
				info: "每轮限一次，一号位的回合结束后，你获得一个额外的回合。",
				round: 1,
				forced: true,
				trigger: { global: "phaseAfter" },
				filter(event) {
					return event.player.getSeatNum() === 1;
				},
				async content(event, trigger, player) {
					player.insertPhase();
				},
			},
			juchang: {
				charlotte: true,
				name: "秬鬯",
				info: "当你的判定牌生效前，你可此打出一张牌代替之。",
				trigger: { player: "judge" },
				filter(event, player) {
					return player.hasCards("hes");
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseCard({
							prompt: get.prompt(event.skill),
							prompt2: `${get.translation(player)}的${trigger.judgestr || ""}判定为${get.translation(player.judging[0])}`,
							position: "hes",
							filterCard(card, player) {
								const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
								if (mod2 != "unchanged") {
									return mod2;
								}
								const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
								if (mod != "unchanged") {
									return mod;
								}
								return true;
							},
							ai(card) {
								const trigger = get.event().getTrigger();
								const { player, judging } = get.event();
								const result = trigger.judge(card) - trigger.judge(judging);
								let val = get.value(card);
								if (get.subtype(card) == "equip2") {
									val /= 2;
								} else {
									val /= 4;
								}
								if (result == 0) {
									return 0;
								}
								return result - val;
							},
						})
						.set("judging", player.judging[0])
						.forResult();
				},
				async content(event, trigger, player) {
					const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
					await next;
					const { cards } = next;
					if (cards?.length) {
						if (player.judging[0].clone) {
							player.judging[0].clone.classList.remove("thrownhighlight");
							game.broadcast(function (card) {
								if (card.clone) {
									card.clone.classList.remove("thrownhighlight");
								}
							}, player.judging[0]);
							game.addVideo("deletenode", player, get.cardsInfo([player.judging[0].clone]));
						}
						await game.cardsDiscard(player.judging[0]);
						player.judging[0] = cards[0];
						trigger.orderingCards.addArray(cards);
						game.log(player, "的判定牌改为", cards);
						await game.delay(2);
					}
				},
			},
			yifu: {
				charlotte: true,
				name: "衣服",
				info: "当你成为【杀】的目标时，你可进行判定，若判定结果与此【杀】花色相同，则你令此【杀】无效。",
				trigger: { target: "useCardToTarget" },
				filter(event, player) {
					return event.card.name == "sha";
				},
				prompt2: "你可进行判定，若判定结果与此【杀】花色相同，则你令此【杀】无效",
				async content(event, trigger, player) {
					const suit = get.suit(trigger.card);
					const result = await player
						.judge(card => {
							const suit = get.event().suit;
							if (get.suit(card) == suit) {
								return 1;
							}
							return 0;
						})
						.set("suit", suit)
						.set("judge2", result => (result.bool == true ? true : false))
						.forResult();
					if (result.bool) {
						trigger.getParent().excluded.add(player);
					}
				},
			},
			huben2: { charlotte: true },
			huben: {
				charlotte: true,
				name: "虎贲",
				info: "出牌阶段限一次，你可将一张牌当做【杀】使用或打出，若此【杀】造成伤害，则此【杀】不计入次数。",
				enable: ["chooseToUse", "chooseToRespond"],
				filter(event, player) {
					if (player.hasSkill("lxweisi_huben2") || !player.isPhaseUsing()) {
						return false;
					}
					return player.hasCards("hes", card => {
						const cardx = get.autoViewAs({ name: "sha" }, [card]);
						return event.filterCard(cardx, player, event);
					});
				},
				filterCard: true,
				position: "hes",
				viewAs: {
					name: "sha",
				},
				async precontent(event, trigger, player) {
					player.addTempSkill("lxweisi_huben2", "phaseAnyAfter");
					player
						.when({ source: "damageSource" })
						.filter(evt => {
							return evt.getParent(3) == event.getParent() && evt.getParent(3).addCount != false;
						})
						.step(async (event, trigger, player) => {
							trigger.getParent(3).addCount = false;
							const stat = player.getStat("card"),
								name = trigger.card.name;
							if (typeof stat[name] == "number" && stat[name] > 0) {
								stat[name]--;
							}
						});
				},
				hiddenCard(player, name) {
					return name == "sha" && !player.hasSkill("lxweisi_huben2") && player.isPhaseUsing() && player.hasCards("hes");
				},
				prompt: "将一张牌当做【杀】使用或打出",
				ai: {
					order(item, player) {
						player ??= get.player();
						return get.order({ name: "sha" }, player) + 0.1;
					},
					result: {
						player: 1,
					},
				},
			},
			lexuan: {
				charlotte: true,
				name: "乐縣",
				info: "当一张多目标牌生效前，你可令此牌对其中任意名目标角色无效。",
				trigger: { global: "useCard" },
				filter(event, player) {
					return get.info("lxweisi").lexuanCard(event.card.name) && event.targets?.length;
				},
				async cost(event, trigger, player) {
					const card = trigger.card,
						targets = trigger.targets;
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: `令任意名${get.translation(card)}对任意名目标角色无效`,
							filterTarget(card, player, target) {
								return get.event().targets.includes(target);
							},
							selectTarget: [1, Infinity],
							ai(target) {
								const { card, player, targetx } = get.event();
								return -get.effect(target, card, targetx, player);
							},
						})
						.set("card", card)
						.set("targets", targets)
						.set("targetx", trigger.player)
						.forResult();
				},
				async content(event, trigger, player) {
					const targets = event.targets;
					trigger.targets.removeArray(targets);
				},
			},
		},
		lexuanCard(name) {
			const info = lib.card[name];
			if (!info || info.notarget) {
				return false;
			}
			if (info.selectTarget != undefined) {
				if (Array.isArray(info.selectTarget)) {
					if (info.selectTarget[0] < 0) {
						return !info.toself;
					}
					return info.selectTarget[0] != 1 || info.selectTarget[1] != 1;
				} else {
					if (info.selectTarget < 0) {
						return !info.toself;
					}
					return info.selectTarget != 1;
				}
			}
			return false;
		},
	},
	lxzhaoxiong: {
		audio: "jsrgzhaoxiong",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		enable: "phaseUse",
		manualConfirm: true,
		filter(event, player) {
			return game.players.length > 1;
		},
		filterTarget: lib.filter.notMe,
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = event.targets.sortBySeat();
			const targetx = [];
			await game.doAsyncInOrder(targets, async target => {
				const cards = target.getCards("h").filter(card => card.name == "sha");
				if (cards.length) {
					await target.showCards(cards);
					targetx.push(target);
				} else {
					await target.damage();
				}
			});
			if (targetx.length) {
				const result = await player
					.chooseTarget({
						prompt: "昭凶：选择一名角色令展示过【杀】的角色对其使用所有【杀】",
						ai(target) {
							return -get.attitude(get.player(), target);
						},
						forced: true,
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					player.popup("给我杀！");
					await game.doAsyncInOrder(targetx, async i => {
						while (true) {
							const cards = i.getCards("h").filter(card => card.name == "sha" && i.canUse(card, target, false, false));
							if (cards.length) {
								await i.useCard({ card: cards[0], targets: [target], addCount: false });
							} else {
								break;
							}
						}
					});
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
						return -1;
					}
					if (player.getEnemies().length > player.getFriends(true).length) {
						return 1;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	lx_simazhao: "PE司马昭",
	lx_simazhao_prefix: "PE",
	lxqiantun: "谦吞",
	lxqiantun_info: "当你造成1点伤害后，你令技能数不小于你的角色摸一张牌并展示所有手牌，然后你获得其区域内的一张牌。",
	lxxiezheng: "挟征",
	lxxiezheng_info: "出牌阶段限一次，你可弃置一号位的一张牌，并视为使用一张【决斗】；若你因此受到伤害，你获得伤害来源的一张牌。",
	lxweisi: "威肆",
	lxweisi_info: `使命技，每轮开始时或当你获得其他角色的牌时，你随机将一张${get.poptip({
		id: "lx_jiuxi",
		name: "“九锡”",
		info: "<br>弓矢：你的攻击范围+X（X为你获得的“九锡”牌的数量）。<br>斧钺：你造成的伤害值+X（X为你获得的“九锡”牌的数量）。<br>朱户：摸牌阶段，你将手牌摸至场上最多。<br>车马：其他角色计算与你的距离+1，你计算与其他角色的距离-1。<br>纳陛：每轮限一次，①号位的回合结束后，你获得一个额外的回合。<br>秬鬯：当你的判定牌生效前，你可此打出一张牌代替之。<br>衣服：当你成为【杀】的目标时，你可进行判定，若判定结果与此【杀】花色相同，则你令此【杀】无效。<br>虎贲：出牌阶段限一次，你可将一张牌当做【杀】使用或打出，若此【杀】造成伤害，则此【杀】不计入次数。<br>乐縣：当一张多目标牌生效前，你可令此牌对其中任意名目标角色无效。",
		type: "character",
	})}置于你的武将牌上并拥有对应效果。成功：你获得所有${get.poptip("lx_jiuxi")}后，你获得技能${get.poptip("lxzhaoxiong")}。失败：你进入濒死状态时，你将体力回复至1点并获得其余${get.poptip("lx_jiuxi")}。`,
	lxzhaoxiong: "昭凶",
	lxzhaoxiong_info: "限定技，出牌阶段，你可令所有其他角色展示手牌中的所有【杀】，未展示的角色受到你造成的1点伤害；展示【杀】的角色依次对你选择的目标角色使用其所有【杀】。",
};

export const characterTitle = {
	lx_simazhao: "独袄吞天",
};

export const rank = "bp";

export const rarity = "rare";
