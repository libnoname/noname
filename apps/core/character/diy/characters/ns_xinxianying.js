import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_xinxianying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["nsdongcha", "nscaijian", "nsgongjian"],
	},
};

export const skill = {
	nsgongjian: {
		trigger: { player: "phaseDiscardEnd" },
		forced: true,
		filter(event, player) {
			if (event.cards && event.cards.length > 0) {
				return game.hasPlayer(function (current) {
					return current.hp > player.hp;
				});
			}
			return false;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseTarget("恭俭：将弃置的牌交给一名体力值大于你的角色", (card, player, target) => {
					return target.hp > player.hp;
				})
				.set("ai", target => {
					return get.attitude(_status.event.player, target) / Math.sqrt(target.countCards("h") + 1);
				})
				.forResult();

			// step 1
			if (result.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				await target.gain(trigger.cards, "gain2");
			}
		},
		ai: {
			halfneg: true,
		},
	},
	nscaijian: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			var nh = player.countCards("h");
			return nh && nh <= player.maxHp;
		},
		async content(event, trigger, player) {
			let result;

			player.showHandcards();
			const num = player.countCards("h");

			player.directgain(get.cards(num));
			result = await player
				.chooseCard("将" + get.cnNumber(num) + "张手牌以按顺序置于牌堆顶（先选择的在上）", num, true)
				.set("ai", function (card) {
					return -get.value(card);
				})
				.forResult();

			if (!result.bool) {
				return;
			}

			const next = player.lose(result.cards, ui.special);
			next._triggered = null;
			await next;

			const cards = result.cards.slice(0);

			if (player == game.me && _status.auto) {
				await game.delay();
			}

			while (cards.length) {
				const current = cards.pop();
				current.fix();
				ui.cardPile.insertBefore(current, ui.cardPile.firstChild);
			}
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	nsdongcha: {
		trigger: { player: "damageBefore" },
		forced: true,
		priority: 15,
		filter(event, player) {
			if (get.type(event.card, "trick") == "trick") {
				if (event.getParent(2).name == "useCard") {
					return event.getParent(2).targets.length == 1;
				}
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			notrick: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "trick" && get.tag(card, "damage") && !get.tag(card, "multitarget")) {
						return "zeroplayertarget";
					}
				},
			},
		},
		group: "nsdongcha_cancel",
		subSkill: {
			cancel: {
				trigger: { target: "useCardToAfter" },
				silent: true,
				filter(event, player) {
					return get.type(event.card, "trick") == "trick" && _status.currentPhase == event.player && event.player != player;
				},
				async content(event, trigger, player) {
					player.addTempSkill("nsdongcha_disable");
				},
			},
			disable: {
				trigger: { target: "useCardToBefore" },
				forced: true,
				priority: 15,
				onremove: true,
				filter(event, player) {
					return event.player == _status.currentPhase && get.type(event.card, "trick") == "trick";
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target, current) {
							if (get.type(card, "trick") == "trick" && _status.currentPhase == player) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	ns_xinxianying: "辛宪英",
	nsdongcha: "洞察",
	nsdongcha_info: "锁定技，单体锦囊牌无法对你造成伤害。其它角色于其回合内第二次使用锦囊牌指定你为目标时，取消之。",
	nscaijian: "才鉴",
	nscaijian_info: "出牌阶段限一次，若你的手牌数不大于你的体力上限，则你可以展示你的手牌，观看牌堆顶相同数量的牌并以任意方式交换之。",
	nsgongjian: "恭俭",
	nsgongjian_info: "锁定技，弃牌阶段，你须将弃牌交给一名体力值大于你的其它角色。",
};

export const characterTitle = {
	ns_xinxianying: "#b扶苏公子",
};

export const rank = "bm";

export const rarity = "rare";
