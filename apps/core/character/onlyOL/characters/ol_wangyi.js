import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_wangyi: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olzhenlie", "olmiji"],
	},
};

export const skill = {
	//王异
	olzhenlie: {
		audio: 2,
		inherit: "zhenlie",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (get.attitude(player, target) < 0 && target.countDiscardableCards(player, "he")) {
				player.addTempSkill("zhenlie_lose");
			}
			await player.loseHp();
			player.removeSkill("zhenlie_lose");
			trigger.getParent().excluded.add(player);
			if (!player.isIn()) {
				return;
			}
			const goon = target.hasCard(card => {
				if (get.position(card) == "h") {
					return true;
				}
				return lib.filter.canBeGained(card, player, target);
			}, "he");
			if (goon || !player.hasSkill("olzhenlie_effect")) {
				let result;
				if (goon && !player.hasSkill("olzhenlie_effect")) {
					result = await player
						.chooseControl()
						.set("choiceList", ["获得" + get.translation(target) + "的一张牌", "于本回合的结束阶段发动一次〖秘计〗"])
						.set("ai", () => {
							const player = get.event().player,
								target = get.event().getTrigger().player;
							return get.effect(target, { name: "shunshou_copy2" }, player, player) > get.effect(player, { name: "draw" }, player, player) * player.getDamagedHp() ? 0 : 1;
						})
						.forResult();
				} else {
					result = { index: goon ? 0 : 1 };
				}
				if (result.index == 0) {
					await player.gainPlayerCard({ target, position: "he", forced: true });
				} else {
					player.addTempSkill("olzhenlie_effect");
					player.addMark("olzhenlie_effect", 1, false);
				}
			}
		},
		subSkill: {
			effect: {
				audio: "olzhenlie",
				charlotte: true,
				onremove: true,
				intro: { content: "本回合的结束阶段额外发动一次〖秘计〗" },
				trigger: { global: "phaseJieshuBegin" },
				filter(event, player) {
					if (player.isHealthy()) {
						return false;
					}
					return player.hasMark("olzhenlie_effect");
				},
				forced: true,
				inherit: "olmiji",
			},
		},
		derivation: "olmiji",
	},
	olmiji: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			if (!player.isDamaged()) return;
			let num = player.getDamagedHp();
			await player.draw(num);
			if (player.countCards("he") && game.hasPlayer(target => target != player)) {
				if (_status.connectMode) {
					game.broadcastAll(() => (_status.noclearcountdown = true));
				}
				let given_map = [];
				while (num > 0 && player.hasCard(card => !card.hasGaintag("olsujian_given"), "he") && game.hasPlayer(current => current != player)) {
					const result = await player
						.chooseCardTarget({
							filterCard(card, player) {
								return !card.hasGaintag("olsujian_given");
							},
							selectCard: [1, num],
							position: "he",
							filterTarget: lib.filter.notMe,
							prompt: "秘计：请选择要分配的卡牌和目标",
							prompt2: "（还可分配" + num + "张）",
							ai1(card) {
								return !ui.selected.cards.length && card.name == "du" ? 1 : 0;
							},
							ai2(target) {
								const player = get.event().player;
								const card = ui.selected.cards[0];
								if (card) {
									return get.value(card, target) * get.attitude(player, target);
								}
								return 0;
							},
							allowChooseAll: true,
						})
						.forResult();
					if (result?.cards?.length && result.targets?.length) {
						const {
							cards,
							targets: [target],
						} = result;
						num -= cards.length;
						if (given_map.some(i => i[0] == target)) {
							given_map[given_map.indexOf(given_map.find(i => i[0] == target))][1].addArray(cards);
						} else {
							given_map.push([target, cards]);
						}
						player.addGaintag(cards, "olsujian_given");
					} else {
						break;
					}
				}
				if (_status.connectMode) {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
				if (given_map.length) {
					await game
						.loseAsync({
							gain_list: given_map,
							player: player,
							cards: given_map.slice().flatMap(list => list[1]),
							giver: player,
							animate: "giveAuto",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
	},
};

export const translate = {
	ol_wangyi: "OL界王异",
	ol_wangyi_prefix: "OL界",
	olzhenlie: "贞烈",
	olzhenlie_info: `当你成为其他角色使用【杀】或普通锦囊牌的目标后，你可以失去1点体力并令此牌对你无效，然后你选择一项：①获得使用者的一张牌；②于本回合的结束阶段发动一次${get.poptip("olmiji")}（每回合限一次）。`,
	olzhenlie_effect: "秘计",
	olmiji: "秘计",
	olmiji_info: "结束阶段，若你已受伤，则你可以摸X张牌，然后你可以将至多X张牌任意分配给其他角色（X为你已损失的体力值）。",
	"#olzhenlie1": "女子有节，宁死不折！",
	"#olzhenlie2": "伤在我身，痛在谁心？",
	"#olmiji1": "身入虎穴，但谋虎子。",
	"#olmiji2": "以身为饵，必擒马儿。",
	"#ol_wangyi:die": "匹夫，还我儿命来！",
};

export const characterTitle = {
	ol_wangyi: "翳月之夷光",
};

export const rank = "bp";

export const rarity = "rare";
