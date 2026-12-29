import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_qinghegongzhu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dczhangji", "dczengou"],
		names: "曹|null",
	},
};

export const skill = {
	//清河公主
	dczhangji: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			if (!event.targets || event.targets.length <= 1) {
				return false;
			}
			if (event.targets.length !== event.getParent().triggeredTargets4.length) {
				return false;
			}
			return event.targets.includes(player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const evtx = trigger.getParent();
			trigger.targets = [player, ...trigger.targets.remove(player)];
			evtx.targets = [player, ...evtx.targets.remove(player)];
			evtx.triggeredTargets4 = [player, ...evtx.triggeredTargets4.remove(player)];
			await player.draw(evtx.targets.length - 1);
		},
	},
	dczengou: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.maxHp > 0 && player.countCards("he") > 0;
		},
		filterCard: true,
		selectCard: () => [1, _status.event.player.maxHp],
		position: "he",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		usable: 1,
		check(card) {
			if (card.name === "tao" || card.name === "jiu") {
				return 0;
			}
			return 1 / (get.value(card) || 0.5);
		},
		async content(event, trigger, player) {
			const next = player.give(event.cards, event.target);
			next.gaintag.add("dczengou_debuff");
			await next;
			await player.draw(event.cards.length);
			event.target.addSkill("dczengou_debuff");
		},
		ai: {
			order: 10,
			result: { target: -1 },
		},
		subSkill: {
			debuff: {
				charlotte: true,
				mark: true,
				intro: {
					content: "下次体力值增加或使用牌结算完毕后展示所有手牌，然后失去手牌中“谮构”牌数的体力值",
				},
				trigger: { player: ["changeHp", "useCardAfter"] },
				filter(event, player) {
					return event.name === "useCard" || event.changedHp > 0;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					await player.showHandcards();
					const cards = player.getCards("h", card => card.hasGaintag(event.name));
					player.removeSkill(event.name);
					if (cards.length) {
						await player.loseHp(cards.length);
					}
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					aiValue(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dczengou_debuff")) {
							return -1;
						}
					},
					aiUseful() {
						return lib.skill.dczengou.subSkill.debuff.mod.aiValue.apply(this, arguments);
					},
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dczengou_debuff")) {
							const cards = player.getCards("h", card => card.hasGaintag("dczengou_debuff"));
							if (cards.length === 1) {
								return num + 10;
							}
							return 0;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	dc_qinghegongzhu: "新杀清河公主",
	dc_qinghegongzhu_prefix: "新杀",
	dczhangji: "长姬",
	dczhangji_info: "锁定技，一名角色使用牌指定最后一个目标后，若此牌目标数大于1且你是此牌目标之一，则你先结算此牌的效果，然后你摸X张牌（X为此牌的其他目标数）。",
	dczengou: "谮构",
	dczengou_info: "出牌阶段限一次，你可以将至多体力上限张牌称为“谮构”交给一名其他角色并摸等量张牌。若如此做，其下次体力值增加或使用牌结算完毕后，其展示所有手牌，然后失去Y点体力（Y为其手牌中的“谮构”牌数）并移除“谮构”牌的标记。",
	"#dczhangji1": "功赏过惩，此魏武所教我者。",
	"#dczhangji2": "长公主之言，谁敢不从？",
	"#dczengou1": "既已同床异梦，休怪妾身无情。",
	"#dczengou2": "我所恨者，唯夏侯子林一人耳。",
	"#dc_qinghegongzhu:die": "夏侯楙，不能和好，为何不和离？",
};

export const characterTitle = {
	dc_qinghegongzhu: "大魏长公主",
};

export const rank = "b";

export const rarity = "epic";
