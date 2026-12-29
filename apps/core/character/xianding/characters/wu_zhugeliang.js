import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wu_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 7,
		skills: ["dcjincui", "dcqingshi", "dczhizhe"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//武诸葛
	dcjincui: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return true;
		},
		forced: true,
		group: "dcjincui_advent",
		async content(event, trigger, player) {
			let num = 0;
			for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
				const card = ui.cardPile.childNodes[i];
				if (get.number(card) === 7) {
					num++;
					if (num >= player.maxHp) {
						break;
					}
				}
			}
			if (num < 1) {
				num = 1;
			}
			if (num > player.hp) {
				await player.recover(num - player.hp);
			} else if (num < player.hp) {
				await player.loseHp(player.hp - num);
			}
			const result = await player
				.chooseToGuanxing(player.hp)
				.set("prompt", "尽瘁：点击或拖动将牌移动到牌堆顶或牌堆底")
				.set("processAI", list => {
					const cards = list[0][1];
					const player = _status.event.player;
					let target = _status.currentPhase || player;
					const name = _status.event.getTrigger().name;
					const countWuxie = current => {
						let num = current.getKnownCards(player, card => {
							return get.name(card, current) === "wuxie";
						});
						if (num && current !== player) {
							return num;
						}
						const skills = current.getSkills("invisible").concat(lib.skill.global);
						game.expandSkills(skills);
						for (let i = 0; i < skills.length; i++) {
							const ifo = get.info(skills[i]);
							if (!ifo) {
								continue;
							}
							if (ifo.viewAs && typeof ifo.viewAs !== "function" && ifo.viewAs.name === "wuxie") {
								if (!ifo.viewAsFilter || ifo.viewAsFilter(current)) {
									num++;
									break;
								}
							} else {
								const hiddenCard = ifo.hiddenCard;
								if (typeof hiddenCard === "function" && hiddenCard(current, "wuxie")) {
									num++;
									break;
								}
							}
						}
						return num;
					};
					const top = [];
					const bottom = [];
					for (let i = 0; i < cards.length; i++) {
						if (get.number(cards[i]) === 7) {
							bottom.addArray(cards.splice(i--, 1));
						}
					}
					switch (name) {
						case "phaseJieshu":
							target = target.next;
						// [falls through]
						case "phaseZhunbei": {
							const att = get.sgn(get.attitude(player, target));
							const judges = target.getCards("j");
							let needs = 0;
							let wuxie = countWuxie(target);
							for (let i = Math.min(cards.length, judges.length) - 1; i >= 0; i--) {
								const j = judges[i];
								if (wuxie > 0 && get.effect(target, j, target, target) < 0) {
									wuxie--;
									continue;
								}
								const judge = get.judge(j);
								cards.sort((a, b) => {
									return (judge(b) - judge(a)) * att;
								});
								if (judge(cards[0]) * att < 0) {
									needs++;
									continue;
								} else {
									top.unshift(cards.shift());
								}
							}
							if (needs > 0 && needs >= judges.length) {
								bottom.addArray(cards);
								return [top, bottom];
							}
							cards.sort((a, b) => {
								return (get.value(b, target) - get.value(a, target)) * att;
							});
							while (needs--) {
								top.unshift(cards.shift());
							}
							while (cards.length) {
								if (get.value(cards[0], target) > 6 === att > 0) {
									top.unshift(cards.shift());
								} else {
									break;
								}
							}
							bottom.addArray(cards);
							return [top, bottom];
						}
						default:
							cards.sort((a, b) => {
								return get.value(b, target) - get.value(a, target);
							});
							while (cards.length) {
								if (get.value(cards[0], target) > 6) {
									top.unshift(cards.shift());
								} else {
									break;
								}
							}
							bottom.addArray(cards);
							return [top, bottom];
					}
				})
				.forResult();
			if (!result.bool || !result.moved[0].length) {
				player.addTempSkill("guanxing_fail");
			}
		},
		ai: {
			guanxing: true,
			effect: {
				target(card, player, target) {
					if (!get.tag(card, "damage")) {
						return;
					}
					let num = 0;
					let bool = false;
					for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
						const card = ui.cardPile.childNodes[i];
						if (get.number(card) === 7) {
							num++;
							if (num >= target.hp) {
								bool = true;
								break;
							}
						}
					}
					if (bool) {
						return 0.2;
					}
				},
			},
			threaten: 0.6,
		},
		subSkill: {
			advent: {
				audio: "dcjincui",
				trigger: { global: "phaseBefore", player: "enterGame" },
				forced: true,
				filter(event, player) {
					return (event.name !== "phase" || game.phaseNumber === 0) && player.countCards("h") < 7;
				},
				async content(event, trigger, player) {
					player.drawTo(7);
				},
			},
		},
	},
	dcqingshi: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (player.getStorage("dcqingshi_clear").includes(event.card.name)) {
				return false;
			}
			return player.hasCard(card => get.name(card) === event.card.name);
		},
		async cost(event, trigger, player) {
			const choices = [];
			const choiceList = [`令${get.translation(trigger.card)}对其中一个目标角色造成的伤害+1`, "令任意名其他角色各摸一张牌", "摸三张牌，然后〖情势〗于本回合失效"];
			if (trigger.targets && trigger.targets.length) {
				choices.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}(无目标角色)</span>`;
			}
			if (game.hasPlayer(current => current !== player)) {
				choices.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			choices.push("选项三");
			const choicesx = choices.slice();
			const cards = player.getCards("hs");
			const bool1 = get.tag(trigger.card, "damage") && choicesx.includes("选项一") && trigger.targets.some(current => get.attitude(player, current) < 0);
			let bool2 = choicesx.includes("选项二");
			if (bool2) {
				bool2 = game.countPlayer(current => player !== current && get.attitude(player, current) > 0);
			} else {
				bool2 = 0;
			}
			if (bool1 || bool2) {
				for (const [index, firstCard] of cards.entries()) {
					const name = get.name(firstCard);
					if (player.getStorage("dcqingshi_clear").includes(name)) {
						continue;
					}
					for (const secondCard of cards.slice(index + 1)) {
						if (name === get.name(secondCard) && get.position(firstCard) + get.position(secondCard) !== "ss" && player.hasValueTarget(firstCard)) {
							choicesx.remove("选项三");
							break;
						}
					}
				}
			}
			let choice = "cancel2";
			if (bool2 > 2) {
				choice = "选项二";
			} else if (choicesx.includes("选项三")) {
				choice = "选项三";
			} else if (bool2 === 2) {
				choice = "选项二";
			} else if (bool1) {
				choice = "选项一";
			} else if (bool2) {
				choice = "选项二";
			}
			const result = await player
				.chooseControl({
					controls: [...choices, "cancel2"],
					choiceList,
					prompt: get.prompt(event.skill),
					ai: () => choice,
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const choice = event.cost_data;
			game.log(player, "选择了", `#y${choice}`);
			const index = ["选项一", "选项二", "选项三"].indexOf(choice) + 1;
			player.addTempSkill("dcqingshi_clear");
			player.markAuto("dcqingshi_clear", [trigger.card.name]);
			await lib.skill.dcqingshi[`content${index}`](event, trigger, player);
		},
		async content1(event, trigger, player) {
			const { card } = trigger;
			const next = player.chooseTarget({
				prompt: `令${get.translation(card)}对其中一个目标造成的伤害+1`,
				forced: true,
				filterTarget: (card, player, target) => _status.event.targets.includes(target),
				ai: target => 2 - get.attitude(_status.event.player, target),
			});
			next.set("targets", trigger.targets);
			const result = await next.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target);
			player.addTempSkill("dcqingshi_ex");
			if (!player.storage.dcqingshi_ex) {
				player.storage.dcqingshi_ex = [];
			}
			player.storage.dcqingshi_ex.push([target, card]);
		},
		async content2(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "令任意名其他角色各摸一张牌",
					selectTarget: [1, Infinity],
					forced: true,
					filterTarget: lib.filter.notMe,
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const targets = result.targets;
			targets.sortBySeat();
			player.line(targets);
			await game.asyncDraw(targets);
			await game.delayex();
		},
		async content3(event, trigger, player) {
			await player.draw(3);
			player.tempBanSkill("dcqingshi");
		},
		subSkill: {
			ex: {
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return player.storage.dcqingshi_ex && player.storage.dcqingshi_ex.some(info => info[0] === event.player && info[1] === event.card);
				},
				forced: true,
				charlotte: true,
				popup: false,
				onremove: true,
				async content(event, trigger, player) {
					trigger.num++;
					for (const info of [...player.storage.dcqingshi_ex]) {
						if (info[1] === trigger.card) {
							player.storage.dcqingshi_ex.remove(info);
						}
					}
				},
			},
			clear: {
				onremove: true,
				charlotte: true,
			},
		},
		ai: {
			threaten: 6,
		},
	},
	dczhizhe: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		filterCard: true,
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		skillAnimation: true,
		animationColor: "metal",
		check(card) {
			if (get.type(card) !== "basic" && get.type(card) !== "trick") {
				return 0;
			}
			return get.value(card) - 7.5;
		},
		async content(event, trigger, player) {
			const card = event.cards[0];
			player.awakenSkill(event.name);
			const cardx = game.createCard2(card.name, card.suit, card.number, card.nature);
			await player.gain({
				cards: [cardx],
				gaintag: ["dczhizhe"],
			});
			player.addSkill("dczhizhe_effect");
		},
		ai: {
			order: 15,
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect: {
				mod: {
					aiOrder(player, card, num) {
						if (num > 0 && get.itemtype(card) === "card" && card.hasGaintag("dczhizhe")) {
							return num + 0.16;
						}
					},
					aiValue(player, card, num) {
						if (num > 0 && get.itemtype(card) === "card" && card.hasGaintag("dczhizhe")) {
							return 2 * num;
						}
					},
					aiUseful(player, card, num) {
						if (num > 0 && !player._dczhizhe_mod && get.itemtype(card) === "card" && card.hasGaintag("dczhizhe")) {
							if (player.canIgnoreHandcard(card)) {
								return Infinity;
							}
							player._dczhizhe_mod = true;
							if (player.hp < 3 && player.needsToDiscard(0, (i, player) => !player.canIgnoreHandcard(i) && get.useful(i) > 6)) {
								return num * 1.5;
							}
							return num * 10;
						}
					},
				},
				audio: "dczhizhe",
				trigger: { player: ["useCardAfter", "respondAfter"] },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return player.hasHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== event) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (!evt.gaintag_map[i].includes("dczhizhe")) {
								continue;
							}
							if (event.cards.some(card => get.position(card, true) === "o" && card.cardid === i)) {
								return true;
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					const cards = [];
					player.getHistory("lose", evt => {
						if ((evt.relatedEvent || evt.getParent()) !== trigger) {
							return false;
						}
						for (const i in evt.gaintag_map) {
							if (!evt.gaintag_map[i].includes("dczhizhe")) {
								continue;
							}
							const cardsx = trigger.cards.filter(card => get.position(card, true) === "o" && card.cardid === i);
							if (cardsx.length) {
								cards.addArray(cardsx);
							}
						}
					});
					if (cards.length) {
						await player.gain({
							cards,
							animate: "gain2",
							gaintag: ["dczhizhe", "dczhizhe_clear"],
						});
						player.addTempSkill("dczhizhe_clear");
					}
				},
			},
			clear: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("dczhizhe_clear");
				},
				mod: {
					cardEnabled2(card, player) {
						const cards = [];
						if (card.cards) {
							cards.addArray(cards);
						}
						if (get.itemtype(card) === "card") {
							cards.push(card);
						}
						for (const cardx of cards) {
							if (cardx.hasGaintag("dczhizhe_clear")) {
								return false;
							}
						}
					},
					cardRespondable(card, player) {
						const cards = [];
						if (card.cards) {
							cards.addArray(cards);
						}
						if (get.itemtype(card) === "card") {
							cards.push(card);
						}
						for (const cardx of cards) {
							if (cardx.hasGaintag("dczhizhe_clear")) {
								return false;
							}
						}
					},
					cardSavable(card, player) {
						const cards = [];
						if (card.cards) {
							cards.addArray(cards);
						}
						if (get.itemtype(card) === "card") {
							cards.push(card);
						}
						for (const cardx of cards) {
							if (cardx.hasGaintag("dczhizhe_clear")) {
								return false;
							}
						}
					},
				},
			},
		},
	},
};

