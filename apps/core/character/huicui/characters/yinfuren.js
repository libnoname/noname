import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yinfuren: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcyingyu", "dcyongbi"],
		names: "尹|null",
	},
};

export const skill = {
	//尹夫人
	dcyingyu: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		direct: true,
		filter(event, player) {
			if (event.name == "phaseJieshu" && !player.storage.dcyingyu) {
				return false;
			}
			return (
				game.countPlayer(function (current) {
					return current.countCards("h") > 0;
				}) > 1
			);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(2, get.prompt("dcyingyu"), "展示两名角色的各一张手牌。若这两张牌花色不同，则你可以令其中一名角色获得另一名角色的展示牌。", function (card, player, target) {
					return target.countCards("h") > 0;
				})
				.set("ai", function (target) {
					let currentPlayer = _status.event.player;
					if (!ui.selected.targets.length) {
						return get.attitude(currentPlayer, target);
					}
					return 1 - get.attitude(currentPlayer, target);
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const targets = result.targets.sortBySeat();
			const cards = [];
			player.logSkill("dcyingyu", targets);

			let cardResult = await player.choosePlayerCard(targets[0], true, "h").forResult();
			let card = cardResult.cards[0];
			player.line(targets[0]);
			await player.showCards(card, get.translation(player) + "对" + get.translation(targets[0]) + "发动了【媵予】");
			cards.push(card);

			cardResult = await player.choosePlayerCard(targets[1], true, "h").forResult();
			card = cardResult.cards[0];
			player.line(targets[1]);
			await player.showCards(card, get.translation(player) + "对" + get.translation(targets[1]) + "发动了【媵予】");
			cards.push(card);
			if (get.suit(cards[0], targets[0]) == get.suit(cards[1], targets[1])) {
				return;
			}

			const str1 = get.translation(targets[0]),
				str2 = get.translation(targets[1]);
			const controlResult = await player
				.chooseControl("cancel2")
				.set("choiceList", ["令" + str1 + "获得" + str2 + "的" + get.translation(cards[1]), "令" + str2 + "获得" + str1 + "的" + get.translation(cards[0])])
				.set("goon", get.attitude(player, targets[0]) > 0 ? 0 : 1)
				.set("ai", () => _status.event.goon)
				.forResult();
			if (controlResult.control != "cancel2") {
				const i = controlResult.index;
				await targets[1 - i].give(cards[1 - i], targets[i], "give");
			}
		},
		onremove: true,
	},
	dcyongbi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(current => lib.skill.dcyongbi.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target != player && target.hasSex("male");
		},
		selectCard: -1,
		filterCard: true,
		position: "h",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			player.awakenSkill(event.name);
			await player.showCards(cards, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
			if (player.hasSkill("dcyingyu", null, null, false)) {
				player.storage.dcyingyu = true;
			}
			await player.give(cards, target);
			const list = [];
			for (const card of cards) {
				list.add(get.suit(card, player));
				if (list.length >= 3) {
					break;
				}
			}
			if (list.length >= 2) {
				player.addMark("dcyongbi_eff1", 2, false);
				player.addSkill("dcyongbi_eff1");
				target.addMark("dcyongbi_eff1", 2, false);
				target.addSkill("dcyongbi_eff1");
			}
			if (list.length >= 3) {
				player.addMark("dcyongbi_eff2", 1, false);
				player.addSkill("dcyongbi_eff2");
				target.addMark("dcyongbi_eff2", 1, false);
				target.addSkill("dcyongbi_eff2");
			}
		},
		ai: {
			order(item, player) {
				if (player.hasUnknown()) {
					return 0;
				}
				let list = [];
				for (let i of player.getCards("h")) {
					list.add(get.suit(i, player));
					if (list.length >= 3) {
						return 10;
					}
				}
				return 0;
			},
			result: {
				player: 1.8,
				target(player, target) {
					let zhu = get.zhu(player);
					if (zhu && get.attitude(player, zhu) > 0) {
						if (target == zhu) {
							return 4;
						}
					}
					return 1.8;
				},
			},
		},
		subSkill: {
			eff1: {
				mod: {
					maxHandcard: (player, num) => num + player.countMark("dcyongbi_eff1"),
				},
				charlotte: true,
				onremove: true,
				marktext: "拥",
				intro: { content: "手牌上限+#" },
			},
			eff2: {
				audio: "dcyongbi",
				trigger: { player: "damageBegin4" },
				forced: true,
				filter(event, player) {
					return event.num > 1;
				},
				async content(event, trigger, player) {
					trigger.num -= player.countMark("dcyongbi_eff2");
				},
				charlotte: true,
				onremove: true,
				marktext: "嬖",
				intro: { content: "受到大于1的伤害时，此伤害-#" },
			},
		},
	},
};

export const translate = {
	yinfuren: "尹夫人",
	dcyingyu: "媵予",
	dcyingyu_info: "准备阶段开始时，你可以展示两名角色的各一张手牌。若这两张牌的花色不同，则你可以令一名角色获得另一名角色的展示牌。",
	dcyongbi: "拥嬖",
	dcyongbi_info: `限定技，出牌阶段，你可以将所有手牌展示并交给一名其他男性角色。你将${get.poptip("dcyingyu")}的发动时机改为“准备阶段和结束阶段开始时”。然后若这些牌中包含的花色数：大于1，则你与其本局游戏的手牌上限+2；大于2，则当你或其于本局游戏内受到大于1的伤害时，此伤害-1。`,
	"#dcyingyu1": "妾身蒲柳，幸蒙将军不弃。",
	"#dcyingyu2": "妾之所有，愿尽予君。",
	"#dcyongbi1": "海誓山盟，此生不渝。",
	"#dcyongbi2": "万千宠爱，幸君怜之。",
	"#yinfuren:die": "奈何遇君何其晚乎？",
};

export const characterTitle = {
	yinfuren: "委身允翕",
};

export const characterIntro = {
	yinfuren: "尹夫人，原汉大将军何进的儿媳，丈夫早逝，生有一子何晏。曹操任司空时娶尹氏为妾，一并收养何晏，并生有一子曹矩。",
};

export const rank = "b";

export const rarity = "rare";
