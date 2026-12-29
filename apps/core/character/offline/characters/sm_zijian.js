import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_zijian: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["sm_zixin", "sm_zhiyin", "zijian_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_zixin: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player === _status.currentPhase) {
				return false;
			}
			const cards = event.getg(player);
			const hs = player.getCards("h");
			return cards?.length && cards.some(card => hs.includes(card) && player.hasUseTarget(card));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					filterCard: card => get.event().cardx.includes(card),
					ai: card => get.player().getUseValue(card),
				})
				.set(
					"cardx",
					trigger.getg(player).filter(card => player.hasUseTarget(card))
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const [card] = event.cards;
			await player.showCards(event.cards);
			if (player.hasUseTarget(card) && player.getCards("h").includes(card)) {
				await player.chooseUseTarget({
					card,
					forced: true,
					addCount: false,
				});
			}
		},
	},
	sm_zhiyin: {
		audio: 2,
		trigger: {
			global: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.hasMark("zijian_jipao");
		},
		async cost(event, trigger, player) {
			const list = lib.suit.map(suit => ["", "", `lukai_${suit}`]);
			const result = await player
				.chooseButton({
					createDialog: [get.prompt(event.skill, trigger.player), [list, "vcard"]],
					selectButton: [1, 4],
					ai: button => {
						const { player, att } = get.event();
						if (att <= 0) {
							return 0;
						}
						return Math.random() > 0.3;
					},
				})
				.set("att", get.attitude(player, trigger.player))
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					targets: [trigger.player],
					cost_data: result.links.map(info => info[2].slice(6)),
				};
			}
		},
		async content(event, trigger, player) {
			const {
				name,
				targets: [target],
				cost_data: suits,
			} = event;
			player.removeMark("zijian_jipao", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
			game.log(player, "声明的花色：", suits);
			player.addTip(name, `知音${suits.map(suit => get.translation(suit)).join("")}`);
			player
				.when({
					global: "phaseEnd",
				})
				.filter(evt => evt === trigger.getParent())
				.step(async (event, trigger, player) => {
					player.removeTip(name);
					const used = game
						.getGlobalHistory("useCard")
						.map(card => get.suit(card))
						.toUniqued();
					const num1 = suits.filter(suit => used.includes(suit)).length;
					const num2 = suits.length - num1;
					if (num1 > 0) {
						await game.asyncDraw([player, target], num1);
					}
					if (num2 > 0) {
						await player.loseHp(num2);
					}
				});
		},
	},
	zijian_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·子建",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("zijian_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_zijian: "紫骍·子建",
	sm_zixin: "资馨",
	sm_zixin_info: "你于回合外获得牌后，可以展示并使用其中一张牌。",
	sm_zhiyin: "知音",
	sm_zhiyin_info: "一名角色的准备阶段，你可消耗1点速度并声明至多四种花色。若如此做，此回合结束时，每有一种被声明的花色：被使用过，你与当前回合角色各摸一张牌；未被使用，你失去1点体力。",
	zijian_jipao_append: "<span style='font-family: yuanli'>风的气息，today，似乎孕育着一首绝句。</span>",
};

export const characterTitle = {
	sm_zijian: "赛马娘",
};

export const characterIntro = {
	sm_zijian: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
