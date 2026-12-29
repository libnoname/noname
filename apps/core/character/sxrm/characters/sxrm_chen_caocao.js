import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_chen_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sxrmlanjiao"],
	},
};

export const skill = {
	//嗔曹操
	sxrmlanjiao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("sxrmlanjiao").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target != player && !player.getStorage("sxrmlanjiao_used").includes(target) && target.countCards("h") >= 2;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill(event.name + "_used", { player: "phaseUseEnd" });
			player.markAuto(event.name + "_used", [target]);
			event.showCards ??= [];
			while (true) {
				let result = await player
					.choosePlayerCard({
						prompt: `揽娇：展示并获得${get.translation(target)}两张手牌`,
						forced: true,
						target,
						position: "h",
						selectButton: 2,
					})
					.forResult();
				if (result?.bool) {
					const { cards } = result;
					event.showCards = cards;
					await player.showCards(cards, `${get.translation(player)}发动了【揽娇】`);
					result = await target
						.chooseBool({
							ai() {
								const { player, cards } = get.event();
								return (player.hp > 3 || get.effect(player, { name: "losehp" }, player, player) > 4) && !cards.some(card => get.color(card) == "red");
							},
							cards,
						})
						.set("createDialog", [`###${get.translation(player)}对你发动了【揽娇】###你可以失去1点体力并摸一张牌，令${get.translation(player)}重新选择展示的手牌`, cards])
						.forResult();
					if (!result?.bool) {
						break;
					} else {
						await target.draw();
						await target.loseHp();
					}
				} else {
					break;
				}
			}
			if (get.itemtype(event.showCards) == "cards") {
				await player.gain(event.showCards, target, "giveAuto");
				const suits = event.showCards.map(card => get.suit(card, false)).toUniqued();
				const skill = event.name + "_mark";
				player.addTempSkill(skill);
				player.markAuto(skill, suits);
				player.addTip(
					skill,
					get.translation(skill) +
						player
							.getStorage(skill)
							.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
							.reduce((str, suit) => str + get.translation(suit), "")
				);
			}
			const suits = game.getGlobalHistory("everything", evt => evt.name == event.name && evt.player == player && get.itemtype(evt.showCards) == "cards").flatMap(evt => evt.showCards.map(card => get.suit(card, false)));
			if (["heart", "diamond"].every(suit => suits.includes(suit))) {
				player.tempBanSkill(event.name);
			}
		},
		ai: {
			order: 8,
			result: { target: -1 },
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "本阶段已将$置于铜雀台" },
			},
			mark: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: "本回合已因【揽矫】获得花色：$" },
			},
		},
	},
};

export const translate = {
	sxrm_chen_caocao: "嗔曹操",
	sxrm_chen_caocao_prefix: "嗔",
	sxrmlanjiao: "揽娇",
	sxrmlanjiao_info: "出牌阶段每名角色限一次，你可以展示一名其他角色两张手牌，然后你获得展示的牌；其可以在你展示这些牌时失去1点体力并摸一张牌，令你重新选择展示的手牌。若你一回合内因此获得过♥和♦牌，此技能本回合失效。",
};

export const characterTitle = {
	sxrm_chen_caocao: "铜雀囚凰",
};

export const rank = "a";

export const rarity = "epic";
