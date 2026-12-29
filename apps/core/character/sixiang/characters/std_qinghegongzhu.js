import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_qinghegongzhu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["stdzengou", "stdfeili"],
		names: "曹|null",
	},
};

export const skill = {
	//清河公主
	stdzengou: {
		audio: "mbzengou",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("h"));
		},
		filterTarget(card, player, target) {
			return target.countCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cards = target.getCards("h");
			if (!cards.length) {
				delete player.getStat()["stdzengou"];
				return;
			}
			let result;
			if (cards.length <= 2) {
				await player.viewHandcards(target);
				result = { bool: true, links: cards };
			} else {
				result = await player
					.chooseCardButton(`谮构：请选择要展示的两张牌`, 2, true, cards)
					.set("ai", button => {
						if (get.type(button.link) == "basic" && !["shan", "du"].includes(get.name(button.link))) {
							return 0;
						}
						return get.value(button.link);
					})
					.forResult();
				cards.forEach(card => card.addKnower(player));
			}
			if (result?.links?.length) {
				const shown = result.links;
				await player.showCards(shown, `${get.translation(player)}展示了${get.translation(target)}的牌`);
				const names = shown.map(card => get.name(card, target));
				const viewAs = info => get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
				const list = get.inpileVCardList(info => {
					if (info[0] == "basic" && !names.includes(info[2])) {
						return player.hasUseTarget(viewAs(info), false, false);
					}
				});
				if (!list.length) {
					player.popup("杯具");
					await target.draw();
					return;
				}
				const result2 = await player
					.chooseButton([`谮构：请选择要视为使用的基本牌`, [list, "vcard"]], true)
					.set("viewAs", viewAs)
					.set("ai", button => get.player().getUseValue(get.event().viewAs(button.link)))
					.forResult();
				if (result2.links?.length) {
					await player.chooseUseTarget(viewAs(result2.links[0]), true);
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
		},
	},
	stdfeili: {
		audio: "mbfeili",
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return player.countDiscardableCards(player, "he") > 1 || (player.hasSkill("stdzengou") && !player.isTempBanned("stdzengou"));
		},
		async cost(event, trigger, player) {
			const list = [`弃置两张牌`, `令〖谮构〗本轮失效`];
			const bool1 = player.countDiscardableCards(player, "he") > 1;
			const bool2 = player.hasSkill("stdzengou") && !player.isTempBanned("stdzengou");
			const ai1 = player.countDiscardableCards(player, "he", card => 7 - get.value(card)) > 1;
			const ai2 = (() => {
				if (trigger.num >= player.getHp() + player.hujia) {
					return true;
				}
				const curLen = player.actionHistory.length;
				for (let i = curLen - 1; i >= 0; i--) {
					const history = player.actionHistory[i];
					if (history.isMe && !history.isSkipped) {
						return true;
					}
					if (history.isRound) {
						break;
					}
				}
				return false;
			})();
			if (bool1 && bool2) {
				const result = await player
					.chooseControl("cancel2")
					.set("choiceList", list)
					.set("prompt", get.prompt2(event.skill))
					.set("choice", ai2 ? 1 : ai1 ? 0 : 2)
					.forResult();
				if (result?.control !== "cancel2") {
					event.result = { bool: true, cost_data: result.index };
				}
			} else if (bool1) {
				const result = await player.chooseBool(get.prompt(event.skill), `${list[0]}，防止此次伤害`).set("choice", ai1).forResult();
				if (result?.bool) {
					event.result = { bool: true, cost_data: 0 };
				}
			} else if (bool2) {
				const result = await player.chooseBool(get.prompt(event.skill), `${list[1]}，防止此次伤害`).set("choice", ai2).forResult();
				if (result?.bool) {
					event.result = { bool: true, cost_data: 1 };
				}
			}
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			if (index == 0) {
				await player.chooseToDiscard("he", 2, true);
			} else {
				player.tempBanSkill("stdzengou", "roundStart");
			}
			trigger.cancel();
		},
	},
};

export const translate = {
	std_qinghegongzhu: "标清河公主",
	std_qinghegongzhu_prefix: "标",
	stdzengou: "谮构",
	stdfeili: "诽离",
	stdzengou_info: "出牌阶段限一次，你可观看一名角色的手牌并展示其中两张牌，然后你视为使用一张与展示牌牌名不同的基本牌，否则其摸一张牌。",
	stdfeili_info: `当你受到伤害时，你可以弃两张牌或令${get.poptip("stdzengou")}本轮失效，然后防止此伤害。`,
};

export const characterTitle = {
	std_qinghegongzhu: "冀不推实",
};

export const rank = "bm";

export const rarity = "rare";
