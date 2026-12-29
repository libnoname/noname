import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_qiaogong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twyizhu", "twluanchou"],
		names: "桥|null",
		dieAudios: ["qiaogong"],
	},
};

export const skill = {
	//桥公
	twyizhu: {
		audio: "yizhu",
		group: ["twyizhu_use", "twyizhu_discard"],
		trigger: {
			player: ["phaseJieshuBegin", "enterGame"],
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const num = Math.min(4, game.countPlayer());
			await player.draw(num);
			const hs = player.getCards("he");
			if (!hs.length) {
				return;
			}
			const result =
				hs.length > 2
					? await player
							.chooseCard({
								position: "he",
								forced: true,
								selectCard: 2,
								prompt: "选择两张牌洗入牌堆",
							})
							.forResult()
					: {
							bool: true,
							cards: hs,
						};
			if (!result?.bool) {
				return;
			}

			player.$throw(result.cards.length, 1000);
			const next = player.lose({
				cards: result.cards,
				position: ui.cardPile,
			});
			next.insert_index = () => ui.cardPile.childNodes[get.rand(0, Math.min(4, game.countPlayer()) * 2 - 2)];
			player.markAuto("twyizhu", result.cards);
			await next;
			game.updateRoundNumber();
			await game.delayx();
		},
		intro: {
			mark(dialog, content, player) {
				if (player === game.me || player.isUnderControl()) {
					dialog.addAuto(content);
				} else {
					const names = [];
					for (const card of content) {
						names.add(card.name);
					}
					return get.translation(names);
				}
			},
		},
		subSkill: {
			use: {
				audio: "yizhu",
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					return player.getStorage("twyizhu").length && event.player !== player && event.targets.length === 1 && event.cards.some(card => player.getStorage("twyizhu").includes(card));
				},
				logTarget: "player",
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (
						!game.hasPlayer(current => {
							return current !== trigger.target && lib.filter.targetEnabled2(trigger.card, trigger.player, current);
						})
					) {
						return;
					}
					const filter = (event, player) => {
						const card = event.card;
						const info = get.info(card);
						if (info.allowMultiple === false) {
							return false;
						}
						if (!info.multitarget) {
							return game.hasPlayer(current => lib.filter.targetEnabled2(card, player, current));
						}
						return false;
					};
					const enable = filter(trigger.getParent(), trigger.player);
					let prompt2 = "操作提示：";
					if (enable) {
						prompt2 += "选择一名合法的其他角色，以增加其为目标；或";
					}
					prompt2 += `选择目标角色（${get.translation(trigger.target)}）和另一名合法的角色，以取消前者为目标并增加后者为目标`;
					const result = await player
						.chooseTarget({
							prompt: `遗珠：是否${enable ? "增加或" : ""}修改目标？`,
							prompt2,
							selectTarget: [enable ? 1 : 2, 2],
							filterTarget: (_card, player, target) => {
								const evt = get.event().getTrigger();
								const card = evt.card;
								if (target === evt.target) {
									return true;
								}
								if (ui.selected.targets.length && ui.selected.targets[0] !== evt.target) {
									return false;
								}
								return lib.filter.targetEnabled2(card, evt.player, target);
							},
							ai(target) {
								const evt = get.event().getTrigger();
								const card = evt.card;
								const player = get.event().player;
								if (target === evt.target && get.effect(evt.target, card, evt.player, player) < 0) {
									return 100;
								}
								if (target === evt.target) {
									return -100;
								}
								return get.effect(target, card, evt.player, player);
							},
						})
						.set("targetprompt", target => (target === get.event().targetx ? "取消目标" : "增加目标"))
						.set("filterOk", () => {
							if (ui.selected.targets.length === 1 && ui.selected.targets[0] === get.event().targetx) {
								return false;
							}
							return true;
						})
						.set("targetx", trigger.target)
						.set("card", trigger.card)
						.forResult();
					if (result.bool) {
						const target = result.targets[result.targets[0] === trigger.target ? 1 : 0];
						if (result.targets.length > 1) {
							player.line2([trigger.target, target]);
							trigger.targets.remove(trigger.target);
							trigger.getParent().triggeredTargets1.remove(trigger.target);
							trigger.untrigger();
						} else {
							player.line(target);
						}
						trigger.targets.push(target);
					}

					const cards = trigger.cards.filter(card => player.getStorage("twyizhu").includes(card));
					player.unmarkAuto("twyizhu", cards);
					await player.draw();
					await game.delayx();
				},
			},
			discard: {
				trigger: {
					global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
				},
				silent: true,
				forced: true,
				locked: false,
				filter(event, player) {
					return player.getStorage("twyizhu").length && event.getd().some(card => player.getStorage("twyizhu").includes(card));
				},
				async content(event, trigger, player) {
					const cards = trigger.getd().filter(card => player.getStorage("twyizhu").includes(card));
					player.unmarkAuto("twyizhu", cards);
				},
			},
		},
	},
	twluanchou: {
		audio: "luanchou",
		enable: "phaseUse",
		usable: 1,
		selectTarget: 2,
		filterTarget: true,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			game.filterPlayer()
				.sortBySeat()
				.forEach(current => {
					current.removeSkills("twgonghuan");
				});
			event.targets.sortBySeat();
			for (const target of event.targets) {
				await target.addSkills("twgonghuan");
			}
		},
		derivation: "twgonghuan",
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				target(player, target) {
					return Math.max(0.1, target.hp) * (get.attitude(player, target) + 20);
				},
			},
		},
	},
	twgonghuan: {
		audio: "gonghuan",
		trigger: { global: "damageBegin4" },
		usable: 1,
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			return !event.twgonghuan && event.player.hp <= player.hp && event.player.hasSkill("twgonghuan");
		},
		check(event, player) {
			if (get.damageEffect(event.player, event.source, player) > 0 || (get.attitude(player, event.player) > 0 && get.damageEffect(event.player, event.source, event.player) > 0)) {
				return false;
			}
			return get.attitude(player, event.player) > 0 && event.player.hp < player.hp && ((["君", "主"].includes(lib.translate[event.player.identity]) && !["野", "内"].includes(lib.translate[player.identity])) || player.hp + player.hujia - event.num > 0);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.cancel();
			player.damage({
				source: trigger.source,
				nosource: !trigger.source,
				nature: trigger.nature,
				num: trigger.num,
				card: trigger.card,
				cards: trigger.cards,
			}).twgonghuan = true;
		},
	},
};

export const translate = {
	tw_qiaogong: "TW桥公",
	tw_qiaogong_prefix: "TW",
	twyizhu: "遗珠",
	twyizhu_info: "①游戏开始时与结束阶段，你摸X张牌，然后将两张牌随机插入牌堆前2X张牌的位置中，称为“遗珠”（X为场上角色数且至多为4，选择牌的牌名对其他角色可见）。②当有其他角色使用“遗珠”指定唯一目标时，你可以选择一项：1.增加一个目标；2.取消此目标，增加一个目标。然后移除此牌对应的“遗珠”记录并摸一张牌。",
	twluanchou: "鸾俦",
	twluanchou_info: `出牌阶段限一次。你可以令两名角色获得${get.poptip("twgonghuan")}直到你下次发动此技能。`,
	twgonghuan: "共患",
	twgonghuan_info: `每回合限一次。当其他角色受到伤害时，若其拥有${get.poptip("twgonghuan")}且其体力值不大于你，你可以将此伤害转移给你（不触发此技能）。`,
};

export const characterTitle = {
	tw_qiaogong: "高风硕望",
};

export const rank = "a";

export const rarity = "legend";
