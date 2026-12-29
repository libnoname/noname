import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jushou: {
		sex: "male",
		group: "qun",
		hp: 2,
		maxHp: 3,
		hujia: 3,
		skills: ["twjianying", "dcshibei"],
		dieAudios: ["xin_jushou"],
	},
};

export const skill = {
	//沮授
	twjianying: {
		audio: "xinjianying",
		subfrequent: ["draw"],
		enable: "chooseToUse",
		usable: 1,
		filter(event, player) {
			const card = event.twjianying_vcard;
			if (!card) return false;
			const suit = event.twjianying_suit || null;
			return player.hasCard(cardx => {
				const vcard = get.autoViewAs({ ...card, suit, cards: [cardx], storage: { twjianying: true } }, [cardx]);
				return event.filterCard(vcard, player, event);
			}, "hes");
		},
		viewAs(cards, player) {
			const event = get.event();
			const card = event.twjianying_vcard;
			const suit = event.twjianying_suit || null;
			return { ...card, suit, storage: { twjianying: true } };
		},
		filterCard: true,
		position: "hes",
		check(card) {
			const player = get.player();
			if (get.event().type !== "phase") return 7 - get.value(card);
			return 7 - player.getUseValue(card, null, true);
		},
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
		},
		prompt(event, player) {
			return "将一张牌当做" + get.translation(event.twjianying_vcard) + (event.twjianying_suit ? "(" + get.translation(event.twjianying_suit) + ")" : "") + "使用";
		},
		onChooseToUse(event) {
			if (!game.online) {
				const player = event.player;
				const last = player.getLastUsed();
				if (last && lib.phaseName.some(phase => last.getParent(phase) === event.getParent(phase))) {
					const suit = get.suit(last.card, false);
					if (suit != "none") {
						event.set("twjianying_suit", suit);
					}
				}
				const history = player.getAllHistory("useCard");
				if (history.length) {
					for (let num = history.length - 1; num >= 0; num--) {
						const trigger = history[num];
						if (get.type(trigger.card) !== "equip") {
							event.set("twjianying_vcard", { name: trigger.card.name, nature: trigger.card.nature });
							break;
						}
					}
				}
			}
		},
		hiddenCard(player, name) {
			if (!player.hasCards("hes") || player.getStat().skill?.twjianying) return false;
			const history = player.getAllHistory("useCard");
			if (history.length) {
				for (let num = history.length - 1; num >= 0; num--) {
					const trigger = history[num];
					if (get.type(trigger.card) !== "equip") return name === trigger.card.name;
				}
			}
			return false;
		},
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card?.storage?.twjianying) return Infinity;
				const cardx = player.storage.twjianying;
				if (cardx && get.suit(cardx) == get.suit(card, player)) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				const cardx = player.storage.twjianying;
				if (cardx && get.number(cardx) == get.number(card, player)) {
					return true;
				}
			},
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") return false;
				return lib.skill.twjianying.hiddenCard(player, { respondSha: "sha", respondShan: "shan" }[tag]);
			},
			order(item, player) {
				const event = get.event();
				player = player || event.player;
				if (
					player.hasCard(card => {
						return player.getUseValue(card, null, true) > player.getUseValue(event.twjianying_vcard);
					}, "hs")
				)
					return 0;
				return get.order(event.twjianying_vcard, player) - 0.1;
			},
			result: { player: 7 },
		},
		group: ["twjianying_draw", "twjianying_mark"],
		init(player, skill) {
			var history = player.getAllHistory("useCard");
			if (history.length) {
				for (let num = history.length - 1; num >= 0; num--) {
					const trigger = history[num];
					if (num === history.length - 1) {
						if (get.suit(trigger.card, player) !== "none" && typeof get.number(trigger.card, player) === "number") {
							player.setStorage(skill, trigger.card, true);
							game.broadcastAll(
								function (player, suit, skill) {
									if (player.marks[skill]) {
										player.marks[skill].firstChild.innerHTML = get.translation(suit);
									}
								},
								player,
								get.suit(trigger.card, player),
								skill
							);
						} else {
							player.unmarkSkill(skill);
						}
					}
					if (get.type(trigger.card) !== "equip") {
						player.addTip(skill, [skill, { name: trigger.card.name, nature: trigger.card.nature }].map(get.translation).join(" "));
						break;
					}
				}
			}
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill];
		},
		intro: {
			markcount(card, player) {
				return get.strNumber(get.number(card, player));
			},
			content(card, player) {
				var suit = get.suit(card, player);
				var num = get.number(card, player);
				var str = "<li>上一张牌的花色：" + get.translation(suit);
				str += "<br><li>上一张牌的点数：" + get.strNumber(num);
				return str;
			},
			onunmark(storage, player, skill) {
				delete player.storage[skill];
			},
		},
		subSkill: {
			draw: {
				audio: "twjianying",
				inherit: "dcjianying",
			},
			mark: {
				charlotte: true,
				trigger: { player: "useCard1" },
				silent: true,
				async content(event, trigger, player) {
					const skill = get.sourceSkillFor(event.name);
					const card = player.storage[skill];
					if (trigger.addCount != false && card && get.suit(card) == get.suit(trigger.card, player)) {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") stat[name]--;
					}
					lib.skill[skill].init(player, skill);
				},
			},
		},
	},
};

export const translate = {
	tw_jushou: "TW界沮授",
	tw_jushou_prefix: "TW|界",
	twjianying: "渐营",
	twjianying_info: "①当你使用与你使用的上一张牌点数或花色相同的牌时，你可以摸一张牌。②每回合限一次，你可以将一张牌当做你使用的上一张非装备牌使用且无次数限制。若你于此阶段内使用的上一张牌有花色，则此牌的花色视为上一张牌的花色。③你使用的牌与你使用的上一张牌：点数相同，则无距离限制；花色相同，则无次数限制。",
};

export const characterTitle = {
	tw_jushou: "初冬观雪",
};

export const rank = "am";

export const rarity = "epic";
