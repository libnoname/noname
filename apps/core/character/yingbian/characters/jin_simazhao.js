import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_simazhao: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["tuishi", "xinchoufa", "zhaoran", "chengwu"],
		isZhugong: true,
		hasHiddenSkill: true,
		names: "司马|昭",
	},
};

export const skill = {
	tuishi: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		forced: true,
		locked: false,
		hiddenSkill: true,
		filter(event, player) {
			const target = _status.currentPhase;
			return player !== target && target && target.isAlive() && event.toShow?.some(i => get.character(i).skills?.includes("tuishi"));
		},
		async content(_event, _trigger, player) {
			player.addTempSkill("tuishi2");
		},
	},
	tuishi2: {
		trigger: { global: "phaseEnd" },
		charlotte: true,
		sourceSkill: "tuishi",
		filter(event, player) {
			const target = _status.currentPhase;
			return target != null && target !== player && target.isAlive() && game.hasPlayer(current => current !== target && target.inRange(current));
		},
		async cost(event, trigger, player) {
			const targetx = _status.currentPhase;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("tuishi", targetx),
					filterTarget(card, player, target) {
						const targetx = get.event().targetx;
						return targetx !== target && targetx.inRange(target);
					},
					ai(target) {
						const event = get.event();
						if (!event.goon) {
							return 0;
						}
						return get.effect(target, { name: "sha" }, event.source, event.player);
					},
				})
				.set("targetx", targetx)
				.set("goon", get.damageEffect(targetx, player, player) > 0)
				.forResult();
		},
		async content(event, trigger, player) {
			const source = _status.currentPhase;
			const target = event.targets[0];
			player.line2([source, target]);
			await game.delayx();
			const result = await source
				.chooseToUse({
					prompt: `请对${get.translation(target)}使用一张【杀】，或受到来自${get.translation(player)}的1点伤害`,
					filterCard(card, player) {
						return get.name(card) === "sha" && lib.filter.filterCard.apply(this, arguments);
					},
					filterTarget(card, player, current) {
						return current === get.event().preTarget && lib.filter.filterTarget.apply(this, arguments);
					},
					addCount: false,
				})
				.set("preTarget", target)
				.forResult();
			if (!result.bool) {
				await source.damage({ source: player });
			}
		},
	},
	xinchoufa: {
		audio: "choufa",
		inherit: "choufa",
		async content(event, _trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard({
					target,
					position: "h",
					forced: true,
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			await player.showCards(result.cards, `${get.translation(player)}对${get.translation(target)}发动了【筹伐】`);
			const type = get.type2(result.cards[0], target);
			const hs = target.getCards("h", card => card !== result.cards?.[0] && get.type2(card, target) !== type);
			if (!hs.length) {
				return;
			}
			target.addGaintag(hs, "xinchoufa");
			target.addTempSkill("xinchoufa2", { player: "phaseAfter" });
		},
	},
	xinchoufa2: {
		charlotte: true,
		onremove(player) {
			player.removeGaintag("xinchoufa");
		},
		mod: {
			cardname(card) {
				if (get.itemtype(card) === "card" && card.hasGaintag("xinchoufa")) {
					return "sha";
				}
			},
			cardnature(card) {
				if (get.itemtype(card) === "card" && card.hasGaintag("xinchoufa")) {
					return false;
				}
			},
		},
	},
	choufa: {
		enable: "phaseUse",
		audio: 2,
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.choufa.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && !target.hasSkill("choufa2") && target.hasCards("h");
		},
		async content(event, _trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard({
					target,
					position: "h",
					forced: true,
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			await player.showCards(result.cards);
			const type = get.type2(result.cards[0], target);
			target.storage.choufa2 = type;
			target.addTempSkill("choufa2", { player: "phaseAfter" });
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
		},
	},
	choufa2: {
		onremove: true,
		charlotte: true,
		mark: true,
		intro: { content: "手牌中的非$牌均视为杀" },
		mod: {
			cardname(card, player) {
				if (get.type2(card, false) !== player.storage.choufa2) {
					return "sha";
				}
			},
			cardnature(card, player) {
				if (get.type2(card, false) !== player.storage.choufa2) {
					return false;
				}
			},
		},
	},
	zhaoran: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		preHidden: true,
		async content(event, trigger, player) {
			player.addTempSkill("zhaoran2", "phaseUseAfter");
			const cards = player.getCards("h");
			if (cards.length > 0) {
				await player.addShownCards({
					cards,
					gaintag: ["visible_zhaoran"],
				});
			}
		},
	},
	zhaoran2: {
		audio: "zhaoran",
		group: "zhaoran3",
		sourceSkill: "zhaoran",
		init: (player, skill) => {
			if (!player.storage[skill]) {
				player.storage[skill] = [];
			}
		},
		onremove: true,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		charlotte: true,
		popup: false,
		filter(event, player, name) {
			if (name === "gainBegin") {
				return true;
			}
			const evt = event.getl(player);
			if (!evt || !evt.hs || !evt.hs.length) {
				return false;
			}
			const list = player.getStorage("zhaoran2");
			for (const card of evt.hs) {
				const suit = get.suit(card, player);
				if (!list.includes(suit) && !player.countCards("h", { suit: suit })) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			if (trigger.delay === false) {
				await game.delayx();
			}
			const list = [];
			const suits = get.copy(player.storage.zhaoran2);
			suits.addArray(player.getCards("h").map(card => get.suit(card)));
			const evt = trigger.getl(player);
			for (const card of evt.hs) {
				const suit = get.suit(card, player);
				if (!suits.includes(suit)) {
					list.add(suit);
				}
			}
			player.markAuto("zhaoran2", list);
			const filterTarget = (card, currentPlayer, target) => {
				return target !== currentPlayer && target.countDiscardableCards(currentPlayer, "he") > 0;
			};
			for (let count = list.length; count > 0; count--) {
				if (!game.hasPlayer(current => filterTarget(null, player, current))) {
					player.logSkill("zhaoran2");
					await player.draw();
					continue;
				}
				const result = await player
					.chooseTarget({
						prompt: "弃置一名其他角色的一张牌或摸一张牌",
						filterTarget,
						ai(target) {
							const attitude = get.attitude(player, target);
							if (attitude >= 0) {
								return 0;
							}
							if (target.countCards("he", card => get.value(card) > 5)) {
								return -attitude;
							}
							return 0;
						},
					})
					.forResult();
				if (!result.bool || !result.targets?.length) {
					player.logSkill("zhaoran2");
					await player.draw();
					continue;
				}
				const target = result.targets[0];
				player.logSkill("zhaoran2", target);
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
		},
		intro: {
			content: "已因$牌触发过效果",
		},
	},
	zhaoran3: {
		trigger: { player: ["phaseUseEnd", "gainBegin"] },
		forced: true,
		charlotte: true,
		firstDo: true,
		silent: true,
		sourceSkill: "zhaoran",
		async content(event, trigger, player) {
			if (event.triggername === "gainBegin") {
				trigger.gaintag.add("visible_zhaoran");
			} else {
				await player.hideShownCards({
					cards: player.getCards("h"),
					gaintag: ["visible_zhaoran"],
				});
			}
		},
	},
	chengwu: {
		audio: 2,
		zhuSkill: true,
		mod: {
			inRange(from, to) {
				if (!from.hasZhuSkill("chengwu") || from._chengwu) {
					return;
				}
				from._chengwu = true;
				const bool = game.hasPlayer(current => current !== from && current !== to && current.group === "jin" && from.hasZhuSkill("chengwu", current) && current.inRange(to));
				delete from._chengwu;
				if (bool) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	jin_simazhao: "晋司马昭",
	jin_simazhao_prefix: "晋",
	tuishi: "推弑",
	tuishi_info: "隐匿技，你于其他角色A的回合内登场时，可于此回合结束时选择其攻击范围内的一名角色B。A选择一项：①对B使用一张【杀】。②你对A造成1点伤害。",
	choufa: "筹伐",
	choufa2: "筹伐",
	choufa_info: "出牌阶段限一次，你可展示一名其他角色的一张手牌并记录其类型A。你令其当前原类型不为A的手牌的牌名均视为【杀】且均视为无属性，直到其回合结束。",
	xinchoufa: "筹伐",
	xinchoufa_info: "出牌阶段限一次，你可展示一名其他角色的一张手牌A。你令其当前所有类型与A不同的手牌的牌名均视为【杀】且均视为无属性，直到其回合结束。",
	zhaoran: "昭然",
	zhaoran2: "昭然",
	zhaoran_info: "出牌阶段开始时，你可令你的手牌对其他角色可见直到出牌阶段结束。若如此做，当你于此阶段内失去一张手牌后，若你的手牌里没有与此牌花色相同的牌且你本回合内未因该花色的牌触发过此效果，则你选择一项：①摸一张牌。②弃置一名其他角色的一张牌。",
	chengwu: "成务",
	chengwu_info: "主公技，锁定技，其他晋势力角色攻击范围内的角色视为在你的攻击范围内。",
	"#tuishi1": "此僚怀异，召汝讨贼。",
	"#tuishi2": "推令既出，焉敢不从？",
	"#choufa1": "秣马厉兵，筹伐不臣！",
	"#choufa2": "枕戈待旦，秣马征平。",
	"#zhaoran1": "行昭然于世，赦众贼以威。",
	"#zhaoran2": "吾之心思，路人皆知。",
	"#chengwu1": "令行禁止，政通无虞。",
	"#chengwu2": "上下一体，大业可筹。",
	"#jin_simazhao:die": "司马三代，一梦成空……",
};

export const characterTitle = {
	jin_simazhao: "晋文帝",
};

export const rank = "b";

export const rarity = "epic";
