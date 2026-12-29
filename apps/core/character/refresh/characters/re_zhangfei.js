import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olpaoxiao", "oltishen"],
	},
};

export const skill = {
	olpaoxiao: {
		audio: "paoxiao",
		audioname: ["re_zhangfei", "xiahouba", "re_guanzhang"],
		audioname2: { guanzhang: "paoxiao_guanzhang", ol_guanzhang: "paoxiao_ol_guanzhang" },
		trigger: { player: "shaMiss" },
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("olpaoxiao2");
			player.addMark("olpaoxiao2", 1, false);
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return Infinity;
				}
			},
		},
	},
	olpaoxiao2: {
		trigger: { source: "damageBegin1" },
		forced: true,
		audio: "paoxiao",
		audioname: ["re_zhangfei", "xiahouba", "re_guanzhang"],
		audioname2: { guanzhang: "paoxiao_guanzhang", ol_guanzhang: "paoxiao_ol_guanzhang" },
		sourceSkill: "olpaoxiao",
		filter(event, player) {
			return event.card && event.card.name == "sha" && player.countMark("olpaoxiao2") > 0;
		},
		onremove: true,
		async content(event, trigger, player) {
			trigger.num += player.countMark("olpaoxiao2");
			player.removeSkill("olpaoxiao2");
		},
		intro: { content: "本回合内下一次使用【杀】造成伤害时令伤害值+#" },
	},
	paoxiao_ol_guanzhang: { audio: 1 },
	oltishen: {
		audio: "retishen",
		skillAnimation: true,
		animationColor: "soil",
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.isDamaged();
		},
		check(event, player) {
			if (player.hp <= 2 || player.getDamagedHp() > 2) {
				return true;
			}
			if (player.getDamagedHp() <= 1) {
				return false;
			}
			return player.getDamagedHp() < game.roundNumber;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const num = player.getDamagedHp(true);
			await player.recover(num);
			await player.draw(num);
		},
	},
	rexuanfeng: {
		audio: "xuanfeng",
		audioname: ["boss_lvbu3", "re_lingtong"],
		audioname2: { re_heqi: "fenwei_heqi" },
		trigger: {
			player: ["loseAfter", "phaseDiscardEnd"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (
				!game.hasPlayer(function (current) {
					return current != player && current.countCards("he") > 0;
				})
			) {
				return false;
			}
			if (event.name == "phaseDiscard") {
				var cards = [];
				player.getHistory("lose", function (evt) {
					if (evt && evt.type == "discard" && evt.getParent("phaseDiscard") == event && evt.hs) {
						cards.addArray(evt.hs);
					}
				});
				return cards.length > 1;
			}
			var evt = event.getl(player);
			return evt && evt.es && evt.es.length > 0;
		},
		async cost(event, trigger, player) {
			const list = ["弃置至多两名其他角色的合计两张牌"];
			const choices = ["选项一"];
			if (
				player.canMoveCard(
					null,
					true,
					game.filterPlayer(target => target != player),
					game.filterPlayer(target => target != player)
				)
			) {
				list.push("将一名其他角色装备区内的一张牌移动到另一名角色的装备区内");
				choices.push("选项二");
			}
			if (list.length > 1 && player.countEnabledSlot()) {
				list.push("背水：废除你的一个装备栏");
				choices.push("背水！");
			}
			choices.push("cancel2");
			const result = await player
				.chooseControl(choices)
				.set("choiceList", list)
				.set("prompt", get.prompt(event.skill))
				.set("ai", function () {
					if (
						get.player().canMoveCard(
							null,
							true,
							game.filterPlayer(target => target != player),
							game.filterPlayer(target => target != player)
						)
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result?.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			if (index % 2 == 0) {
				for (let i = 0; i < 2; i++) {
					const result = await player
						.chooseTarget("弃置一名其他角色的一张牌", function (card, player, target) {
							if (player == target) {
								return false;
							}
							return target.countDiscardableCards(player, "he");
						})
						.set("ai", function (target) {
							return -get.attitude(_status.event.player, target);
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						player.line(result.targets[0], "green");
						await player.discardPlayerCard(result.targets[0], "he", true);
					}
				}
			}
			if (
				index > 0 &&
				player.canMoveCard(
					null,
					true,
					game.filterPlayer(target => target != player),
					game.filterPlayer(target => target != player)
				)
			) {
				await player
					.moveCard(
						true,
						game.filterPlayer(target => target != player),
						game.filterPlayer(target => target != player)
					)
					.set("noJudge", true);
			}
			if (index == 2) {
				await player.chooseToDisable();
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
			reverseEquip: true,
			noe: true,
		},
	},
	reyongjin: {
		audio: "yongjin",
		trigger: {
			global: "phaseAnyEnd",
		},
		filter(event, player) {
			const count = current => {
				let cards = [];
				current.getHistory("lose", evt => {
					if (evt.getParent(event.name) == event) {
						cards.addArray(evt.cards2);
					}
				});
				return cards.length;
			};
			const num = count(player),
				card = new lib.element.VCard({ name: "sha", isCard: true });
			return (
				num > 0 &&
				game.hasPlayer(current => {
					return count(current) == num && player.canUse(card, current, false);
				})
			);
		},
		async cost(event, trigger, player) {
			const count = current => {
				let cards = [];
				current.getHistory("lose", evt => {
					if (evt.getParent(trigger.name) == trigger) {
						cards.addArray(evt.cards2);
					}
				});
				return cards.length;
			};
			const num = count(player),
				card = new lib.element.VCard({ name: "sha", isCard: true });
			const targets = game.filterPlayer(current => {
				return count(current) == num && player.canUse(card, current, false);
			});
			event.result = await player
				.chooseTarget(
					get.prompt2(event.skill),
					(card, player, target) => {
						return get.event().targetx.includes(target);
					},
					[1, Infinity]
				)
				.set("targetx", targets)
				.set("ai", target => {
					const card = new lib.element.VCard({ name: "sha", isCard: true }),
						player = get.player();
					return get.effect(target, card, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const card = new lib.element.VCard({ name: "sha", storage: { reyongjin: true }, isCard: true }),
				targets = event.targets.filter(target => player.canUse(card, target, false));
			if (!targets.length) {
				return;
			}
			const skill = "reyongjin_effect";
			player.addSkill(skill);
			const next = player.useCard(card, targets, false);
			player.markAuto(skill, next);
			await next;
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCardAfter",
					source: "damageSource",
				},
				charlotte: true,
				filter(event, player) {
					const evt = event.name == "damage" ? event.getParent(2) : event;
					return player.getStorage("reyongjin_effect").includes(evt);
				},
				async cost(event, trigger, player) {
					if (trigger.name == "useCard") {
						player.unmarkAuto(event.skill, trigger);
						return;
					}
					event.result = {
						bool: true,
					};
				},
				async content(event, trigger, player) {
					const slots = Array.from(Array(13))
						.map((v, i) => `equip${parseFloat(i + 1)}`)
						.filter(i => player.hasDisabledSlot(i));
					if (slots.length) {
						const slot = slots.randomGet();
						await player.enableEquip(slot);
						return;
					}
					const card = get.discardPile(card => get.type(card) == "equip" && player.canEquip(card) && !get.tag(card, "gifts"));
					if (card) {
						player.$gain2(card, false);
						await player.equip(card);
					}
				},
			},
		},
	},
	retishen: {
		audio: 2,
		skillAnimation: true,
		animationColor: "soil",
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			if (typeof player.storage.retishen2 == "number") {
				return player.hp < player.storage.retishen2;
			}
			return false;
		},
		check(event, player) {
			if (player.hp <= 1) {
				return true;
			}
			return player.hp < player.storage.retishen2 - 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover(player.storage.retishen2 - player.hp);
			await player.draw(player.storage.retishen2 - player.hp);
		},
		intro: {
			mark(dialog, content, player) {
				if (player.storage.retishen) {
					return;
				}
				if (typeof player.storage.retishen2 != "number") {
					return "上回合体力：无";
				}
				return "上回合体力：" + player.storage.retishen2;
			},
			content: "limited",
		},
		group: ["retishen2"],
	},
	retishen2: {
		trigger: { player: "phaseJieshuBegin" },
		priority: -10,
		silent: true,
		sourceSkill: "retishen",
		async content(event, trigger, player) {
			player.storage.retishen2 = player.hp;
			game.broadcast(pl => {
				pl.storage.retishen2 = pl.hp;
			}, player);
			game.addVideo("storage", player, ["retishen2", player.storage.retishen2]);
		},
		intro: {
			content(storage, player) {
				if (player.storage.retishen) {
					return;
				}
				return "上回合体力：" + storage;
			},
		},
	},
};

export const translate = {
	re_zhangfei: "界张飞",
	re_zhangfei_prefix: "界",
	retishen: "替身",
	retishen2: "替身",
	retishen_info: "限定技，准备阶段开始时，你可以将体力回复至等同于你上回合结束时的体力值，然后你每以此法回复1点体力，便摸一张牌。",
	rexuanfeng: "旋风",
	rexuanfeng_info: `当你失去装备区内的牌时，或于弃牌阶段弃置了两张或更多的手牌后，你可以选择一项：1.依次弃置一至两名其他角色的共计两张牌；2.将一名其他角色装备区内的一张牌移动到另一名其他角色的装备区内。${get.poptip("rule_beishui")}：废除你的一个装备栏。`,
	reyongjin: "勇进",
	reyongjin_info: "你失去过牌的阶段结束时，你可视为对本阶段失去牌数与你相同的任意名角色使用一张无距离限制的【杀】。此【杀】造成伤害后，你随机恢复一个装备栏（均未废除则改为将弃牌堆中一张装备牌置入你的空置装备栏）。",
	olpaoxiao: "咆哮",
	olpaoxiao2: "咆哮",
	olpaoxiao_info: "①锁定技，你使用【杀】无次数限制。②锁定技，当你使用的【杀】被【闪】抵消时，你获得一枚“咆”（→）当你因【杀】造成伤害时，你弃置所有“咆”并令伤害值+X（X为“咆”数）。回合结束后，你弃置所有“咆”。",
	oltishen: "替身",
	oltishen_info: "限定技，准备阶段，你可以将体力回复至上限，然后摸X张牌（X为你回复的体力值）。",
	"#retishen1": "谁，还敢过来一战？！",
	"#retishen2": "欺我无谋？定要尔等血偿！",
	"#re_zhangfei:die": "桃园一拜，此生……无憾……",
};

export const characterTitle = {
	re_zhangfei: "当阳怒吼",
};

export const rank = "bm";

export const rarity = "rare";
