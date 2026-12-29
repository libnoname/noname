import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhujun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgfendi", "jsrgjuxiang"],
	},
};

export const skill = {
	//朱儁
	jsrgfendi: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.targets.length == 1 && event.card.name == "sha" && event.targets[0].countCards("h") > 0;
		},
		usable: 1,
		logTarget: "target",
		async cost(event, trigger, player) {
			const { target } = trigger;
			event.result = await player
				.choosePlayerCard(target, "h", [1, Infinity], `分敌：展示${get.translation(target)}的任意张手牌`, "allowChooseAll")
				.set("ai", button => {
					if (_status.event.all) {
						return 1;
					}
					if (ui.selected.buttons.length) {
						return 0;
					}
					return Math.random();
				})
				.set("all", !target.mayHaveShan(player, "use") && Math.random() < 0.75)
				.set("forceAuto", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event,
				{ target } = trigger;
			await target.showCards(cards, get.translation(player) + "对" + get.translation(target) + "发动了【分敌】");
			target.addTempSkill("jsrgfendi_tag");
			target.addGaintag(cards, "jsrgfendi_tag");
			target.markAuto("jsrgfendi_tag", [trigger.getParent()]);
			player.addTempSkill("jsrgfendi_gain");
			if (!trigger.card.storage) {
				trigger.card.storage = {};
			}
			trigger.card.storage.jsrgfendi = cards.slice();
			player.storage.jsrgfendi_gain = target;
		},
		subSkill: {
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
					delete player.storage[skill];
				},
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return player.getStorage("jsrgfendi_tag").includes(event);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.unmarkAuto(event.name, [trigger]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
				},
				mod: {
					cardEnabled(card, player) {
						if (card.cards?.some(i => !i.hasGaintag("jsrgfendi_tag"))) {
							return false;
						} else if (get.itemtype(card) == "card") {
							if (!card.hasGaintag("jsrgfendi_tag")) {
								return false;
							}
						}
					},
					cardRespondable(card, player) {
						return lib.skill.jsrgfendi_tag.mod.cardEnabled.apply(this, arguments);
					},
					cardSavable(card, player) {
						return lib.skill.jsrgfendi_tag.mod.cardEnabled.apply(this, arguments);
					},
				},
			},
			gain: {
				charlotte: true,
				onremove: true,
				trigger: { global: "damageSource" },
				filter(event, player) {
					if (!event.card?.storage) {
						return false;
					}
					const cards = event.card.storage.jsrgfendi;
					const target = player.storage.jsrgfendi_gain;
					if (!cards || !target?.isIn()) {
						return false;
					}
					const cardsx = target.getCards("h");
					cardsx.addArray(Array.from(ui.discardPile));
					return cards.some(i => cardsx.includes(i));
				},
				forced: true,
				popup: false,
				logTarget: (event, player) => player.storage.jsrgfendi_gain,
				async content(event, trigger, player) {
					const target = player.storage.jsrgfendi_gain;
					const cardsx = target.getCards("h");
					cardsx.addArray(Array.from(ui.discardPile));
					const cards = trigger.card.storage.jsrgfendi.filter(i => cardsx.includes(i));
					await player.gain({
						cards,
						animate: "give",
					});
				},
			},
		},
	},
	jsrgjuxiang: {
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			let evt = event.getParent("phaseDraw");
			if (evt && evt.name == "phaseDraw") {
				return false;
			}
			let hs = player.getCards("h");
			let cards = event.getg(player).filter(i => hs.includes(i));
			if (!cards.length) {
				return false;
			}
			for (let card of cards) {
				if (!lib.filter.cardDiscardable(card, player, "jsrgjuxiang")) {
					return false;
				}
			}
			return true;
		},
		check(event, player) {
			let target = _status.currentPhase;
			if (!target || get.attitude(player, target) <= 0) {
				return false;
			}
			let evt = event.getParent("phaseDiscard"),
				evt2 = event.getParent("phaseJieshu");
			if ((evt && evt.name == "phaseDiscard") || (evt2 && evt.name == "phaseJieshu")) {
				return false;
			}
			if (target.getCardUsable({ name: "sha" }) >= target.countCards("hs", "sha")) {
				return false;
			}
			if (!target.hasValueTarget({ name: "sha" })) {
				return false;
			}
			let hs = player.getCards("h");
			let cards = event.getg(player).filter(i => hs.includes(i));
			let val = 0;
			for (let i of cards) {
				val += get.value(i);
			}
			if (val < 10) {
				return true;
			}
			return false;
		},
		prompt2(event, player) {
			let hs = player.getCards("h");
			let cards = event.getg(player).filter(i => hs.includes(i));
			let target = _status.currentPhase;
			let str = "弃置" + get.translation(cards);
			if (target && target.isIn()) {
				let list = [];
				for (let card of cards) {
					list.add(get.suit(card, player));
				}
				let num = list.length;
				str += "，然后令" + get.translation(target) + "于此回合额定的出牌阶段内使用【杀】的次数上限+" + num;
			}
			return str;
		},
		async content(event, trigger, player) {
			let hs = player.getCards("h");
			let cards = trigger.getg(player).filter(i => hs.includes(i));
			let list = [];
			for (let card of cards) {
				list.add(get.suit(card, player));
			}
			const num = list.length;
			await player.discard(cards);
			let target = _status.currentPhase;
			if (target && target.isIn()) {
				target.addTempSkill("jsrgjuxiang_sha");
				target.addMark("jsrgjuxiang_sha", num, false);
				let evt = trigger.getParent("phaseUse");
				if (evt && evt.name == "phaseUse" && !evt.skill) {
					evt.player.addTempSkill("jsrgjuxiang_buff", "phaseUseAfter");
					evt.player.addMark("jsrgjuxiang_buff", num, false);
				}
			}
		},
		subSkill: {
			sha: {
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return !event.skill;
				},
				silent: true,
				charlotte: true,
				forced: true,
				onremove: true,
				async content(event, trigger, player) {
					trigger.player.addTempSkill("jsrgjuxiang_buff", "phaseUseAfter");
					trigger.player.addMark("jsrgjuxiang_buff", player.countMark("jsrgjuxiang_sha"), false);
				},
			},
			buff: {
				charlotte: true,
				intro: { content: "使用【杀】的次数上限+#" },
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("jsrgjuxiang_buff");
						}
					},
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhujun: "起朱儁",
	jsrg_zhujun_prefix: "起",
	jsrgfendi: "分敌",
	jsrgfendi_info: "每回合限一次。当你使用【杀】指定唯一目标后，你可以展示其任意张手牌，令其不能使用或打出对应实体牌不全为这些牌的牌直到此【杀】结算结束。然后当此【杀】对其造成伤害后，你于其手牌区或弃牌堆获得这些牌。",
	jsrgjuxiang: "拒降",
	jsrgjuxiang_info: "当你不于摸牌阶段得到牌后，你可以弃置之，令当前回合角色于此回合额定的出牌阶段内使用【杀】的次数上限+X（X为你以此法弃置的牌的花色数）。",
};

export const characterTitle = {
	jsrg_zhujun: "征无遗虑",
};

export const rank = "d";

export const rarity = "rare";
