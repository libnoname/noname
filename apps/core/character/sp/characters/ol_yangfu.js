import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yangfu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olpingzhong", "olsuyi"],
	},
};

export const skill = {
	//OL杨阜
	olpingzhong: {
		group: "olpingzhong_add",
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw(game.countPlayer(c => !c.countCards("h")) + 1);
		},
		subSkill: {
			add: {
				audio: "olpingzhong",
				trigger: {
					player: "useCard2",
				},
				locked: true,
				filter(event, player) {
					if (player.countUsed(null, true) > game.countPlayer(c => !c.countCards("h")) + 1 || !["trick", "basic"].includes(get.type(event.card))) {
						return false;
					}
					const info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						return game.hasPlayer(target => !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target));
					}
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(
							get.prompt2("olpingzhong"),
							(card, player, target) => {
								const trigger = get.event().getTrigger();
								if (trigger.targets.includes(target)) {
									return false;
								}
								return lib.filter.targetEnabled2(trigger.card, get.player(), target) && lib.filter.targetInRange(trigger.card, get.player(), target);
							},
							[1, game.countPlayer(c => !c.countCards("h")) + 1]
						)
						.set("ai", target => {
							const trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, trigger.player, get.player());
						})
						.forResult();
				},
				async content(event, trigger, player) {
					trigger.targets.addArray(event.targets);
					game.log(event.targets, "成为了", trigger.card, "的额外目标");
				},
			},
		},
	},
	olsuyi: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = get.cardPile(card => get.type(card) === "equip" && target.hasUseTarget(card));
			if (!card) {
				target.chat("孩子们，牌堆没有可以用的装备牌了");
			} else {
				target.$gain2(card);
				await target.chooseUseTarget(card, true);
			}
			if (target.isIn() && player.canUse("sha", target, false, false)) {
				await player.useCard({ name: "sha", isCard: true }, target, false);
			}
		},
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				target(player, target) {
					if (get.effect(target, { name: "sha", isCard: true }, player, player)) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ol_yangfu: "OL杨阜",
	ol_yangfu_prefix: "OL",
	olpingzhong: "屏忠",
	olpingzhong_info: "锁定技，你每回合使用的前X张牌能多指定X个目标。你受到伤害后，你摸X张牌（X为场上没有手牌的角色数+1）。",
	olsuyi: "肃衣",
	olsuyi_info: "出牌阶段限一次，你可以令一名其他角色随机使用牌堆中一张装备牌，然后视为对其使用一张【杀】。",
	"#olpingzhong1": "陛下奉武皇大业，守文帝元绪，宜思齐圣贤。",
	"#olpingzhong2": "超有信、布之勇，西州畏之，不可不防。",
	"#olsuyi1": "陛下着绣帽、被缥绫，此何法服也？",
	"#olsuyi2": "臣闻明主在上，群下尽辞，善求非索谏。",
	"#ol_yangfu:die": "此生持节，未辱清白之身。",
};

export const characterTitle = {
	ol_yangfu: "匪拯之正",
};

export const rank = "b";

export const rarity = "rare";
