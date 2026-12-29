import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_zhangjiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		isZhugong: true,
		skills: ["jun_huanlei", "jun_xiandao", "huangtian"],
		dieAudios: ["re_zhangjiao"],
	},
};

export const skill = {
	//君张角
	jun_huanlei: {
		audio: "xinleiji",
		trigger: {
			player: ["judgeEnd", "useCardAfter", "respondAfter"],
		},
		disableReason: ["暴虐", "助祭", "弘仪", "孤影", "唤雷"],
		filter(event, player) {
			if (!game.hasPlayer(current => current !== player)) {
				return false;
			}
			if (event.name === "judge") {
				return !lib.skill.xinleiji_misa.disableReason.includes(event.judgestr);
			}
			return ["shan", "shandian"].includes(event.card.name);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					if (target.hasSkill("hongyan")) {
						return 1;
					}
					return get.damageEffect(target, player, player, "thunder");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const next = target.judge(card => {
				if (get.suit(card) === "spade") {
					return -4;
				}
				return -1;
			});
			const result = await next.forResult();
			if (result?.suit === "spade") {
				await target.damage(2, "thunder");
			} else if (target.countCards("h")) {
				await player.gainPlayerCard(target, "h", true);
			}
		},
		ai: {
			mingzhi: false,
			useShan: true,
			effect: {
				target_use(card, player, target, current) {
					if (
						get.tag(card, "respondShan") &&
						!player.hasSkillTag(
							"directHit_ai",
							true,
							{
								target: target,
								card: card,
							},
							true
						) &&
						game.hasPlayer(current => get.attitude(target, current) < 0 && get.damageEffect(current, target, target, "thunder") > 0)
					) {
						if (card.name === "sha") {
							if (!target.mayHaveShan(player, "use")) {
								return;
							}
						} else if (!target.mayHaveShan(player)) {
							return 1 - 0.1 * Math.min(5, target.countCards("hs"));
						}
						if (!target.hasSkillTag("rejudge")) {
							return [1, 1];
						}
						const pos = player.hasSkillTag("viewHandcard", null, target, true) ? "hes" : "e";
						if (target.hasCard(cardx => get.suit(cardx) === "spade", pos)) {
							return [1, 4];
						}
						if (pos === "e") {
							return [1, Math.min(4, 1 + 0.75 * Math.max(1, target.countCards("hs")))];
						}
						return [1, 1];
					}
				},
			},
		},
	},
	jun_xiandao: {
		audio: "xinguidao",
		mod: {
			aiOrder(player, card, num) {
				if (num > 0 && get.itemtype(card) === "card" && get.color(card) === "black" && get.type(card) === "equip") {
					num * 1.35;
				}
			},
			aiValue(player, card, num) {
				if (num > 0 && get.itemtype(card) === "card" && get.color(card) === "black") {
					return num * 1.15;
				}
			},
			aiUseful(player, card, num) {
				if (num > 0 && get.itemtype(card) === "card" && get.color(card) === "black") {
					return num * 1.35;
				}
			},
		},
		locked: false,
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("hes", { color: "black" }) > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", card => {
					const player = get.player();
					if (get.color(card) !== "black") {
						return false;
					}
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 !== "unchanged") {
						return mod2;
					}
					const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod !== "unchanged") {
						return mod;
					}
					return true;
				})
				.set("ai", card => {
					const trigger = get.event().getTrigger();
					const { player, judging } = get.event();
					const result = trigger.judge(card) - trigger.judge(judging);
					const attitude = get.attitude(player, trigger.player);
					if (attitude === 0 || result === 0) {
						if (trigger.player !== player) {
							return 0;
						}
						if (game.hasPlayer(current => get.attitude(player, current) < 0)) {
							const checkx = lib.skill.xinleiji.judgeCheck(card, true) - lib.skill.xinleiji.judgeCheck(judging);
							if (checkx > 0) {
								return checkx;
							}
						}
						return 0;
					}
					let val = get.value(card);
					if (get.subtype(card) === "equip2") {
						val /= 2;
					} else {
						val /= 7;
					}
					if (attitude === 0 || result === 0) {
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
				await player.draw("nodelay");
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
};

export const translate = {
	pe_jun_zhangjiao: "君张角",
	pe_jun_zhangjiao_prefix: "君",
	jun_huanlei: "唤雷",
	jun_huanlei_info: "当你使用或打出【闪】或【闪电】后，或你不因此技能进行的判定结算后，你可以令一名其他角色判定：若结果为♠，对其造成2点雷电伤害；否则获得其一张手牌。",
	jun_xiandao: "显道",
	jun_xiandao_info: "一名角色的判定牌生效前，你可以打出一张黑色牌替换之，然后摸一张牌。",
};

export const characterTitle = {
	pe_jun_zhangjiao: "天公策雷",
};

export const rank = "a";

export const rarity = "epic";
