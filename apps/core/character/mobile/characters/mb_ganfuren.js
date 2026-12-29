import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_ganfuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["mbzhijie", "mbshushen"],
		names: "甘|null",
	},
};

export const skill = {
	// SP甘夫人
	mbzhijie: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player.countCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.choosePlayerCard(trigger.player, "h", get.prompt2(event.skill))
				.set("ai", button => {
					//小透不算透---by @xizifu
					//牢骚哥经典发骚
					const { player, target } = get.event(),
						att = get.attitude(player, target),
						type = get.type2(button.link);
					if (att === 0) {
						return 0;
					}
					const cards = target.getCards("hs", card => get.type2(card) === type && target.hasValueTarget(card));
					return (cards.length > 0) ^ (att < 0)
						? (() => {
								if (att < 0) {
									return 1 + Math.random();
								}
								return Math.max(...cards.map(card => target.getUseValue(card)));
							})()
						: -1;
				})
				.forResult();
		},
		round: 1,
		logTarget: "player",
		async content(event, trigger, player) {
			const { cards, name } = event,
				{ player: target } = trigger;
			await player.showCards(cards, get.translation(player) + "对" + get.translation(target) + "发动了【智诫】");
			target.addTempSkill(name + "_effect", "phaseUseAfter");
			target.markAuto(name + "_effect", [[player, get.type2(cards[0])]]);
		},
		subSkill: {
			effect: {
				mod: {
					aiOrder(player, card, num) {
						if (num > 0) {
							return num + 1.5 * (player.getStorage("mbzhijie_effect").some(list => list[1] == get.type2(card)) ? 1 : -1);
						}
					},
				},
				charlotte: true,
				onremove: true,
				intro: {
					content(storage, player) {
						const infos = [];
						for (let i = 0; i < storage.length; i++) {
							const list = storage[i];
							infos.add(`本阶段使用${get.translation(list[1])}牌后摸一张牌并弃置本回合使用此牌类型牌的次数-1张牌；本阶段结束时，若因此获得的牌数大于因此弃置的牌数，则与${get.translation(list[0])}各摸一张牌`);
						}
						return infos.join("<br>");
					},
				},
				audio: "mbzhijie",
				trigger: { player: ["useCardAfter", "phaseUseEnd"] },
				filter(event, player) {
					const skillName = "mbzhijie_effect",
						storage = player.getStorage(skillName);
					if (event.name == "useCard") {
						return storage.some(list => list[1] == get.type2(event.card));
					}
					const num1 = player.getHistory("gain", evt => evt.getParent(2).name == skillName && evt.getParent(event.name) == event).reduce((sum, evt) => sum + evt.cards.length, 0),
						num2 = player.getHistory("lose", evt => evt.getParent(3).name == skillName && evt.getParent(event.name) == event).reduce((sum, evt) => sum + evt.cards2.length, 0);
					return num1 > num2 && storage.some(list => list[0].isIn());
				},
				forced: true,
				async content(event, trigger, player) {
					const { name, card } = trigger;
					if (name == "useCard") {
						await player.draw();
						const num = player.getHistory(name, evt => get.type2(evt.card) == get.type2(card)).length - 1;
						if (player.countCards("he") && num) {
							await player.chooseToDiscard("he", true, num);
						}
					} else {
						const targets = player
							.getStorage(event.name)
							.map(list => list[0])
							.filter(i => i.isIn())
							.sortBySeat();
						await game.asyncDraw([player].concat(targets));
					}
				},
			},
		},
	},
	mbshushen: {
		audio: 2,
		trigger: {
			player: ["gainAfter", "recoverBegin"],
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			const name = event.name != "recover" ? "gain" : "recover";
			if (player.getStorage("mbshushen_used").includes(name)) {
				return false;
			}
			if (event.name == "recover") {
				return game.hasPlayer(current => player != current);
			}
			return event.getg(player).length >= 2 && game.hasPlayer(current => player != current && current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), `令一名其他角色${trigger.name == "recover" ? `摸两张牌` : `回复1点体力`}`, (card, player, target) => {
					if (player == target) {
						return false;
					}
					return get.event().getTrigger().name == "recover" || target.isDamaged();
				})
				.set("ai", target => {
					const player = get.player();
					if (get.event().getTrigger().name == "recover") {
						return get.effect(target, { name: "draw" }, player, player) * 2;
					}
					return get.recoverEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const name = trigger.name != "recover" ? "gain" : "recover";
			player.addTempSkill(event.name + "_used");
			player.markAuto(event.name + "_used", [name]);
			const target = event.targets[0];
			if (trigger.name != "recover") {
				await target.recover();
			} else {
				await target.draw(2);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	mb_ganfuren: "手杀甘夫人",
	mb_ganfuren_prefix: "手杀",
	mbzhijie: "智诫",
	mbzhijie_info: "每轮限一次，一名角色的出牌阶段开始时，你可以展示其一张手牌。本阶段其使用与此牌类别相同的牌后，其摸一张牌并弃置X张牌（X为其本回合使用此牌类型的次数-1）；此阶段结束时，若其阶段因此获得的牌数大于因此弃置的牌数，你与其各摸一张牌。",
	mbshushen: "淑慎",
	mbshushen_info: "每回合每项各限一次。当你回复体力时，你可以令一名其他角色摸两张牌；当你获得至少两张牌后，你可以令一名其他角色回复1点体力。",
	"#mbzhijie1": "昔子罕不以玉为宝，《春秋》美之。",
	"#mbzhijie2": "今吴、魏未灭，安以妖玩继怀？",
	"#mbshushen1": "此者国亡之象，夫君岂不知乎？",
	"#mbshushen2": "为人妻者，当为夫计。",
	"#mb_ganfuren:die": "只愿夫君，大事可成，兴汉有期。",
};

export const characterTitle = {
	mb_ganfuren: "昭烈皇后",
};

export const rank = "am";

export const rarity = "rare";