export const translate = {
	wu_zhugeliang: "武诸葛亮",
	wu_zhugeliang_prefix: "武",
	dcjincui: "尽瘁",
	dcjincui_info: "锁定技。①游戏开始时，你将手牌摸至七张。②准备阶段，你将体力值回复或失去至等同于牌堆中点数为7的牌数（你的体力值最低因此调整至1）。然后你观看牌堆顶X张牌，将这些牌以任意顺序置于牌堆顶或牌堆底（X为你的体力值）。",
	dcqingshi: "情势",
	dcqingshi_info: `当你于出牌阶段使用牌时，若你手牌中有同名牌且你本回合未因此牌名的牌发动过该技能，你可以选择一项：1.令此牌对其中一个目标角色造成的伤害+1；2.令任意名其他角色各摸一张牌；3.摸三张牌，然后此技能于本回合无效。`,
	dczhizhe: "智哲",
	dczhizhe_clear: "invisible",
	dczhizhe_info: "限定技，出牌阶段，你可以选择一张手牌并复制之。当你使用或打出此复制牌结算结束后，你获得之，然后你本回合不能再使用或打出此牌。",
	"#dcjincui1": "情记三顾之恩，亮必继之以死。",
	"#dcjincui2": "身负六尺之孤，臣当鞠躬尽瘁。",
	"#dcqingshi1": "兵者，行霸道之势，彰王道之实。",
	"#dcqingshi2": "将为军魂，可因势而袭，其有战无类。",
	"#dczhizhe1": "轻舟载浊酒，此去，我欲借箭十万。",
	"#dczhizhe2": "主公有多大胆略，亮便有多少谋略。",
	"#wu_zhugeliang:die": "天下事，了犹未了，终以不了了之……",
};

export const characterTitle = {
	//暂无称号，本称号取自DIY武将制图作品
	wu_zhugeliang: "忠武良弼",
};

export const rank = "am";

export const rarity = "epic";
