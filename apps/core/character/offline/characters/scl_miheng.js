import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_miheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["scls_kuangcai", "scls_shejian"],
		dieAudios: ["miheng"],
	},
};

export const skill = {
	scls_kuangcai: {
		audio: "kuangcai",
		mod: {
			targetInRange(card, player) {
				if (player.isPhaseUsing()) {
					return true;
				}
			},
			aiOrder(player, card, num) {
				const name = get.name(card);
				if (name === "tao") {
					return num + 7 + Math.pow(player.getDamagedHp(), 2);
				}
				if (name === "sha") {
					return num + 6;
				}
				if (get.subtype(card) === "equip2") {
					return num + get.value(card) / 3;
				}
			},
			cardUsable(card, player) {
				if (!player.isPhaseUsing()) {
					return false;
				}
				if (get.info(card) && get.info(card).forceUsable) {
					return;
				}
				return Infinity;
			},
		},
		trigger: {
			player: "useCard1",
		},
		filter(event, player) {
			return player.isPhaseUsing();
		},
		locked: false,
		prompt2(event, player) {
			return `摸一张牌${player.hasMark("scls_kuangcai_mark") ? "" : "，本回合至多使用五张牌"}`;
		},
		frequent: true,
		async content(event, trigger, player) {
			player.addTempSkill("scls_kuangcai_mark");
			await player.draw("nodelay");
		},
		ai: {
			threaten: 4.5,
		},
		subSkill: {
			mark: {
				mod: {
					cardEnabled(card, player) {
						if (player.countMark("scls_kuangcai_mark") >= 5) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.countMark("scls_kuangcai_mark") >= 5) {
							return false;
						}
					},
				},
				init(player, skill) {
					const num = player.getHistory("useCard").length - 1;
					player.setMark(skill, num, false);
				},
				onremove: true,
				intro: {
					content(storage, player) {
						return `本回合还可使用${get.cnNumber(5 - storage)}张牌`;
					},
				},
				charlotte: true,
				trigger: { player: "useCard1" },
				silent: true,
				async content(event, trigger, player) {
					player.addMark(event.name, 1, false);
				},
			},
		},
	},
	scls_shejian: {
		audio: "shejian",
		trigger: {
			player: "phaseDiscardEnd",
		},
		filter(event, player) {
			const cards = [];
			player.getHistory("lose", evt => {
				if (evt.type === "discard" && evt.getParent("phaseDiscard") === event) {
					cards.addArray(evt.cards2);
				}
			});
			if (!cards.length) {
				return false;
			}
			const suits = [];
			for (const card of cards) {
				const suit = get.suit(card);
				if (suits.includes(suit)) {
					return false;
				}
				suits.push(suit);
			}
			return true;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "弃置一名其他角色的一张牌", (card, player, target) => {
					if (player === target) {
						return false;
					}
					return target.countDiscardableCards(player, "he") > 0;
				})
				.set("ai", target => {
					const player = get.player();
					let att = get.attitude(player, target);
					if (att >= 0) {
						return 0;
					}
					if (target.countDiscardableCards(player, "h") > 0 && target.hasSkillTag("noh")) {
						att /= 6;
					}
					if (target.countDiscardableCards(player, "e") > 0 && target.hasSkillTag("noe")) {
						att /= 4;
					}
					return -att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discardPlayerCard(event.targets[0], "he", true);
		},
	},
};

export const translate = {
	scl_miheng: "SCL祢衡",
	scl_miheng_prefix: "SCL",
	scls_kuangcai: "狂才",
	scls_kuangcai_info: "出牌阶段，你使用牌无距离和次数限制；当你于出牌阶段阶段内使用牌时，你可以摸一张牌，若如此做，本回合你至多使用五张牌。",
	scls_shejian: "舌剑",
	scls_shejian_info: "弃牌阶段结束时，若你于此阶段弃置的牌花色均不相同，你可以弃置一名其他角色的一张牌。",
};

export const characterTitle = {
	scl_miheng: "完赋鹦飞",
};

export const rank = "ap";

export const rarity = "epic";
