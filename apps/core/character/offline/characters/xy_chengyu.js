import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_chengyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xy_liaofu", "xy_jinshou"],
	},
};

export const skill = {
	//程昱
	xy_liaofu: {
		enable: "phaseUse",
		trigger: { global: "useCard" },
		filterCard: (card, player, target) => {
			if (card.name !== "sha") {
				return false;
			}
			const cards = player.getExpansions("xy_liaofu");
			const natures = get.natureList(card);
			return cards.every(cardx => {
				const list = get.natureList(cardx);
				return list.length !== natures.length || !natures.containsAll(...list);
			});
		},
		position: "he",
		selectCard: 1,
		lose: false,
		discard: false,
		marktext: "伏",
		intro: {
			mark(dialog, storage, player) {
				const cards = player.getExpansions("xy_liaofu");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return `共有${get.cnNumber(cards.length)}张牌`;
				}
			},
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		filter(event, player) {
			if (event.name === "useCard") {
				if (player === _status.currentPhase || player === event.player || event.card.name !== "sha") {
					return false;
				}
				const natures = get.natureList(event.card);
				const cards = player.getExpansions("xy_liaofu");
				if (!cards.length) {
					return false;
				}
				return cards.some(cardx => {
					const list = get.natureList(cardx);
					return list.length === natures.length && natures.containsAll(...list);
				});
			}
			return !player.hasSkill("xy_liaofu_used") && player.countCards("he", card => get.info("xy_liaofu").filterCard(card, player));
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseCardButton(`###${get.prompt(event.skill, trigger.player)}###弃置一张同属性杀并对其造成1点同属性伤害`, player.getExpansions(event.skill))
				.set("ai", button => {
					const player = get.player();
					const target = get.event().getTrigger().player;
					const natures = get.natureList(button.link).join(lib.natureSeparator);
					return get.damageEffect(target, player, player, natures);
				})
				.set("filterButton", button => {
					const event = get.event().getTrigger();
					const list = get.natureList(event.card);
					const natures = get.natureList(button.link);
					return list.length === natures.length && list.containsAll(...natures);
				})
				.forResult();
			if (result?.bool) {
				event.result = {
					bool: true,
					targets: [trigger.player],
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const { cards, name, cost_data } = event;
			if (cost_data?.length > 0) {
				await player.loseToDiscardpile(cost_data);
				await trigger.player.damage(1, get.natureList(cost_data[0]).join(lib.natureSeparator));
			} else {
				player.addTempSkill("xy_liaofu_used", { global: "phaseChange" });
				const next = player.addToExpansion(cards, player, "giveAuto");
				next.gaintag.add(name);
				await next;
			}
		},
		ai: {
			order: 10,
			result: {
				player: 1,
				target: 1,
			},
			fireAttack: true,
			skillTagFilter: (player, tag) => player.getExpansions("xy_liaofu").length > 0,
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
	xy_jinshou: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.getGlobalHistory("changeHp", evt => evt.player === player && evt.changedHp !== 0).length === 0;
		},
		check(event, player) {
			const cards = player.getCards("h");
			const num = cards.reduce((num, card) => {
				if (get.name(card) === "tao") {
					return (num += 2);
				}
				{
					return (num += 1);
				}
			}, 0);
			return num < player.getHandcardLimit();
		},
		prompt2: "是否弃置所有手牌并且直到你的下回合开始，其他角色不能对你使用单目标伤害牌",
		async content(event, trigger, player) {
			player.discard(player.getDiscardableCards(player, "h"));
			player.loseHp();
			player.addTempSkill("xy_jinshou_effect", { player: "phaseBegin" });
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				marktext: "烬守",
				intro: { content: "其他角色不能对你使用单目标伤害牌" },
				mod: {
					targetEnabled(card, player, target) {
						if (get.info(card).selectTarget === 1 && get.is.damageCard(card)) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	xy_chengyu_prefix: "徐兖",
	xy_chengyu: "徐兖程昱",
	xy_liaofu: "燎伏",
	xy_liaofu_info: "每回合限一次，出牌阶段，你可以将一张与“燎伏”牌属性均不同的【杀】置于武将牌上；其他角色于你回合外使用【杀】时，你可以移去一张与此【杀】属性相同的“燎伏”牌并对其造成1点对应属性的伤害。",
	xy_jinshou: "烬守",
	xy_jinshou_info: "结束阶段，若你本回合体力值未发生过变化，你可以弃置所有手牌并失去1点体力，若如此做，直到你的下个回合开始，其他角色不能对你使用仅指定一名角色的伤害牌。",
};

export const characterTitle = {
	xy_chengyu: "腹蕴千军",
};

export const rank = "c";

export const rarity = "rare";
