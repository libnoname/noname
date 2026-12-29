import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_huangzhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbliegong"],
	},
};

export const skill = {
	//黄忠
	sbliegong: {
		audio: 2,
		mod: {
			cardnature(card, player) {
				if (!player.getVEquip(1) && get.name(card, player) === "sha") {
					return false;
				}
			},
		},
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return !event.getParent()._sbliegong_player && event.targets.length === 1 && event.card.name === "sha" && player.getStorage("sbliegong").length > 0;
		},
		prompt2(event, player) {
			const storage = player.getStorage("sbliegong");
			const prefix = storage.length > 1 ? `亮出牌堆顶的${get.cnNumber(storage.length - 1)}张牌并增加伤害；且` : "";
			const suits = storage.map(suit => get.translation(suit)).join("");
			return `${prefix}令${get.translation(event.target)}不能使用花色为${suits}的牌响应${get.translation(event.card)}`;
		},
		logTarget: "target",
		locked: false,
		check(event, player) {
			const target = event.target;
			if (get.attitude(player, target) > 0) {
				return false;
			}
			if (
				target.hasSkillTag("filterDamage", null, {
					player: player,
					card: event.card,
				})
			) {
				return false;
			}
			const storage = player.getStorage("sbliegong");
			if (storage.length >= 4) {
				return true;
			}
			if (storage.length < 3) {
				return false;
			}
			if (target.hasShan()) {
				return storage.includes("heart") && storage.includes("diamond");
			}
			return true;
		},
		async content(event, trigger, player) {
			const storage = player.getStorage("sbliegong").slice(0);
			const num = storage.length - 1;
			const evt = trigger.getParent();
			if (num > 0) {
				if (typeof evt.baseDamage !== "number") {
					evt.baseDamage = 1;
				}
				const cards = get.cards(num);
				await game.cardsGotoOrdering(cards);
				await player.showCards(cards.slice(0), `${get.translation(player)}发动了【烈弓】`);
				while (cards.length > 0) {
					const card = cards.pop();
					if (storage.includes(get.suit(card, false))) {
						evt.baseDamage++;
					}
					//ui.cardPile.insertBefore(card,ui.cardPile.firstChild);
				}
				//game.updateRoundNumber();
			}
			evt._sbliegong_player = player;
			player.addTempSkill("sbliegong_clear");
			const target = trigger.target;
			target.addTempSkill("sbliegong_block");
			if (!target.storage.sbliegong_block) {
				target.storage.sbliegong_block = [];
			}
			target.storage.sbliegong_block.push([evt.card, storage]);
			lib.skill.sbliegong.updateBlocker(target);
		},
		updateBlocker(player) {
			const list = [];
			const storage = player.storage.sbliegong_block;
			if (storage?.length) {
				for (const i of storage) {
					list.addArray(i[1]);
				}
			}
			player.storage.sbliegong_blocker = list;
		},
		ai: {
			threaten: 3.5,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg?.card?.name === "sha") {
					const storage = player.getStorage("sbliegong");
					if (storage.length < 3 || !storage.includes("heart") || !storage.includes("diamond")) {
						return false;
					}
					const target = arg.target;
					if (target.hasSkill("bagua_skill") || target.hasSkill("bazhen") || target.hasSkill("rw_bagua_skill")) {
						return false;
					}
					return true;
				}
				return false;
			},
		},
		intro: {
			content: "已记录花色：$",
			onunmark: true,
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		group: "sbliegong_count",
		subSkill: {
			clear: {
				trigger: { player: "useCardAfter" },
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					return event._sbliegong_player === player;
				},
				async content(event, trigger, player) {
					player.unmarkSkill("sbliegong");
					player.removeTip("sbliegong");
				},
			},
			block: {
				mod: {
					cardEnabled(card, player) {
						if (!player.storage.sbliegong_blocker) {
							return;
						}
						const suit = get.suit(card);
						if (suit === "none") {
							return;
						}
						let evt = _status.event;
						if (evt.name !== "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						const cards = player.storage.sbliegong_block.map(i => i[0]);
						if (!evt || !evt.respondTo || !cards.includes(evt.respondTo[1])) {
							return;
						}
						if (player.storage.sbliegong_blocker.includes(suit)) {
							return false;
						}
					},
				},
				trigger: {
					player: ["damageBefore", "damageCancelled", "damageZero"],
					target: ["shaMiss", "useCardToExcluded", "useCardToEnd"],
					global: ["useCardEnd"],
				},
				forced: true,
				firstDo: true,
				charlotte: true,
				popup: false,
				onremove(player) {
					delete player.storage.sbliegong_block;
					delete player.storage.sbliegong_blocker;
				},
				filter(event, player) {
					const evt = event.getParent("useCard", true, true);
					if (evt && evt.effectedCount < evt.effectCount) {
						return false;
					}
					if (!event.card || !player.storage.sbliegong_block) {
						return false;
					}
					return player.storage.sbliegong_block.some(i => i[0] === event.card);
				},
				async content(event, trigger, player) {
					const storage = player.storage.sbliegong_block;
					for (const item of storage.slice()) {
						if (item[0] === trigger.card) {
							storage.remove(item);
						}
					}
					if (!storage.length) {
						player.removeSkill(event.name);
					} else {
						lib.skill.sbliegong.updateBlocker(player);
					}
				},
			},
			count: {
				trigger: {
					player: "useCard",
					target: "useCardToTargeted",
				},
				forced: true,
				locked: false,
				popup: false,
				filter(event, player, name) {
					if (name !== "useCard" && player === event.player) {
						return false;
					}
					const suit = get.suit(event.card);
					if (!lib.suit.includes(suit)) {
						return false;
					}
					if (player.storage.sbliegong?.includes(suit)) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.markAuto("sbliegong", [get.suit(trigger.card)]);
					player.storage.sbliegong.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
					const suits = player
						.getStorage("sbliegong")
						.map(suit => get.translation(suit))
						.join("");
					player.addTip("sbliegong", `${get.translation("sbliegong")}${suits}`);
				},
			},
		},
	},
};

export const translate = {
	sb_huangzhong_prefix: "谋",
	sb_huangzhong: "谋黄忠",
	sbliegong: "烈弓",
	sbliegong_info: "①若你的装备区内没有武器牌，则你手牌区内所有【杀】的属性视为无属性。②当你使用牌时，或成为其他角色使用牌的目标后，你记录此牌的花色。③当你使用【杀】指定唯一目标后，若你〖烈弓②〗的记录不为空，则你可亮出牌堆顶的X张牌（X为你〖烈弓②〗记录过的花色数-1），令此【杀】的伤害值基数+Y（Y为亮出牌中被〖烈弓②〗记录过花色的牌的数量），且目标角色不能使用〖烈弓②〗记录过花色的牌响应此【杀】。此【杀】使用结算结束后，你清除〖烈弓②〗的记录。",
	"#sbliegong1": "矢贯坚石，劲冠三军！",
	"#sbliegong2": "吾虽年迈，箭矢犹锋！",
	"#sb_huangzhong:die": "弦断弓藏，将老孤亡……",
};

export const characterTitle = {
	sb_huangzhong: "没金铩羽",
};

export const rank = "b";

export const rarity = "rare";
