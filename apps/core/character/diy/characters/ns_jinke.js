import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_jinke: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["nspinmin", "nsshishou"],
		names: "姜|荆轲",
	},
};

export const skill = {
	nspinmin: {
		trigger: { player: "dieBefore" },
		forced: true,
		filter(event, player) {
			return player.maxHp > 0 && event.getParent().name != "giveup";
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.hp = 1;
			player.update();
			if (_status.currentPhase == player) {
				const num = 4;
				if (!player.hasSkill("nspinmin_used") && player.maxHp < num) {
					player.gainMaxHp(true);
					player.addTempSkill("nspinmin_used");
				}
			} else {
				await player.loseMaxHp(true);
			}
		},
		subSkill: {
			used: {},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "save")) {
						if (_status.currentPhase == player) {
							return 0;
						}
						if (target.maxHp > 1 && player != target) {
							return 0;
						}
					}
					if (get.tag(card, "recover")) {
						if (_status.currentPhase == player) {
							return 0;
						}
					}
				},
			},
		},
	},
	nsshishou: {
		trigger: { player: "loseEnd" },
		forced: true,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			for (var i = 0; i < event.cards.length; i++) {
				if (event.cards[i].original == "h") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			await player.loseHp();
			await player.draw();
		},
		group: "nsshishou_use",
		subSkill: {
			use: {
				mod: {
					cardEnabled(card, player) {
						if (_status.currentPhase != player) {
							return;
						}
						if (get.cardCount(true, player) >= 4) {
							return false;
						}
					},
				},
			},
		},
		ai: {
			neg: true,
		},
	},
};

export const translate = {
	ns_jinke: "荆轲",
	nspinmin: "拼命",
	nspinmin_info: "锁定技，当你于回合内死亡时，你不死亡并增加1点体力上限（每回合最多增加1点且不能超过4）；当你于回合外死亡时，你不死亡并减少1点体力上限（体力上限为0会导致你死亡）。",
	nsshishou: "失手",
	nsshishou_info: "锁定技，当你于回合内失去手牌时，你失去1点体力并摸一张牌；你回合内使用的牌数不能超过4。",
};

export const characterTitle = {
	ns_jinke: "#p哎别管我是谁",
};

export const rank = "b";

export const rarity = "rare";
