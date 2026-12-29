import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zhangbao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsfuhuo", "nswangfeng"],
	},
};

export const skill = {
	nswangfeng: {
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("hes", { color: "red" }) > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const player = get.player();
					if (get.color(card) !== "red") {
						return false;
					}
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
					let val = get.value(card);
					if (get.subtype(card) == "equip2") {
						val /= 2;
					} else {
						val /= 4;
					}
					if (attitude == 0 || result == 0) {
						return 0;
					}
					if (attitude > 0) {
						return result - val;
					}
					return -result - val;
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
	nsfuhuo: {
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		filterTarget(card, player, target) {
			return player != target && !target.hasSkill("nsfuhuo2");
		},
		prepare: "throw",
		discard: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			target.$gain2(cards);
			target.storage.nsfuhuo2 = cards[0];
			target.addSkill("nsfuhuo2");
			target.storage.nsfuhuo3 = player;
			ui.special.appendChild(cards[0]);
			target.syncStorage("nsfuhuo2");
		},
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			expose: 0.1,
			order: 4,
			result: {
				target(player, target) {
					if (target.hasSkillTag("maixie")) {
						return 0;
					}
					return -1;
				},
			},
		},
		group: ["nsfuhuo_die", "nsfuhuo_gain"],
		subSkill: {
			die: {
				trigger: { player: "dieBegin" },
				silent: true,
				async content(event, trigger, player) {
					for (const current of game.players) {
						if (current.hasSkill("nsfuhuo2") && current.storage.nsfuhuo3 === player) {
							current.removeSkill("nsfuhuo2");
						}
					}
				},
			},
			gain: {
				trigger: { player: "phaseBegin" },
				silent: true,
				async content(event, trigger, player) {
					for (const target of game.players) {
						if (target.hasSkill("nsfuhuo2") && target.storage.nsfuhuo3 === player) {
							const card = target.storage.nsfuhuo2;
							target.removeSkill("nsfuhuo2");
							target.$give(card, player);
							await player.gain({
								cards: [card],
							});
						}
					}
				},
			},
		},
	},
	nsfuhuo2: {
		trigger: { player: ["respondAfter", "useCardAfter"] },
		forced: true,
		priority: 10,
		mark: "card",
		popup: false,
		sourceSkill: "nsfuhuo",
		filter(event, player) {
			return event.card && event.card.name == "shan" && player.storage.nsfuhuo3 && player.storage.nsfuhuo3.isIn();
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			const source = player.storage.nsfuhuo3;
			source.logSkill("nsfuhuo", player);
			result = await player
				.judge({
					judge(card) {
						const suit = get.suit(card);
						if (suit == "heart" || suit == "diamond") {
							return -1;
						}
						return 0;
					},
				})
				.forResult();

			// step 1
			if (result.suit == "diamond") {
				await player.damage("fire", source);
				if (player.countCards("h")) {
					await player.randomDiscard("h");
				}
			} else if (result.suit == "heart") {
				await player.damage("fire", 2, source);
			}
		},
		intro: {
			content: "card",
		},
		onremove(player) {
			player.storage.nsfuhuo2.discard();
			delete player.storage.nsfuhuo2;
			delete player.storage.nsfuhuo3;
		},
		ai: {
			noShan: true,
		},
	},
};

export const translate = {
	ns_zhangbao: "张宝",
	nsfuhuo: "符火",
	nsfuhuo2: "符火",
	nsfuhuo_info: "出牌阶段限一次，你可将一张手牌置于一名武将牌上没有“符”的角色的武将牌上，称为“符”，若如此做，其回合外使用或打出【闪】时，你可令其判定，若结果为：红桃，你对其造成2点火焰伤害；方块，你弃置其一张手牌，然后对其造成1点火焰伤害。你的下个回合开始时，你获得其武将牌上的“符”。",
	nswangfeng: "望风",
	nswangfeng_info: "在判定牌生效前，你可以打出一张红色牌替换之。",
};

export const characterTitle = {
	ns_zhangbao: "#b扶苏公子",
};

export const rank = "bp";

export const rarity = "rare";
