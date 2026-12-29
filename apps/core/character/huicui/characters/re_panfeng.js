import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_panfeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinkuangfu"],
	},
};

export const skill = {
	//新潘凤
	xinkuangfu: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		delay: false,
		filterTarget(card, player, target) {
			if (player == target) {
				return (
					player.countCards("e", function (card) {
						return lib.filter.cardDiscardable(card, player);
					}) > 0
				);
			}
			return target.countDiscardableCards(player, "e") > 0;
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("e") > 0;
			});
		},
		useShaValue(player) {
			let cache = _status.event.getTempCache("xinkuangfu", "useShaValue");
			if (cache) {
				return cache;
			}
			let eff = -Infinity,
				odds = 0,
				tar = null;
			game.countPlayer(cur => {
				if (!player.canUse("sha", cur, false)) {
					return;
				}
				let eff2 = get.effect(cur, { name: "sha" }, player, player);
				if (eff2 < eff) {
					return;
				}
				let directHit = 1 - cur.mayHaveShan(player, "use", true, "odds");
				if (get.attitude(player, cur) > 0) {
					directHit = 1;
				} else {
					eff2 *= directHit;
				}
				if (eff2 <= eff) {
					return;
				}
				tar = cur;
				eff = eff2;
				odds = directHit;
			});
			_status.event.putTempCache("xinkuangfu", "useShaValue", {
				tar,
				eff,
				odds,
			});
			return { tar, eff, odds };
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (player == target) {
				await player.chooseToDiscard("e", true);
			} else {
				await player.discardPlayerCard(target, "e", true);
			}
			await player.chooseUseTarget("sha", true, false, "nodistance");
			const bool = game.hasPlayer2(current => {
				return current.getHistory("damage", evt => evt.getParent("xinkuangfu") == event).length > 0;
			});
			if (player == target && bool) {
				await player.draw(2);
			} else if (player != target && !bool) {
				await player.chooseToDiscard("h", 2, true);
			}
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) - 0.3;
			},
			result: {
				player(player, target) {
					let cache = lib.skill.xinkuangfu.useShaValue(player),
						eff = cache.eff / 10;
					if (player === target) {
						return 2 * cache.odds + eff;
					}
					return Math.min(2, player.countCards("h")) * (cache.odds - 1) + eff;
				},
				target(player, target) {
					let att = get.attitude(player, target),
						max = 0,
						min = 1;
					target.countCards("e", function (card) {
						var val = get.value(card, target);
						if (val > max) {
							max = val;
						}
						if (val < min) {
							min = val;
						}
					});
					if (att <= 0) {
						if (target.hasSkillTag("noe")) {
							return 2 - max / 3;
						}
						if (min <= 0) {
							return 1;
						}
						return -max / 3;
					}
					if (target.hasSkillTag("noe")) {
						return 2 - min / 4;
					}
					if (min <= 0) {
						return 1;
					}
					if (player === target) {
						let cache = lib.skill.xinkuangfu.useShaValue(player);
						return cache.eff / 10 - 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	re_panfeng: "潘凤",
	xinkuangfu: "狂斧",
	xinkuangfu_info: "出牌阶段限一次，你可选择：1，弃置装备区里的一张牌，你视为使用一张无距离和次数限制的【杀】。若此【杀】造成伤害，你摸两张牌。2，弃置一名其他角色装备区里的一张牌，你视为使用一张无距离和次数限制的【杀】。若此【杀】未造成伤害，你弃置两张手牌。",
	"#xinkuangfu1": "大斧到处，片甲不留！",
	"#xinkuangfu2": "你可接得住我一斧？",
	"#re_panfeng:die": "来者……可是魔将？",
};

export const characterTitle = {
	re_panfeng: "联军上将",
};

export const rank = "bp";

export const rarity = "rare";
