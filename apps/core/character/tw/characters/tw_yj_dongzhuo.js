import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yj_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 5,
		skills: ["twxiongjin", "twzhenbian", "baoxi"],
	},
};

export const skill = {
	//董卓
	twxiongjin: {
		audio: "xiongjin",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return !player.getStorage("twxiongjin_used").includes((event.player === player).toString());
		},
		logTarget: "player",
		prompt2(event, player) {
			const goon = event.player === player;
			return (goon ? "" : "令其") + "摸" + get.cnNumber(Math.min(4, Math.max(1, player.getDamagedHp()))) + "张牌，本回合的弃牌阶段开始时，" + (goon ? "弃置所有非基本牌" : "其弃置所有基本牌");
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const goon = target === player;
			player.addTempSkill("twxiongjin_used", "roundStart");
			player.markAuto("twxiongjin_used", [goon.toString()]);
			player.addTempSkill("twxiongjin_effect");
			player.storage.twxiongjin_effect_target ??= [];
			player.storage.twxiongjin_effect_target.add(target);
			target.markAuto("twxiongjin_effect", [goon ? "nobasic" : "basic"]);
			target.draw(Math.min(4, Math.max(1, player.getDamagedHp())));
			if (target != player) {
				player.addExpose(0.2);
			}
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.storage.twxiongjin_effect_target.forEach(target => {
						target.unmarkAuto(skill, target.storage[skill]);
					});
					delete player.storage.twxiongjin_effect_target;
				},
				intro: {
					markcount: () => 0,
					content(storage) {
						if (storage.length > 1) {
							return "弃牌阶段开始时，弃置所有牌";
						}
						return "弃牌阶段开始时，弃置所有" + (storage[0] === "basic" ? "基本" : "非基本") + "牌";
					},
				},
				trigger: { global: "phaseDiscardBegin" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const targets = player.storage.twxiongjin_effect_target;
					if (targets?.length) {
						for (const target of targets.sortBySeat()) {
							const storage = target.getStorage("twxiongjin_effect");
							const cards = target.getCards("he", card => {
								if (!lib.filter.cardDiscardable(card, target)) {
									return false;
								}
								const type = get.type(card);
								return (type === "basic" && storage.includes("basic")) || (type !== "basic" && storage.includes("nobasic"));
							});
							if (cards.length) {
								target.discard(cards);
							}
						}
					}
				},
			},
		},
	},
	twzhenbian: {
		audio: "zhenbian",
		trigger: { global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.name.indexOf("lose") === 0) {
				if (event.getlx === false || event.position !== ui.discardPile) {
					return false;
				}
			} else if (event.getParent()?.relatedEvent?.name == "useCard") {
				return false;
			}
			return event.cards.length;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.cards.some(card => !player.getStorage("twzhenbian").includes(get.suit(card, false)))) {
				player.markAuto(
					"twzhenbian",
					trigger.cards.reduce((list, card) => list.add(get.suit(card, false)), [])
				);
				player.storage.twzhenbian.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
				player.addTip("twzhenbian", get.translation("twzhenbian") + player.getStorage("twzhenbian").reduce((str, suit) => str + get.translation(suit), ""));
			}
			if (player.getStorage("twzhenbian").length >= 4 && player.maxHp < 8) {
				player.unmarkSkill("twzhenbian");
				await player.gainMaxHp();
				await player.draw();
			}
		},
		intro: {
			content: "已记录花色$",
			onunmark(storage, player) {
				delete player.storage.twzhenbian;
				player.removeTip("twzhenbian");
			},
		},
		mod: { maxHandcardBase: player => player.maxHp },
		onremove: (player, skill) => player.removeTip(skill),
	},
};

export const translate = {
	tw_yj_dongzhuo: "TW☆董卓",
	tw_yj_dongzhuo_prefix: "TW|☆",
	twxiongjin: "雄进",
	twxiongjin_info: "每轮每项各限一次。①出牌阶段开始时，你可以摸X张牌，然后本回合的弃牌阶段开始时，你弃置所有非基本牌。②其他角色的出牌阶段开始时，你可以令其摸X张牌，然后本回合的弃牌阶段开始时，其弃置所有基本牌（X为你已损失的体力值，至少为1，至多为4）。",
	twzhenbian: "镇边",
	twzhenbian_info: "锁定技。①你的手牌上限等于体力上限。②有牌非因使用进入弃牌堆后，你记录这些牌的花色，然后若你因此记录了至少四种花色且你的体力上限小于8，则你清除记录，增加1点体力上限并摸一张牌。",
};

export const characterTitle = {
	tw_yj_dongzhuo: "恶煞侵心",
};

export const rank = "bp";

export const rarity = "epic";
