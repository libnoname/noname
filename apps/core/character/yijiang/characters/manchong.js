import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	manchong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["junxing", "yuce"],
	},
};

export const skill = {
	junxing: {
		enable: "phaseUse",
		audio: 2,
		usable: 1,
		filterCard: true,
		selectCard: [1, Infinity],
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		check(card) {
			if (ui.selected.cards.length) {
				return -1;
			}
			var val = get.value(card);
			if (get.type(card) == "basic") {
				return 8 - get.value(card);
			}
			return 5 - get.value(card);
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			const types = new Set(cards.map(card => get.type2(card, player)));
			const result = await target
				.chooseToDiscard({
					filterCard(card) {
						return !_status.event.types.has(get.type2(card));
					},
					ai(card) {
						if (_status.event.player.isTurnedOver()) {
							return -1;
						}
						return 8 - get.value(card);
					},
				})
				.set("types", types)
				.set("dialog", ["弃置一张与" + get.translation(player) + "弃置的牌类别均不同的牌，或将武将牌翻面", "hidden", cards])
				.forResult();
			if (!result.bool) {
				await target.turnOver();
				await target.draw(cards.length);
			}
		},
		ai: {
			order: 2,
			expose: 0.3,
			threaten: 1.8,
			result: {
				target(player, target) {
					if (target.hasSkillTag("noturn")) {
						return 0;
					}
					if (target.isTurnedOver()) {
						return 2;
					}
					return -1 / (target.countCards("h") + 1);
				},
			},
		},
	},
	yuce: {
		audio: 2,
		audioname: ["re_manchong"],
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					ai(card) {
						if (get.type(card) == "basic") {
							return 1;
						}
						return Math.abs(get.value(card)) + 1;
					},
				})
				.forResult();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const {
				cards: [card],
				targets,
			} = event;
			await player.showCards(card, get.translation(player) + "发动了【御策】");
			const type = get.type2(card);
			let result;
			if (targets?.length && targets[0]?.isIn()) {
				result = await targets[0]
					.chooseToDiscard({
						prompt: "弃置一张不为" + get.translation(type) + "牌的手牌或令" + get.translation(player) + "回复1点体力",
						filterCard(card) {
							return get.type(card, "trick") != _status.event.type;
						},
						ai(card) {
							if (get.recoverEffect(_status.event.getParent().player, _status.event.player, _status.event.player) < 0) {
								return 7 - get.value(card);
							}
							return 0;
						},
					})
					.set("type", type)
					.forResult();
			} else {
				result = { bool: false };
			}
			if (!result.bool) {
				await player.recover({ source: targets?.[0] });
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && target.countCards("h")) {
						return 0.8;
					}
				},
			},
		},
	},
};

export const translate = {
	manchong: "满宠",
	yuce: "御策",
	yuce_info: "当你受到伤害后，你可以展示一张手牌，并令伤害来源选择一项：弃置一张与此牌类型不同的手牌，或令你回复1点体力。",
	junxing: "峻刑",
	junxing_info: "出牌阶段限一次，你可以弃置至少一张手牌并选择一名其他角色，该角色需弃置一张与你弃置的牌类别均不同的手牌，否则其先将其武将牌翻面再摸X张牌（X为你以此法弃置的手牌数量）。",
	"#junxing1": "严刑峻法，以破奸诡之胆。",
	"#junxing2": "你招还是不招？",
	"#yuce1": "御敌之策，成竹于胸。",
	"#yuce2": "以缓制急，不战屈兵。",
	"#manchong:die": "援军为何迟迟未到……",
};

export const characterTitle = {
	manchong: "政法兵谋",
};

export const characterIntro = {
	manchong: "初在曹操手下任许县县令，掌管司法，以执法严格著称；转任汝南太守，开始参与军事，曾参与赤壁之战。后关羽围攻樊城，满宠协助曹仁守城，劝阻了弃城而逃的计划，成功坚持到援军到来。曹丕在位期间，满宠驻扎在新野，负责荆州侧的对吴作战。曹叡在位期间，满宠转任到扬州，接替曹休负责东侧对吴作战，屡有功劳。",
};

export const rank = "c";

export const rarity = "rare";
