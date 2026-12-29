import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["chanhui", "jiaojin"],
	},
};

export const skill = {
	jiaojin: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) > 0 && event.source && event.source.hasSex("male");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: "骄矜：是否弃置一张装备牌令伤害-1？",
					filterCard(card, player) {
						return get.type(card) === "equip";
					},
					position: "he",
					ai(card) {
						const event = get.event();
						const player = event.player;
						if (player.hp === 1 || event.getTrigger().num > 1) {
							return 9 - get.value(card);
						}
						if (player.hp === 2) {
							return 8 - get.value(card);
						}
						return 7 - get.value(card);
					},
				})
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
			--trigger.num;
		},
	},
	chanhui: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			if (player.hasSkill("chanhui2")) {
				return false;
			}
			if (event.targets.length > 1) {
				return false;
			}
			var card = event.card;
			if (card.name == "sha") {
				return true;
			}
			if (get.color(card) == "black" && get.type(card) == "trick") {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("chanhui"),
					filterTarget(card, player, target) {
						if (player === target) {
							return false;
						}
						const evt = _status.event.getTrigger();
						return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
					},
					ai(target) {
						const event = get.event();
						const trigger = event.getTrigger();
						const player = get.player();
						return get.effect(target, trigger.card, player, player) + 0.01;
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill("chanhui2");
			const result = await target
				.chooseCard({
					prompt: `交给${get.translation(player)}一张手牌，或成为${get.translation(trigger.card)}的额外目标`,
					ai(card) {
						return 5 - get.value(card);
					},
				})
				.forResult();
			if (result.bool) {
				await target.give(result.cards, player);
				trigger.untrigger();
				trigger.getParent().player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
			} else {
				game.log(target, "成为了", trigger.card, "的额外目标");
				trigger.getParent().targets.push(target);
			}
		},
	},
	rechanhui: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length > 1) {
				return false;
			}
			var card = event.card;
			if (card.name == "sha" || get.type(card) == "trick") {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("rechanhui"),
					filterTarget(card, player, target) {
						if (player === target) {
							return false;
						}
						const trigger = get.event();
						return player.canUse(trigger.card, target, false) && !trigger.targets.includes(target);
					},
					ai(target) {
						const trigger = get.event().getTrigger();
						const player = get.player();
						return get.effect(target, trigger.card, player, player) + 0.01;
					},
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.chooseCard({
					prompt: `交给${get.translation(player)}一张牌，或成为${get.translation(trigger.card)}的额外目标`,
					position: "he",
					ai(card) {
						return 5 - get.value(card);
					},
				})
				.forResult();

			if (result.bool) {
				await target.give(result.cards, player);
				trigger.untrigger();
				trigger.getParent().player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
				return;
			}
			game.log(target, "成为了", trigger.card, "的额外目标");
			trigger.getParent().targets.push(target);
			player.tempBanSkill("rechanhui");
		},
	},
	rejiaojin: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return (event.card.name === "sha" || get.type(event.card) === "trick") && event.player !== player && player.hasCard(card => _status.connectMode || get.type(card) == "equip", "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: "骄矜：是否弃置一张装备牌令" + get.translation(trigger.card) + "对你无效？",
					filterCard(card) {
						return get.type(card) === "equip";
					},
					position: "he",
					ai(card) {
						const { goon2, val } = get.event();
						if (goon2) {
							return 3 + val - get.value(card);
						}
						return 0;
					},
				})
				.set("val", get.value(trigger.cards.filterInD()))
				.set("goon2", get.effect(player, trigger.card, trigger.player, player) < 0)
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
			const cards = trigger.cards.filterInD();
			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
					log: true,
				});
			}
			trigger.excluded.push(player);
			if (trigger.player.hasSex("female")) {
				player.tempBanSkill("rejiaojin");
			}
		},
	},
	chanhui2: {},
};

export const translate = {
	sunluban: "孙鲁班",
	chanhui: "谮毁",
	chanhui_info: "出牌阶段限一次，当你使用【杀】或黑色普通锦囊牌指定唯一目标时，你可令可以成为此牌目标的另一名其他角色选择一项：交给你一张牌并成为此牌的使用者；或成为此牌的额外目标。",
	rechanhui: "谮毁",
	rechanhui_info: `当你使用【杀】或普通锦囊牌指定唯一目标时，你可令可以成为此牌目标（无距离限制）的另一名其他角色选择一项：交给你一张牌并成为此牌的使用者；或成为此牌的额外目标且你本回合内不能再发动此技能。`,
	jiaojin: "骄矜",
	jiaojin_info: "当你受到男性角色造成的伤害时，你可以弃置一张装备牌，令此伤害-1。",
	rejiaojin: "骄矜",
	rejiaojin_info: `当你成为其他角色使用【杀】或普通锦囊牌的目标后，你可以弃置一张装备牌，令此牌对你无效并获得此牌对应的所有实体牌。若此牌的使用者为女性角色，则你令此技能失效直到回合结束。`,
	"#chanhui1": "你也休想置身事外！",
	"#chanhui2": "你可别不识抬举！",
	"#jiaojin1": "就凭你，还想算计于我？",
	"#jiaojin2": "是谁借给你的胆子？",
	"#sunluban:die": "本公主，何罪之有？",
};

export const characterTitle = {
	sunluban: "为虎作伥",
};

export const characterIntro = {
	sunluban: "孙权之女。孙鲁班与孙权二子孙和不睦。孙权长子孙登死后，孙和被立为太子。孙鲁班向孙权进谗言废孙和太子之位，孙和被废后忧愤而死。",
};

export const rank = "c";

export const rarity = "junk";
