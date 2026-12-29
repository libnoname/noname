import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhanghu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["cuijian", "zhtongyuan"],
	},
};

export const skill = {
	cuijian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.cuijian.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			let num;

			// step 0
			const hs = target.getCards("h", "shan");
			if (hs.length) {
				hs.addArray(target.getCards("he", card => get.subtype(card) == "equip2"));
				await player.gain(hs, target, "give", "bySelf");
				if (player.hasMark("zhtongyuan_basic")) {
					return;
				} else {
					num = hs.length;
					event.num = num;
				}
			} else {
				if (player.hasMark("zhtongyuan_trick")) {
					await player.draw(2);
				}
				return;
			}
			// step 1
			const hs2 = player.getCards("he");
			if (!hs2.length || !target.isIn()) {
				return;
			} else if (hs2.length <= num) {
				result = { bool: true, cards: hs2 };
			} else {
				result = await player.chooseCard("he", true, "选择交给" + get.translation(target) + get.cnNumber(num) + "张牌", num).forResult();
			}
			// step 2
			if (result.bool && result.cards && result.cards.length) {
				await player.give(result.cards, target);
			}
		},
		ai: {
			order: 4,
			result: {
				player(player, target) {
					if (!target.countCards("h", "shan")) {
						return player.hasMark("zhtongyuan_trick") ? 2 : 0;
					}
					return 0;
				},
				target(player, target) {
					if (target.countCards("h", "shan")) {
						var num = -target.countCards("h") / 2;
						var card = target.getEquip(2);
						if (card) {
							num -= get.value(card, target) / 2;
						}
						return num;
					}
					return -0.01;
				},
			},
		},
	},
	tongyuan: { audio: 2 },
	zhtongyuan: {
		audio: "tongyuan",
		trigger: { player: ["useCardAfter", "respondAfter"] },
		forced: true,
		filter(event, player) {
			var type = get.type2(event.card, false);
			return (type == "basic" || type == "trick") && get.color(event.card, false) == "red" && !player.hasMark("zhtongyuan_" + type);
		},
		async content(event, trigger, player) {
			var type = get.type2(trigger.card, false);
			if (!player.hasMark("zhtongyuan_" + type)) {
				player.addMark("zhtongyuan_" + type, 1, false);
				game.log(player, "修改了技能", "#g【摧坚】");
			}
		},
		group: ["zhtongyuan_basic", "zhtongyuan_trick"],
		subSkill: {
			basic: {
				trigger: { player: "useCard2" },
				direct: true,
				locked: true,
				filter(event, player) {
					if (!player.hasMark("zhtongyuan_basic") || !player.hasMark("zhtongyuan_trick")) {
						return false;
					}
					var card = event.card;
					if (get.color(card, false) != "red" || get.type(card, null, false) != "basic") {
						return false;
					}
					var info = get.info(card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(function (current) {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					let result;
					const prompt2 = "为" + get.translation(trigger.card) + "增加一个目标";
					result = await player
						.chooseTarget(get.prompt("zhtongyuan"), (card, currentPlayer, target) => {
							return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, currentPlayer, target);
						})
						.set("prompt2", prompt2)
						.set("ai", target => get.effect(target, trigger.card, player, player))
						.set("card", trigger.card)
						.set("targets", trigger.targets)
						.forResult();
					if (!result.bool) {
						return;
					}
					if (!event.isMine() && !event.isOnline()) {
						game.delayx();
					}
					event.targets = result.targets;
					if (event.targets) {
						player.logSkill("zhtongyuan", event.targets);
						trigger.targets.addArray(event.targets);
					}
				},
			},
			trick: {
				audio: "zhtongyuan",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					if (!player.hasMark("zhtongyuan_basic") || !player.hasMark("zhtongyuan_trick")) {
						return false;
					}
					var card = event.card;
					return get.color(card, false) == "red" && get.type(card, null, false) == "trick";
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer());
					game.log(trigger.card, "不可被响应");
				},
			},
		},
		ai: {
			combo: "zhtongyuan",
		},
	},
};

export const translate = {
	zhanghu: "张虎",
	cuijian: "摧坚",
	cuijian_info: "出牌阶段限一次，你可以选择一名有手牌的其他角色。若其手牌中有【闪】，则其将所有【闪】和防具牌交给你，然后你交给其等量的牌。",
	zhtongyuan: "同援",
	zhtongyuan_info: `锁定技。①当你使用红色锦囊牌后，你于${get.poptip("cuijian")}后增加“若其手牌中没有【闪】，则你摸两张牌”；②当你使用或打出红色基本牌后，你删除${get.poptip("cuijian")}中的“，然后你交给其等量的牌”。③当你使用红色的普通锦囊牌/基本牌时，若你已发动过〖摧坚①〗和〖摧坚②〗，则此牌不可被响应/可额外增加一个目标。`,
	"#cuijian1": "所当皆披靡，破坚若无人！",
	"#cuijian2": "一枪定顽敌，一骑破坚城！",
	"#tongyuan1": "乐将军何在？随我共援上方谷！",
	"#tongyuan2": "袍泽有难，岂有坐视之理？",
	"#zhanghu:die": "虎父威犹在，犬子叹奈何……",
};

export const dynamicTranslate = {
	cuijian(player) {
		return "出牌阶段限一次，你可以选择一名有手牌的其他角色。若其手牌中有【闪】，则其将所有【闪】和防具牌交给你" + (player.hasMark("zhtongyuan_basic") ? "" : "，然后你交给其等量的牌") + "。" + (player.hasMark("zhtongyuan_trick") ? "若其手牌中没有【闪】，则你摸两张牌。" : "");
	},
};

export const characterTitle = {
	zhanghu: "晋阳侯",
};

export const characterIntro = {
	zhanghu: "张虎，生卒年不详，雁门马邑(今山西朔城区大夫庄)人。张辽之子，三国时期曹魏武将。官至偏将军，封晋阳侯，有一子张统。",
};

export const rank = "bp";

export const rarity = "epic";
