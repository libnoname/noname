import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_taoqian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olzongluan", "olwenren", "olzhaohuo"],
	},
};

export const skill = {
	//OL陶谦
	olzongluan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(t => t.hasUseTarget(new lib.element.VCard({ name: "sha", storage: { olzongluan: true }, isCard: true })));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.hasUseTarget(new lib.element.VCard({ name: "sha", storage: { olzongluan: true }, isCard: true }));
				})
				.set("ai", target => {
					const player = get.player(),
						card = new lib.element.VCard({ name: "sha", storage: { olzongluan: true }, isCard: true });
					let targets = game.filterPlayer(current => {
						if (!target.canUse(card, current)) {
							return false;
						}
						return get.effect(current, card, target, player) > 0;
					});
					if (!targets.length) {
						return 0;
					}
					if (targets.some(current => get.effect(current, card, target, target) > 0)) {
						targets = targets.filter(current => get.effect(current, card, target, target) > 0);
					} else {
						targets = [targets.sort((a, b) => get.effect(b, card, target, target) - get.effect(a, card, target, target))[0]];
					}
					return targets.reduce((sum, current) => sum + get.effect(current, card, target, player), 0);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const next = target.chooseUseTarget(new lib.element.VCard({ name: "sha", storage: { olzongluan: true }, isCard: true }), true, false).set("selectTarget", [1, Infinity]);
			await next;
			const num = game.countPlayer2(current => current.hasHistory("damage", evt => evt.getParent(3) == next), true);
			if (num > 0) {
				await player.chooseToDiscard(num, true, "he", "allowChooseAll");
			}
		},
		init(player, skill) {
			game.addGlobalSkill(`${skill}_effect`);
		},
		subSkill: {
			effect: {
				mod: {
					playerEnabled(card, player, target) {
						if (card.storage?.olzongluan && !player.inRange(target)) {
							return false;
						}
					},
				},
			},
		},
	},
	olzhaohuo: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (event.player == player || player != _status.currentPhase || !event.player.isIn()) {
				return false;
			}
			return event.player.getHistory("damage").indexOf(event) === 0 && event.player.countCards("h");
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill("olzhaohuo_tag");
			const next = trigger.player.chooseToGive(player, true, "h");
			next.gaintag.add("olzhaohuo_tag");
			await next;
		},
		subSkill: {
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					cardEnabled2(card) {
						if ([card].concat(card.cards || []).some(c => get.itemtype(c) === "card" && c.hasGaintag("olzhaohuo_tag"))) {
							return false;
						}
					},
					ignoredHandcard(card) {
						if (card.hasGaintag("olzhaohuo_tag")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("olzhaohuo_tag")) {
							return false;
						}
					},
				},
			},
		},
	},
	olwenren: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget: [1, Infinity],
		async content(event, trigger, player) {
			const { target } = event;
			const num = !target.countCards("h") + (target.countCards("h") <= player.countCards("h"));
			if (num) {
				await target.draw(num);
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return !target.countCards("h") || target.countCards("h") <= player.countCards("h") ? 1 : 0;
				},
			},
		},
	},
};

export const translate = {
	ol_taoqian: "OL陶谦",
	ol_taoqian_prefix: "OL",
	olzongluan: "纵乱",
	olzongluan_info: "准备阶段，你可以选择一名角色，其视为使用一张可以指定攻击范围内任意名角色的【杀】，然后你弃置X张牌（X为以此法受到伤害的角色数）。",
	olzhaohuo: "招祸",
	olzhaohuo_info: "锁定技，其他角色于你的回合内首次受到伤害后，其须交给你一张手牌，你本回合不能使用或打出这些牌，且这些牌本回合不计入手牌上限。",
	olwenren: "温仁",
	olwenren_info: "出牌阶段限一次，你可以选择任意名角色，其每满足一项便摸一张牌：1.没有手牌；2.手牌数小于等于你。",
	"#olzongluan1": "曹家车骑入徐，沿途卫所当便宜行事。",
	"#olzongluan2": "张闿何在，速去将曹老太爷礼送出境。",
	"#olwenren1": "徐州地方千里，足壮玄德羽翼。",
	"#olwenren2": "自古举贤以仁，玄德当仁不让。",
	"#olzhaohuo1": "曹军如狼似虎，我徐州百姓何辜！",
	"#olzhaohuo2": "这是那张闿所为，与我陶谦有何干系！",
	"#ol_taoqian:die": "玄德，徐州就交给你了。",
};

export const characterTitle = {
	ol_taoqian: "恭谦忍顺",
};

export const rank = "b";

export const rarity = "rare";
