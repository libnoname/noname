import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kyousuke: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["nk_shekong", "key_huanjie"],
		names: "枣|恭介",
	},
};

export const skill = {
	//枣恭介
	nk_shekong: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard() {
			if (ui.selected.targets.length) {
				return [1, ui.selected.targets[0].countCards("he")];
			}
			return [1, Infinity];
		},
		filterTarget(event, player, target) {
			return target != player && target.countCards("he") >= Math.max(1, ui.selected.cards.length);
		},
		check(card) {
			if (
				!game.hasPlayer(current => {
					return current != _status.event.player && get.attitude(_status.event.player, current) < 0 && current.countCards("he") > ui.selected.cards.length;
				})
			) {
				return 0;
			}
			return 6 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			const cardsx = cards.slice(0);
			const num = get.cnNumber(cards.length);
			const trans = get.translation(player);
			let prompt = "弃置" + num + "张牌，然后" + trans + "摸一张牌";
			if (cards.length > 1) {
				prompt += "；或弃置一张牌，然后" + trans + "摸" + num + "张牌";
			}
			const next = target.chooseToDiscard(prompt, "he", true);
			next.numx = cards.length;
			next.selectCard = function () {
				if (ui.selected.cards.length > 1) {
					return _status.event.numx;
				}
				return [1, _status.event.numx];
			};
			next.complexCard = true;
			next.ai = card => {
				if (
					ui.selected.cards.length == 0 ||
					_status.event.player.countCards("he", cardxq => {
						return get.value(cardxq) < 7;
					}) >= _status.event.numx
				) {
					return 7 - get.value(card);
				}
				return -1;
			};
			const result = await next.forResult();
			if (result.bool) {
				if (result.cards.length == cards.length) {
					await player.draw();
				} else {
					await player.draw(cards.length);
				}
				cardsx.addArray(result.cards);
				for (let i = 0; i < cardsx.length; i++) {
					if (get.position(cardsx[i]) != "d") {
						cardsx.splice(i--, 1);
					}
				}
			} else {
				return;
			}
			if (cardsx.length) {
				const result2 = await player.chooseButton(["请按顺序将卡牌置于牌堆顶（先选择的在上）", cardsx], true, cardsx.length).forResult();
				if (result2.bool) {
					const cardsx2 = result2.links;
					while (cardsx2.length) {
						const card = cardsx2.pop();
						card.fix();
						ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
					}
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target: -1,
			},
		},
	},
	key_huanjie: {
		trigger: { player: ["drawBegin", "judgeBegin"] },
		forced: true,
		silent: true,
		popup: false,
		lastDo: true,
		filter(event) {
			return event.name == "draw" || !event.directresult;
		},
		async content(event, trigger, player) {
			if (trigger.name == "draw") {
				if (trigger.bottom) {
					trigger.bottom = false;
				} else {
					trigger.bottom = true;
				}
			} else {
				trigger.directresult = get.bottomCards()[0];
			}
		},
		ai: {
			abnormalDraw: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "abnormalDraw") {
					return !arg || arg === "bottom";
				}
			},
		},
	},
};

export const translate = {
	key_kyousuke: "枣恭介",
	nk_shekong: "设控",
	nk_shekong_info: "出牌阶段限一次，你可以弃置任意张手牌并选择一名其他角色（不能超过该角色的牌数），然后令其选择一项：弃置一张牌并令你摸X张牌，或弃置X张牌并令你摸一张牌。然后，你将你与其弃置的且位于弃牌堆中的牌以任意顺序置于牌堆顶。",
	key_huanjie: "幻界",
	key_huanjie_info: "锁定技，当你进行判定或摸牌时，你改为从牌堆的另一端获取相应的牌。",
};

export const rank = "am";

export const rarity = "legend";
