import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangmancheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twfengji", "twyiju", "twbudao"],
	},
};

export const skill = {
	//张曼成
	twfengji: {
		audio: 2,
		mahouSkill: true,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return !player.getExpansions("twfengji").length && !player.hasSkill("twfengji_mahou") && player.countCards("he");
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseCard({
					position: "he",
					prompt: get.prompt2("twfengji"),
					ai: card => {
						const name = card.name;
						let num = 0;
						for (const node of ui.cardPile.childNodes) {
							if (node.name === name) {
								num++;
							}
						}
						if (num < 2) {
							return false;
						}
						return 8 - get.value(card);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const controlResult = await player
				.chooseControl("1回合", "2回合", "3回合")
				.set("prompt", "请选择施法时长")
				.set("ai", () => {
					const player = _status.event.player;
					let safe = Math.min(player.getHandcardLimit(), player.countCards("h", "shan"));
					if (safe < Math.min(3, game.countPlayer())) {
						let next = player.next;
						while (next !== player && get.attitude(next, player) > 0) {
							safe++;
							next = next.next;
						}
					}
					return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
				})
				.forResult();
			event.result = {
				bool: true,
				cards: result.cards,
				cost_data: controlResult.index,
			};
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "giveAuto",
				gaintag: ["twfengji"],
			});
			player.storage.twfengji_mahou = [index + 1, index + 1];
			player.addTempSkill("twfengji_mahou", { player: "die" });
		},
		marktext: "示",
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twfengji_mahou;
					list[1]--;
					if (list[1] === 0) {
						game.log(player, "的“蜂集”魔法生效");
						player.logSkill("twfengji");
						const cards = player.getExpansions("twfengji");
						if (cards.length) {
							let cards2 = [];
							const num = list[0];
							for (const card of cards) {
								for (let i = 0; i < num; i++) {
									const card2 = get.cardPile2(cardx => cardx.name === card.name && !cards2.includes(cardx));
									if (card2) {
										cards2.push(card2);
									} else {
										break;
									}
								}
							}
							game.delayx();
							if (cards2.length) {
								await player.gain(cards2, "gain2");
							}
							await player.loseToDiscardpile(cards);
						}
						player.removeSkill("twfengji_mahou");
					} else {
						game.log(player, `的“蜂集”魔法剩余`, `#g${list[1]}回合`);
						player.markSkill("twfengji_mahou");
					}
				},
				ai: { threaten: 2.5 },
				mark: true,
				onremove: true,
				//该图标为灵魂宝石
				marktext: "♗",
				intro: {
					name: "施法：蜂集",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (storage) {
							return "经过" + storage[1] + "个“回合结束时”后，若有“示”，则从牌堆中获得" + storage[0] + "张和“示”名称相同的牌";
						}
						return "未指定施法效果";
					},
				},
			},
		},
	},
	twyiju: {
		audio: 2,
		locked: false,
		mod: {
			attackRangeBase(player, num) {
				if (player.getExpansions("twfengji").length) {
					return player.hp;
				}
			},
			cardUsable(card, player, num) {
				if (card.name == "sha" && player.getExpansions("twfengji").length) {
					return num - 1 + player.hp;
				}
			},
		},
		trigger: { player: "damageBegin3" },
		filter(event, player) {
			return player.getExpansions("twfengji").length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
			const cards = player.getExpansions("twfengji");
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		ai: {
			halfneg: true,
			combo: "twfengji",
		},
	},
	twbudao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		derivation: ["twzhouhu", "twharvestinori", "twzuhuo", "twzhouzu", "twhuangjin", "twguimen", "twdidao"],
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		check(event, player) {
			return !player.hasUnknown() || !player.hasFriend();
		},
		skillValue: {
			twzhouhu: target => (Math.random() < 0.6 ? 0.1 : 1),
			twzuhuo: (target, player) => (get.damageEffect(target, player, player) > 0 ? 0.1 : 1),
			twharvestinori: target => 0.9 + Math.random() / 5,
			twhuangjin: target => Math.random() / 5,
			twguimen: target => Math.sqrt(Math.min(3, target.countCards("he", { suit: "spade" }))) * 0.09,
			twzhouzu: target => {
				const rand = Math.random();
				if (rand < 0.8) {
					return 1 - Math.sqrt(0.8 - rand);
				}
				return 1;
			},
			twdidao: (target, player) => {
				if ([target, player].some(current => current.getSkills().some(skill => Boolean(get.info(skill)?.ai?.rejudge)))) {
					return 0.05;
				}
				return 0.85 + Math.random() / 5;
			},
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.recover();
			const skills = lib.skill.twbudao.derivation.randomGets(3);
			const map = lib.skill.twbudao.skillValue;
			const bestTarget = game.filterPlayer().sort((a, b) => get.attitude(player, b) - get.attitude(player, a))[0];
			const aiTarget = player.identity === "nei" || get.attitude(player, bestTarget) < 6 ? player : bestTarget;
			const choiceList = skills.map(skill => `<div class="skill">【${get.translation(lib.translate[`${skill}_ab`] || get.translation(skill).slice(0, 2))}】</div><div>${get.skillInfoTranslation(skill, player, false)}</div>`);
			const choice = [...skills].sort((a, b) => (map[b](aiTarget, player) || 0.5) - (map[a](aiTarget, player) || 0.5))[0];
			const controlResult = await player
				.chooseControl({
					controls: skills,
					choiceList,
					prompt: "布道：选择获得一个技能",
					ai: () => _status.event.choice,
					choice,
				})
				.set("displayIndex", false)
				.forResult();
			const skill = controlResult.control;
			await player.addSkills(skill);
			const targetResult = await player
				.chooseTarget({
					prompt: `是否令一名其他角色也获得【${get.translation(skill)}】？`,
					filterTarget: lib.filter.notMe,
					ai: target => {
						const player = _status.event.player;
						if (player.identity === "nei") {
							return 0;
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.line(target, "green");
			const addSkillEvent = target.addSkills(skill);
			let cards = target.getCards("he");
			await addSkillEvent;
			if (!cards.length) {
				return;
			}
			if (cards.length > 1) {
				const cardResult = await target
					.chooseCard({
						position: "he",
						forced: true,
						prompt: `交给${get.translation(player)}一张牌作为学费`,
					})
					.forResult();
				if (!cardResult.bool) {
					return;
				}
				cards = cardResult.cards;
			}
			await target.give(cards, player);
		},
	},
	twzhouhu: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twzhouhu_mahou") && player.hasCards("h", lib.skill.twzhouhu.filterCard);
		},
		filterCard: { color: "red" },
		check(card) {
			if (_status.event.player.isHealthy()) {
				return 0;
			}
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["1回合", "2回合", "3回合"],
					prompt: "请选择施法时长",
					ai: () => {
						const player = _status.event.player;
						let safe = 1;
						if (safe < Math.min(3, game.countPlayer(), player.getDamagedHp())) {
							let next = player.next;
							while (next !== player && get.attitude(next, player) > 0) {
								safe++;
								next = next.next;
							}
						}
						return Math.max(1, Math.min(safe, 3, game.countPlayer(), player.getDamagedHp())) - 1;
					},
				})
				.forResult();
			player.storage.twzhouhu_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twzhouhu_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: {
				player: 1,
			},
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twzhouhu_mahou;
					list[1]--;
					if (list[1] !== 0) {
						game.log(player, "的“咒护”魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twzhouhu_mahou");
						return;
					}
					game.log(player, "的“咒护”魔法生效");
					player.logSkill("twzhouhu");
					const num = list[0];
					const recoverEvent = player.recover(num);
					player.removeSkill("twzhouhu_mahou");
					await recoverEvent;
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：咒护",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (!storage) {
							return "未指定施法效果";
						}
						return `经过${storage[1]}个“回合结束时”后，回复${storage[0]}点体力`;
					},
				},
			},
		},
	},
	twharvestinori: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twharvestinori_mahou") && player.hasCards("h", lib.skill.twharvestinori.filterCard);
		},
		filterCard: { color: "black" },
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["1回合", "2回合", "3回合"],
					prompt: "请选择施法时长",
					ai: () => {
						let safe = player.hp;
						if (safe < Math.min(3, game.countPlayer())) {
							let next = player.next;
							while (next !== player && get.attitude(next, player) > 0) {
								safe++;
								next = next.next;
							}
						}
						return Math.max(1, Math.min(safe, 3, game.countPlayer())) - 1;
					},
				})
				.forResult();
			player.storage.twharvestinori_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twharvestinori_mahou", { player: "die" });
		},
		ai: {
			order: 8,
			result: {
				player: 1,
			},
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twharvestinori_mahou;
					list[1]--;
					if (list[1] === 0) {
						game.log(player, "的“丰祈”魔法生效");
						player.logSkill("twharvestinori");
						const num = list[0] * 2;
						const drawEvent = player.draw(num);
						player.removeSkill("twharvestinori_mahou");
						await drawEvent;
					} else {
						game.log(player, "的“丰祈”魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twharvestinori_mahou");
					}
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：丰祈",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (storage) {
							return `经过${storage[1]}个“回合结束时”后，摸${storage[0] * 2}张牌`;
						}
						return "未指定施法效果";
					},
				},
			},
		},
	},
	twzuhuo: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twzuhuo_mahou") && player.countCards("he", lib.skill.twzuhuo.filterCard) > 0;
		},
		filterCard(card) {
			return get.type(card) !== "basic";
		},
		position: "he",
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["1回合", "2回合", "3回合"],
					prompt: "请选择施法时长",
					ai: () => {
						const player = _status.event.player;
						let safe = Math.min(player.getHandcardLimit(), player.countCards("h", "shan"));
						if (safe < Math.min(3, game.countPlayer())) {
							let next = player.next;
							while (next !== player && get.attitude(next, player) > 0) {
								safe++;
								next = next.next;
							}
						}
						return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
					},
				})
				.forResult();
			player.storage.twzuhuo_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twzuhuo_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: {
				player: 1,
			},
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twzuhuo_mahou;
					list[1]--;
					if (list[1] === 0) {
						game.log(player, "的“阻祸”魔法生效");
						player.logSkill("twzuhuo");
						const num = list[0];
						player.addSkill("twzuhuo_effect");
						player.addMark("twzuhuo_effect", num, false);
						player.removeSkill("twzuhuo_mahou");
					} else {
						game.log(player, "的“阻祸”魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twzuhuo_mahou");
					}
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：阻祸",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (storage) {
							return `经过${storage[1]}个“回合结束时”后，获得${storage[0]}层“防止一次伤害”的效果`;
						}
						return "未指定施法效果";
					},
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "damageBegin2" },
				forced: true,
				filter(event, player) {
					return player.hasMark("twzuhuo_effect");
				},
				async content(event, trigger, player) {
					trigger.cancel();
					player.removeMark("twzuhuo_effect", 1, false);
					if (!player.countMark("twzuhuo_effect")) {
						player.removeSkill("twzuhuo_effect");
					}
				},
				marktext: "阻︎",
				intro: {
					onremove: true,
					content: "防止接下来的#次伤害",
				},
			},
		},
	},
	twzhouzu: {
		enable: "phaseUse",
		usable: 1,
		mahouSkill: true,
		filter(event, player) {
			return !player.hasSkill("twzhouzu_mahou");
		},
		filterTarget(card, player, target) {
			return player !== target;
		},
		line: false,
		delay: false,
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player
				.chooseControl({
					controls: ["1回合", "2回合", "3回合"],
					prompt: "请选择施法时长",
					ai: () => {
						const player = _status.event.player;
						let safe = 1;
						if (safe < Math.min(3, game.countPlayer())) {
							let next = player.next;
							while (next !== player && get.attitude(next, player) > 0) {
								safe++;
								next = next.next;
							}
						}
						return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
					},
				})
				.forResult();
			player.storage.twzhouzu_mahou = [result.index + 1, result.index + 1, target];
			player.addTempSkill("twzhouzu_mahou", { player: "die" });
		},
		subSkill: {
			mahou: {
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twzhouzu_mahou;
					list[1]--;
					if (list[1] === 0) {
						game.log(player, "的“咒诅”魔法生效");
						const num = list[0];
						const target = list[2];
						player.logSkill("twzhouzu", target);
						const discard = target.chooseToDiscard({
							prompt: `${get.translation(player)}对你的“咒诅”魔法生效，请弃置${get.cnNumber(list[0])}张牌`,
							selectCard: list[0],
							forced: true,
						});
						const damage = target.damage({ nature: "thunder" });
						player.removeSkill("twzhouzu_mahou");
						await discard;
						await damage;
					} else {
						game.log(player, "的“咒阻”魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twzhouzu_mahou");
					}
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：咒诅",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (storage) {
							return `经过${storage[1]}个“回合结束时”后，你令${get.translation(storage[2])}弃置${get.cnNumber(storage[0])}张牌，然后你对其造成1点雷电伤害`;
						}
						return "未指定施法效果";
					},
				},
			},
		},
		ai: {
			order: 1,
			result: {
				target: -5,
			},
		},
	},
	twhuangjin: {
		trigger: { target: "useCardToTarget" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.card.name === "sha" && typeof get.number(event.card) === "number";
		},
		async content(event, trigger, player) {
			const judge = player.judge(card => {
				const evt = _status.event.getTrigger();
				if (Math.abs(get.number(card) - get.number(evt.card)) <= 1) {
					return 2;
				}
				return -1;
			});
			judge.judge2 = result => result.bool;
			const result = await judge.forResult();
			if (result.bool) {
				trigger.getParent().excluded.add(player);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current, isLink) {
					if (card.name === "sha" && !isLink) {
						return 0.8;
					}
				},
			},
		},
	},
	twguimen: {
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		direct: true,
		filter(event, player) {
			if (event.type !== "discard") {
				return false;
			}
			const evt = event.getl(player);
			return evt.cards2.some(card => get.suit(card, player) === "spade");
		},
		forced: true,
		async content(event, trigger, player) {
			const evt = trigger.getl(player);
			const cards = evt.cards2.filter(card => get.suit(card, player) === "spade");
			if (!cards.length) {
				return;
			}
			event.cards = cards;
			while (cards.length) {
				let judgingSpade;
				if (cards.length === 1) {
					judgingSpade = cards[0];
				} else {
					const buttonResult = await player
						.chooseButton({
							createDialog: ["鬼门：选择一张♠牌，为其进行判定", cards],
							forced: true,
						})
						.forResult();
					if (!buttonResult.bool || !buttonResult.links) {
						return;
					}
					judgingSpade = buttonResult.links[0];
				}
				event.judgingSpade = judgingSpade;
				cards.remove(judgingSpade);
				game.log(player, "选择", `#y${get.translation(judgingSpade)}`, "进行判定");
				const judgeResult = await player
					.judge({
						judge: result => {
							if (Math.abs(get.number(result) - get.number(judgingSpade)) <= 1) {
								return 4;
							}
							return -1;
						},
						judge2: result => result.bool,
					})
					.forResult();
				if (!judgeResult.bool || !game.hasPlayer(current => current !== player)) {
					continue;
				}
				const targetResult = await player
					.chooseTarget({
						prompt: "选择一名其他角色，对其造成2点雷电伤害",
						filterTarget: lib.filter.notMe,
						forced: true,
						ai: target => get.damageEffect(target, player, player, "thunder"),
					})
					.forResult();
				if (targetResult.bool) {
					const target = targetResult.targets[0];
					player.line(target, "thunder");
					await target.damage({ num: 2, nature: "thunder" });
				}
			}
		},
	},
	twdidao: {
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("hes");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const player = get.player();
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.set("ai", card => {
					const trigger = get.event().getTrigger();
					const { player, judging } = get.event();
					const result = trigger.judge(card) - trigger.judge(judging);
					const attitude = get.attitude(player, trigger.player);
					if (attitude == 0 || result == 0) {
						if (trigger.player != player) {
							return 0;
						}
						const checkx = get.color(card, player) == get.color(judging);
						if (checkx > 0) {
							return checkx;
						}
						return 0;
					}
					return result * (attitude > 0 ? 1 : -1);
				})
				.set("judging", trigger.player.judging[0])
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
			await next;
			const { cards } = next;
			if (cards?.length) {
				player.$gain2(trigger.player.judging[0]);
				await player.gain(trigger.player.judging[0]);
				const card = cards[0];
				if (get.color(card, player) == get.color(trigger.player.judging[0])) {
					await player.draw("nodelay");
				}
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await game.delay(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
	//群曹操
	twlingfa: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			const skill = "twlingfa";
			return game.roundNumber < 3 || (player.hasSkill(skill, null, false, false) && !lib.skill[skill].derivation.every(i => player.hasSkill(i, null, false, false)));
		},
		prompt2(event, player) {
			const skill = "twlingfa";
			switch (game.roundNumber) {
				case 1:
					return "本轮其他角色使用【杀】时，若其有牌，则其需弃置一张牌，否则你对其造成1点伤害";
				case 2:
					return "本轮其他角色使用【桃】结算结束后，若其有牌，则其需交给你一张牌，否则你对其造成1点伤害";
				default:
					return `失去【${get.translation(skill)}】并获得${lib.skill[skill].derivation.map(i => "【" + get.translation(i) + "】").join("、")}`;
			}
		},
		async content(event, trigger, player) {
			switch (game.roundNumber) {
				case 1:
					player.line(game.filterPlayer(current => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_sha`, "roundStart");
					break;
				case 2:
					player.line(game.filterPlayer(current => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_tao`, "roundStart");
					break;
				default:
					await player.changeSkills(lib.skill[event.name].derivation, [event.name]);
					break;
			}
		},
		derivation: ["twzhian"],
	},
	twlingfa_sha: {
		audio: "twlingfa",
		trigger: { global: "useCard" },
		charlotte: true,
		forced: true,
		filter(event, player) {
			return player !== event.player && event.card.name === "sha" && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await game.delayx();
			const goon = get.damageEffect(trigger.player, player, trigger.player) < 0;
			const result = await trigger.player
				.chooseToDiscard({
					position: "he",
					prompt: `令法：弃置一张牌，或受到来自${get.translation(player)}的1点伤害`,
					ai: card => (goon ? 8 - get.value(card) : 0),
				})
				.forResult();
			if (!result.bool) {
				await trigger.player.damage();
			}
		},
		mark: true,
		marktext: '<span style="text-decoration: line-through;">杀</span>',
		intro: { content: "其他角色使用【杀】时，若其有牌，则其需弃置一张牌，否则你对其造成1点伤害。" },
		sourceSkill: "twlingfa",
	},
	twlingfa_tao: {
		audio: "twlingfa",
		trigger: { global: "useCardAfter" },
		charlotte: true,
		forced: true,
		filter(event, player) {
			return player !== event.player && event.card.name === "tao" && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await game.delayx();
			const goon = get.damageEffect(trigger.player, player, trigger.player) < 0;
			const result = await trigger.player
				.chooseCard({
					position: "he",
					prompt: `令法：交给${get.translation(player)}一张牌，否则受到来自其的1点伤害`,
					ai: card => (goon ? 8 - get.value(card) : 0),
				})
				.forResult();
			if (!result.bool) {
				await trigger.player.damage();
			} else {
				await trigger.player.give(result.cards, player);
			}
		},
		mark: true,
		marktext: '<span style="text-decoration: line-through;">桃</span>',
		intro: { content: "其他角色使用【桃】结算结束后，若其有牌，则其需交给你一张牌，否则你对其造成1点伤害。" },
		sourceSkill: "twlingfa",
	},
	twzhian: {
		audio: 3,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			const target = event.player;
			if (player == target || !target.isIn()) {
				return false;
			}
			const type = get.type(event.card);
			if (type != "delay" && type != "equip") {
				return false;
			}
			if ((event.cards ?? []).length > 0) {
				const card = event.cards[0];
				const owner = get.owner(card);
				if (owner) {
					const position = get.position(card);
					if (position == "e" || position == "j") {
						return true;
					}
				}
			}
			return true;
		},
		async cost(event, trigger, player) {
			let [choiceList, choices] = [[], []];
			if ((trigger.cards ?? []).length > 0) {
				const card = trigger.cards[0];
				const str = get.translation(card);
				const owner = get.owner(card);
				let choice1 = `弃置${owner ? get.translation(owner) + "区域内的" : ""}${str}`;
				if (lib.filter.canBeDiscarded(card, player, owner)) {
					choices.push("弃置卡牌");
				} else {
					choice1 = `<span style="opacity:0.5">${choice1}</span>`;
				}
				choiceList.push(choice1);
				let choice2 = `弃置一张手牌，获得${str}`;
				if (player.hasCard(card => lib.filter.cardDiscardable(card, player, event.skill), "h") && lib.filter.canBeGained(card, player, owner)) {
					choices.push("获得卡牌");
				} else {
					choice2 = `<span style="opacity:0.5">${choice2}</span>`;
				}
				choiceList.push(choice2);
			}
			let choice3 = `对${get.translation(trigger.player)}造成1点伤害`;
			if (trigger.player.isIn()) {
				choices.push("造成伤害");
			} else {
				choice3 = `<span style="opacity:0.5">${choice3}</span>`;
			}
			choiceList.push(choice3);
			const result = await player
				.chooseControl(choices, "cancel2")
				.set("choiceList", choiceList)
				.set("prompt", get.prompt(event.skill))
				.set("ai", () => {
					const event = get.event(),
						{ player, skill } = event,
						trigger = event.getTrigger(),
						card = trigger.cards[0],
						owner = get.owner(card);
					const getEffect = choice => {
						if (choice == "cancel2") {
							return 0.1;
						}
						if (choice == "造成伤害") {
							return get.damageEffect(trigger.player, player, player);
						}
						let result;
						if (get.position(card) == "j") {
							result =
								-get.effect(
									player,
									{
										name: card.viewAs || card.name,
										cards: [card],
									},
									player,
									player
								) * get.sgn(get.attitude(player, owner));
						} else {
							result = -(get.value(card, owner) - 0.01) * get.sgn(get.attitude(player, owner));
						}
						if (choice == "弃置卡牌") {
							return result;
						}
						if (player.hasCard(cardx => lib.filter.cardDiscardable(cardx, player, "twzhian") && get.value(cardx, player) < get.value(card, player), "h")) {
							return result * 1.2;
						}
						return 0;
					};
					let choices = event.controls.slice();
					choices.sort((a, b) => getEffect(b) - getEffect(a));
					return choices[0];
				})
				.forResult();
			const control = result.control;
			event.result = {
				bool: control && control !== "cancel2",
				cost_data: control,
			};
		},
		usable: 1,
		popup: false,
		async content(event, trigger, player) {
			const card = (trigger.cards ?? [])[0];
			const str = get.translation(card);
			const owner = get.owner(card);
			switch (event.cost_data) {
				case "弃置卡牌":
					player.logSkill(event.name, owner);
					await owner.modedDiscard(card, player);
					break;
				case "获得卡牌": {
					const next = player.chooseToDiscard("h", true);
					next.logSkill = [event.name, owner];
					const result = await next.forResult();
					if (result?.bool && owner.getCards("ej").includes(card)) {
						await player.gain([card], owner, "give", "bySelf");
					}
					break;
				}
				case "造成伤害":
					player.logSkill(event.name, trigger.player);
					await trigger.player.damage();
					break;
			}
		},
		ai: { expose: 0.2 },
		global: "twzhian_ai",
		subSkill: {
			ai: {
				ai: {
					effect: {
						player_use(card, player, target) {
							if (get.type(card) !== "delay" && get.type(card) !== "equip") {
								return 1;
							}
							let za = game.findPlayer(cur => cur.hasSkill("twzhian") && !cur.storage.counttrigger?.twzhian && get.attitude(player, cur) <= 0);
							if (za) {
								return [0.5, -0.8];
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	twzhian: "治暗",
	twzhian_info: "每回合限一次。一名其他角色使用装备牌或延时锦囊牌后，你可选择：⒈弃置位于场上的此牌。⒉弃置一张手牌并获得位于场上的此牌。⒊对其造成1点伤害。",
	tw_zhangmancheng: "TW张曼成",
	tw_zhangmancheng_prefix: "TW",
	twfengji: "蜂集",
	twfengji_info: `出牌阶段开始时，若你没有“示”，则你可以将一张牌作为“示”置于武将牌上并${get.poptip("rule_shifa")}：从牌堆中获得X张与“示”牌名相同的牌，然后移去“示”。`,
	twyiju: "蚁聚",
	twyiju_info: "若你的武将牌上有“示”，则：①你使用【杀】的次数上限和攻击范围的基数改为你的体力值。②当你受到伤害时，你移去“示”，且令此伤害+1。",
	twbudao: "布道",
	twbudao_info: `限定技，准备阶段，你可减1点体力上限，回复1点体力并选择获得一个${get.poptip("twbudao")}技能池里的技能（三选一）。然后你可以令一名其他角色也获得此技能并交给你一张牌。`,
	twzhouhu: "咒护",
	twzhouhu_info: `出牌阶段限一次。你可以弃置一张红色手牌并${get.poptip("rule_shifa")}：回复X点体力。`,
	twharvestinori: "丰祈",
	twharvestinori_info: `出牌阶段限一次。你可以弃置一张黑色手牌并${get.poptip("rule_shifa")}：摸2X张牌。`,
	twzuhuo: "阻祸",
	twzuhuo_info: `出牌阶段限一次。你可以弃置一张非基本牌并${get.poptip("rule_shifa")}：防止你受到的下X次伤害。`,
	twzhouzu: "咒诅",
	twzhouzu_info: `出牌阶段限一次。你可以对一名其他角色${get.poptip("rule_shifa")}：其弃置X张牌，然后你对其造成1点雷电伤害。`,
	twhuangjin: "黄巾",
	twhuangjin_info: "锁定技，当你一名角色使用【杀】指定你为目标时，若此【杀】有点数，你判定，若点数与此【杀】点数差值不大于1，则此【杀】对你无效。",
	twguimen: "鬼门",
	twguimen_info: "锁定技，当你弃置牌时，若其中有♠牌，你为每一张♠牌判定，若此牌点数与结果之差不大于1，你对一名其他角色造成2点雷电伤害。",
	twdidao: "地道",
	twdidao_info: "一名角色的判定牌生效前，你可以打出一张牌作为判定牌并获得原判定牌。若你以此法打出的牌与原判定牌颜色相同，你摸一张牌。",
	"#twfengji1": "蜂趋蚁附，皆为道来。",
	"#twfengji2": "蜂攒蚁集，皆为道往！",
	"#twyiju1": "鸱张蚁聚，为从天道！",
	"#twyiju2": "黄巾之道，苍天之示。",
	"#twbudao1": "得天之力，从天之道。",
	"#twbudao2": "黄天大道，泽及苍生。",
	"#tw_zhangmancheng:die": "天师，曼成尽力了……",
	"#twzhian1": "此等蝼蚁不除，必溃千丈之堤！",
	"#twzhian2": "尔等权贵贪赃枉法，岂可轻饶？！",
	"#twzhian3": "目无禁法，勿问贵贱依律棒杀！",
};

export const characterTitle = {
	tw_zhangmancheng: "南阳渠帅",
};

export const rank = "am";

export const rarity = "legend";
