import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	heqi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olqizhou", "olshanxi"],
	},
};

export const skill = {
	//新贺齐
	olqizhou: {
		audio: "qizhou",
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter", "phaseBefore"],
		},
		forced: true,
		onremove: true,
		filter(event, player) {
			if (event.name != "phase" && (event.name != "equip" || event.player != player)) {
				var evt = event.getl(player);
				if (!evt || !evt.es || !evt.es.length) {
					return false;
				}
			}
			var num = player.countMark("olqizhou");
			return lib.skill.olqizhou.getSuitNum(player) != num;
		},
		async content(event, trigger, player) {
			lib.skill.olqizhou.applyChange(player);
		},
		getSuitNum(player) {
			var suits = [],
				es = player.getCards("e");
			for (var i of es) {
				suits.add(get.suit(i, player));
			}
			return Math.min(4, suits.length);
		},
		applyChange(player) {
			player.removeAdditionalSkill("olqizhou");
			var num = lib.skill.olqizhou.getSuitNum(player);
			player.storage.olqizhou = num;
			if (num > 0) {
				player.addAdditionalSkill("olqizhou", lib.skill.olqizhou.derivation.slice(0, num));
			}
		},
		derivation: ["reduanbing", "reyingzi", "fenwei", "lanjiang"],
	},
	olshanxi: {
		audio: "shanxi",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				Array.from({ length: 5 })
					.map((_, i) => i + 1)
					.some(i => player.hasEmptySlot(i)) && game.hasPlayer(current => lib.skill.olshanxi.filterTarget(null, player, current))
			);
		},
		filterTarget(card, player, target) {
			return target != player && player.countCards("h") + target.countCards("h") > 0 && !player.inRangeOf(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const cards1 = player.getCards("h"),
				cards2 = target.getCards("h");
			const num = Array.from({ length: 5 })
				.map((_, i) => i + 1)
				.reduce((sum, i) => sum + player.countEmptySlot(i), 0);
			const dialog = ["闪袭：选择展示至多" + get.cnNumber(num) + "张牌"];
			if (cards1.length > 0) {
				dialog.push('<div class="text center">你的手牌</div>');
				dialog.push(cards1);
			}
			if (cards2.length > 0) {
				dialog.push('<div class="text center">' + get.translation(target) + "的手牌</div>");
				if (player.hasSkillTag("viewHandcard", null, target, true)) {
					dialog.push(cards2);
				} else {
					dialog.push([cards2.randomSort(), "blank"]);
				}
			}
			const result = await player
				.chooseButton(dialog, [1, num], true)
				.set("processAI", function () {
					const player = get.player(),
						target = get.event().getParent().target;
					const playerHs = player.getCards("h"),
						targetHs = target.getCards("h");
					const range = get.select(get.event().selectButton);
					const cards = [];
					let discard = false;
					//若能观看对方手牌，则优先选择对方的闪
					if (player.hasSkillTag("viewHandcard", null, target, true)) {
						let shan = targetHs.filter(card => get.name(card, target) === "shan");
						if (shan.length) {
							discard = true;
							shan = shan.randomGets(range[1]);
							targetHs.removeArray(shan);
							cards.addArray(shan);
						}
					}
					//否则选择自己的闪
					if (!discard) {
						let shan = playerHs.filter(card => get.name(card, player) === "shan").sort((a, b) => get.value(a) - get.value(b))[0];
						if (shan) {
							discard = true;
							cards.push(shan);
						}
					}
					//剩余数选择对方的牌
					if (cards.length < range[1]) {
						const rest = range[1] - cards.length;
						let num = Math.min(targetHs.length, rest);
						//若有展示闪、能全选择对方全部牌、对方没有有高价值装备，则留一个空位用于获得牌
						if (discard && num >= targetHs.length && !target.hasCards("e", card => get.value(card, target) > 5)) {
							num = targetHs.length - 1;
						}
						cards.addArray(targetHs.randomGets(num));
					}
					return {
						bool: true,
						links: cards,
					};
				})
				.forResult();
			let list1 = [],
				list2 = [];
			if (result.bool) {
				event.cards = result.links;
				const hs = player.getCards("h");
				for (const card of result.links) {
					if (hs.includes(card)) {
						list1.push(card);
					} else {
						list2.push(card);
					}
				}
				event.list1 = list1;
				event.list2 = list2;
				event.videoId = lib.status.videoId++;
				game.broadcastAll(
					function (player, target, list1, list2, id) {
						var dialog = ui.create.dialog(player + "对" + target + "发动了【闪袭】");
						dialog.videoId = id;
						if (list1.length > 0) {
							dialog.add('<div class="text center">' + player + "展示的牌</div>");
							dialog.add(list1);
						}
						if (list2.length > 0) {
							dialog.add('<div class="text center">' + target + "被展示的牌</div>");
							dialog.add(list2);
						}
					},
					get.translation(player),
					get.translation(target),
					list1,
					list2,
					event.videoId
				);
				await game.delay(4);
			} else {
				event.finish();
				return;
			}
			game.broadcastAll("closeDialog", event.videoId);
			list1 = event.list1.filter(card => get.name(card, player) == "shan");
			list2 = event.list2.filter(card => get.name(card, target) == "shan");
			if (list1.length && list2.length) {
				await game
					.loseAsync({
						lose_list: [
							[player, list1],
							[target, list2],
						],
						discarder: player,
					})
					.setContent("discardMultiple");
			} else if (list2.length) {
				await target.discard(list2);
			} else if (list1.length) {
				await player.discard(list1);
			} else {
				event.finish();
				return;
			}
			if (
				target.hasCard(function (card) {
					return !event.cards.includes(card) && lib.filter.canBeGained(card, player, target);
				}, "he")
			) {
				await player
					.gainPlayerCard(target, true, "he")
					.set("filterButton", function (button) {
						return !_status.event.cards.includes(button.link);
					})
					.set("cards", event.cards);
			}
		},
		ai: {
			order: 14,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
		},
	},
	qizhou: {
		trigger: { player: ["phaseBefore", "equipEnd", "loseEnd"] },
		forced: true,
		popup: false,
		derivation: ["mashu", "reyingzi", "reduanbing", "fenwei"],
		filter(event, player) {
			if (player.equiping) {
				return false;
			}
			var suits = [];
			var es = player.getCards("e");
			for (var i = 0; i < es.length; i++) {
				suits.add(get.suit(es[i]));
			}
			if (player.additionalSkills.qizhou) {
				return player.additionalSkills.qizhou.length != suits.length;
			} else {
				return suits.length > 0;
			}
		},
		async content(event, trigger, player) {
			const suits = [];
			const es = player.getCards("e");
			for (const card of es) {
				suits.add(get.suit(card));
			}
			player.removeAdditionalSkill("qizhou");
			switch (suits.length) {
				case 1:
					player.addAdditionalSkill("qizhou", ["mashu"]);
					break;
				case 2:
					player.addAdditionalSkill("qizhou", ["mashu", "reyingzi"]);
					break;
				case 3:
					player.addAdditionalSkill("qizhou", ["mashu", "reyingzi", "reduanbing"]);
					break;
				case 4:
					player.addAdditionalSkill("qizhou", ["mashu", "reyingzi", "reduanbing", "fenwei"]);
					break;
			}
		},
		ai: {
			threaten: 1.2,
		},
	},
	shanxi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: { color: "red", type: "basic" },
		filterTarget(card, player, target) {
			return target != player && target.countCards("he") && player.inRange(target);
		},
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.discardPlayerCard(target, true).forResult();
			if (result.bool) {
				if (get.name(result.cards[0], result.cards[0].original == "h" ? player : false) == "shan") {
					await player.viewHandcards(target);
				} else {
					await target.viewHandcards(player);
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	heqi: "贺齐",
	qizhou: "绮胄",
	qizhou_info: `锁定技，你根据装备区里牌的花色数获得以下技能：1种或以上：${get.poptip("mashu")}；2种或以上：${get.poptip("reyingzi")}；3种或以上：${get.poptip("reduanbing")}；4种：${get.poptip("fenwei")}。`,
	shanxi: "闪袭",
	shanxi_info: "出牌阶段限一次，你可以弃置一张红色基本牌，然后弃置攻击范围内的一名其他角色的一张牌。若弃置的牌是【闪】，你观看其手牌，若弃置的不是【闪】，其观看你的手牌。",
	olqizhou: "绮冑",
	olqizhou_info: `锁定技，每个回合开始前，或当你装备区内的牌发生变化后，你失去所有因此技能获得过的额外技能，然后根据你装备区内的花色数获得对应的技能。至少一种：${get.poptip("reduanbing")}、至少两种：${get.poptip("reyingzi")}、至少三种：${get.poptip("fenwei")}、至少四种：${get.poptip("lanjiang")}。`,
	olshanxi: "闪袭",
	olshanxi_info: "出牌阶段限一次。你可以选择一名攻击范围内不包含你的其他角色，展示你与其的至多X张手牌（X为你的空装备栏数）。若这些牌中有【闪】，则你弃置这些【闪】，然后获得对方的一张未展示的牌。",
	"#shanxi1": "敌援未到，需要速战速决！",
	"#shanxi2": "快马加鞭，赶在敌人戒备之前！",
	"#heqi:die": "别拿走……我的装备！",
};

export const characterTitle = {
	heqi: "马踏群峦",
};

export const characterIntro = {
	heqi: "早年在平定山越的战争中立有大功，又讨平叛乱无数，身经百战，所向披靡，深受孙权器重。后来在与魏国的多次边境争斗中也屡立战功，官至后将军，并领徐州牧。",
};

export const rank = "bm";

export const rarity = "rare";
