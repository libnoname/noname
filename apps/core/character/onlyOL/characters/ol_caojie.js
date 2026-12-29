import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caojie: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olshouxi", "olhuimin"],
	},
};

export const skill = {
	//界曹节
	olshouxi: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return get.is.damageCard(event.card) && player.hasDiscardableCards(player, "h", card => get.is.damageCard(card));
		},
		async cost(event, trigger, player) {
			const { player: source, card } = trigger;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill, source),
					selectCard: [1, Infinity],
					position: "h",
					chooseonly: true,
					complexCard: true,
					filterCard(card) {
						if (!ui.selected.cards?.length) {
							return get.is.damageCard(card);
						}
						return true;
					},
					filterOk() {
						return ui.selected.cards.some(card => get.is.damageCard(card));
					},
					ai(card) {
						const { sourcex, cardx, player } = get.event();
						if (get.effect(player, cardx, sourcex, player) >= 0 || get.damageEffect(sourcex, player, player) <= 0) {
							return 0;
						}
						return 7 - get.value(card);
					},
				})
				.set("sourcex", source)
				.set("cardx", card)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.modedDiscard(cards);
			await target.damage();
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt.card == trigger.card)
				.step(async (event, trigger, player) => {
					if (!player.hasHistory("damage", evt => evt.card == trigger.card)) {
						await player.drawTo(player.getHandcardLimit());
					}
				});
		},
	},
	olhuimin: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => get.info("olhuimin").filterTarget(void 0, player, target));
		},
		selectTarget: [1, Infinity],
		filterTarget(card, player, target) {
			return target.countCards("h") <= target.getHp();
		},
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			await game.asyncDraw(targets.sortBySeat());
			//const num = targets.filter(target => target.countCards("h") > target.getHp()).length;
			const num = targets.length;
			if (num > 0) {
				player.addTempSkill(`${event.name}_effect`, { player: "phaseBeforeStart" });
				player.addMark(`${event.name}_effect`, num, false);
			}
		},
		ai: {
			order: 3,
			result: {
				target: 1,
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "手牌上限+#",
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olhuimin_effect");
					},
				},
			},
		},
	},
};

export const translate = {
	ol_caojie: "OL界曹节",
	ol_caojie_prefix: "OL界",
	olshouxi: "守玺",
	olshouxi_info: "每回合限一次，当你成为伤害牌的目标后，你可弃置包含伤害牌的任意手牌，对使用者造成1点伤害。然后若此牌未对你造成伤害，你摸牌至手牌上限。",
	olhuimin: "惠民",
	olhuimin_info: "出牌阶段限一次，你可令任意手牌数小于等于体力值的角色摸一张牌，然后你的手牌上限+X至你的下个回合开始（X为这些角色数）。",
	"#olshouxi1": "皇天在上，必不佑尔佞臣贼子。",
	"#olshouxi2": "昔父执鞭以安天下，今兄何功得御九州？",
	"#olhuimin1": "百姓饥馑，吾岂安心见之？",
	"#olhuimin2": "汉泽惠布，分赈仓廪以济民乏。",
	"#ol_caojie:die": "父子溘然，此为天罚！",
};

export const characterTitle = {
	ol_caojie: "明殿掷玺",
};

export const rank = "bm";

export const rarity = "rare";
