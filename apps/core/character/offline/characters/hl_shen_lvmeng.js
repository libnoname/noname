import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hl_shen_lvmeng: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["peshelie", "pegongxin"],
		groupInGuozhan: "wu",
		dieAudio: ["shen_lvmeng"],
	},
};

export const skill = {
	//虎牢神吕蒙
	peshelie: {
		audio: "shelie",
		trigger: {
			player: "phaseDrawBegin1",
			source: "damageBegin2",
		},
		filter(event, player) {
			if (event.name === "phaseDraw") {
				return !event.numFixed;
			}
			return true;
		},
		async content(event, trigger, player) {
			if (trigger.name === "phaseDraw") {
				trigger.changeToZero();
			}
			const cards = get.cards(5, true);
			await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`, true).set("clearArena", false);
			const list = cards.map(card => get.suit(card)).unique();
			const result = await player
				.chooseCardButton(`涉猎：获取花色各不相同的牌`, cards, list.length, true)
				.set("filterButton", button => {
					for (const selectedButton of ui.selected.buttons) {
						if (get.suit(selectedButton.link) === get.suit(button.link)) {
							return false;
						}
					}
					return true;
				})
				.set("ai", button => get.value(button.link, _status.event.player))
				.forResult();
			game.broadcastAll(ui.clear);
			if (result?.links?.length) {
				await player.gain(result.links, "gain2");
			}
		},
		ai: {
			threaten: 1.2,
		},
	},
	pegongxin: {
		audio: "gongxin",
		enable: "phaseUse",
		usable(skill, player) {
			if (get.event().name === "chooseToUse" && get.event().type === "phase") {
				return 1;
			}
			return Infinity;
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h");
		},
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			if (event.name === "damage") {
				return event.source?.isIn() && event.source.countCards("h") > 0;
			}
			return true;
		},
		logTarget: "source",
		check(event, player) {
			return get.attitude(player, event.source) < 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const cards = target.getCards("h");
			const result = await player
				.chooseToMove_new("攻心")
				.set("list", [
					[`${get.translation(target)}的手牌`, cards],
					[["弃置"], ["置于牌堆顶"]],
				])
				.set(
					"filterOk",
					moved =>
						moved[1]
							.slice()
							.concat(moved[2])
							.filter(card => get.suit(card) === "heart").length === 1
				)
				.set("filterMove", (from, to, moved) => {
					if (moved[0].includes(from.link) && moved[1].length + moved[2].length >= 1 && [1, 2].includes(to)) {
						return false;
					}
					return get.suit(from) === "heart";
				})
				.set("processAI", list => {
					const card = list[0][1]
						.slice()
						.filter(card => get.suit(card) === "heart")
						.sort((a, b) => get.value(b) - get.value(a))[0];
					if (!card) {
						return false;
					}
					return [list[0][1].slice().remove(card), [card], []];
				})
				.forResult();
			if (result.bool) {
				if (result.moved[1].length) {
					await target.discard(result.moved[1]);
				} else {
					await player.showCards(result.moved[2], `${get.translation(player)}对${get.translation(target)}发动了【攻心】`);
					await target.lose(result.moved[2], ui.cardPile, "visible", "insert");
				}
			}
		},
		ai: {
			threaten: 1.5,
			result: {
				target(player, target) {
					return -target.countCards("h");
				},
			},
			order: 10,
			expose: 0.4,
		},
	},
};

export const translate = {
	hl_shen_lvmeng: "虎牢神吕蒙",
	hl_shen_lvmeng_prefix: "虎牢|神",
	peshelie: "涉猎",
	peshelie_info: "①摸牌阶段，你可改为展示牌堆顶的五张牌，然后你获得其中每种花色的牌各一张。②当你造成伤害时，你可发动一次〖涉猎①〗。",
	pegongxin: "攻心",
	pegongxin_info: "①出牌阶段限一次，你可观看一名其他角色的手牌并展示其中一张♥️牌，然后将此牌置于牌堆顶或弃置此牌。②当你受到伤害时，你可对伤害来源发动一次〖攻心①〗。",
};

export const characterTitle = {
	hl_shen_lvmeng: "白衣渡江",
};

export const rank = "am";

export const rarity = "epic";
