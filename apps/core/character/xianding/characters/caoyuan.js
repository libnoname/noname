import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoyuan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dcwuyan", "dczhanyu"],
	},
};

export const skill = {
	//曹媛
	dcwuyan: {
		audio: 2,
		enable: "phaseUse",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer(target => get.info("dcwuyan").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			if (!ui.selected.targets.length) {
				if (!target.hasSex("male")) {
					return false;
				}
				return game.hasPlayer(current => current !== player && current !== target);
			}
			return ![player, ...ui.selected.targets].includes(target);
		},
		selectTarget: 2,
		targetprompt: ["发起者", "承担者"],
		complexTarget: true,
		async cost(event, trigger, player) {
			const info = get.info(event.skill);
			const next = player.chooseTarget(get.prompt2(event.skill));
			for (const item of ["filterTarget", "selectTarget", "targetprompt", "complexTarget"]) {
				next.set(item, info[item]);
			}
			next.set("ai", target => {
				const player = get.player();
				return get.effect(target, "dcwuyan", player, player);
			});
			event.result = await next.forResult();
		},
		line: false,
		delay: false,
		multitarget: true,
		async content(event, trigger, player) {
			const [source, target] = event.targets;
			player.line2(event.targets);
			await game.delayx();
			const result = await source
				.chooseToUse(
					function (card, player, event) {
						if (get.itemtype(card) !== "card" || (get.position(card) !== "h" && get.position(card) !== "s")) {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					`${get.translation(event.name)}：是否对${get.translation(target)}使用一张手牌？`
				)
				.set("filterTarget", function (card, player, target) {
					const source = get.event().sourcex;
					if (target !== source) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("ai1", card => {
					const player = get.player();
					if (get.tag(card, "damage") && player.hasValueTarget(card)) {
						return 10 + get.cacheOrder(card);
					}
					return get.cacheOrder(card);
				})
				.set("targetRequired", true)
				.set("complexTarget", true)
				.set("complexSelect", true)
				.set("sourcex", target)
				.set("addCount", false)
				.forResult();
			if (result?.bool) {
				await player.draw(2);
			}
			if (!result?.bool || !source.hasHistory("sourceDamage", evt => evt.getParent(4) === event)) {
				const result = await player
					.chooseBool(`是否令${get.translation(source)}失去1点体力？`)
					.set(
						"choice",
						(() => {
							return get.effect(source, { name: "losehp" }, player, player) > 0;
						})()
					)
					.forResult();
				if (result?.bool) {
					await source.loseHp();
				}
				player.tempBanSkill(event.name, ["phaseBefore", "phaseAfter", "phaseChange", ...lib.phaseName]);
			}
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					if (!ui.selected.targets.length) {
						return Math.max(
							...game
								.filterPlayer(current => ![player, target].includes(current))
								.map(current => {
									let sum = 0;
									const cards = target.getCards("h", card => target.canUse(card, current) && get.effect(current, card, target, target) > 0);
									if (cards.length) {
										cards.sort((a, b) => get.effect(current, b, target, target) - get.effect(current, a, target, target));
									}
									if (cards[0]) {
										sum += get.effect(current, cards[0], target, player);
									}
									if (!cards[0] || !get.tag(cards[0], "damage")) {
										if (get.effect(target, { name: "losehp" }, player, player) > 0) {
											sum += get.effect(target, { name: "losehp" }, player, player);
										}
										if (get.effect(player, { name: "draw" }, player, player) > 0) {
											sum += get.effect(player, { name: "draw" }, player, player) * 2;
										}
									}
									return sum;
								})
						);
					}
					const source = ui.selected.targets[0];
					let sum = 0;
					const cards = source.getCards("h", card => source.canUse(card, target) && get.effect(target, card, source, source) > 0);
					if (cards.length) {
						cards.sort((a, b) => get.effect(target, b, source, source) - get.effect(target, a, source, source));
					}
					if (cards[0]) {
						sum += get.effect(target, cards[0], source, player);
					}
					if (!cards[0] || !get.tag(cards[0], "damage")) {
						if (get.effect(source, { name: "losehp" }, player, player) > 0) {
							sum += get.effect(source, { name: "losehp" }, player, player);
						}
						if (get.effect(player, { name: "draw" }, player, player) > 0) {
							sum += get.effect(player, { name: "draw" }, player, player) * 2;
						}
					}
					return sum;
				},
			},
		},
	},
	dczhanyu: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), "h")
				.set("ai", card => {
					const player = get.player();
					const suit = get.suit(card);
					return get.value(card) * (2 + lib.suit.indexOf(suit)) * game.countPlayer(target => (target === player ? 0 : Math.sign(-get.attitude(player, target))));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.showCards(event.cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			const targets = game.filterPlayer(target => target !== player);
			const list = [];
			if (targets.length) {
				player.line(targets);
				for (const target of targets.sortBySeat()) {
					const cards = target.getDiscardableCards(target, "h", card => get.suit(card) === get.suit(event.cards[0]));
					if (cards.length) {
						const card = cards.randomGet(1);
						await target.discard(card);
						list.add(card);
					}
				}
			}
			const cards = list.filterInD("d");
			if (!cards.length) {
				return;
			}
			const result = await player.chooseCardButton(cards, "占欲：你可以获得其中一张牌").forResult();
			if (result?.bool && result?.links?.length) {
				await player.gain(result.links, "gain2");
			}
		},
	},
};

export const translate = {
	caoyuan: "曹媛",
	dcwuyan: "妩艳",
	dcwuyan_info: `出牌阶段/当你受到伤害后，你可以选择一名男性角色A和另一名其他角色B，A选择是否对B使用一张手牌（无距离限制）。若A因此使用牌，则你摸两张牌；若A未因此造成伤害，你可令A失去1点体力，然后此技能于本阶段失效。`,
	dczhanyu: "占欲",
	dczhanyu_info: "回合开始时，你可以展示一张手牌，然后所有其他角色依次随机弃置一张与此牌花色相同的手牌，然后你可以获得其中位于弃牌堆中的一张牌。",
	"#dcwuyan1": "家父被那黑厮打的，呜呜呜~",
	"#dcwuyan2": "将军~您可要为奴家做主~",
	"#dczhanyu1": "尔等是何身份？也配与我同席！",
	"#dczhanyu2": "我有的，你们都不许有。",
	"#caoyuan:die": "若寻到了那楚霸王，谁不甘心做虞姬？",
};

export const characterTitle = {
	caoyuan: "千娇百媚",
};

export const characterIntro = {
	caoyuan: "曹媛，《火凤燎原》编的名字，《三国演义》虚构人物，曹豹的女儿，吕布居小沛时娶为次妻，早逝且无儿女。",
};

export const rank = "am";

export const rarity = "rare";
