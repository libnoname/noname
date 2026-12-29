import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_xuhuang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinxhzhiyan"],
	},
};

export const skill = {
	xinxhzhiyan: {
		audio: "xhzhiyan",
		enable: "phaseUse",
		filter(event, player) {
			const list = player.getStorage("xinxhzhiyan_used");
			return (!list.includes("give") && player.countCards("h") > player.hp) || (!list.includes("draw") && player.countCards("h") < player.maxHp);
		},
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			const list = player.getStorage("xinxhzhiyan_used");
			if (list.includes("give")) {
				return 0;
			}
			var num = Math.max(0, player.countCards("h") - player.hp);
			if (ui.selected.cards.length || !list.includes("draw") || player.countCards("h") >= player.maxHp) {
				return [num, num];
			}
			return [0, num];
		},
		filterTarget: lib.filter.notMe,
		selectTarget() {
			if (ui.selected.cards.length) {
				return [1, 1];
			}
			return [0, 0];
		},
		check(card) {
			var player = _status.event.player;
			var checkx = function (card) {
				if (
					player.getUseValue(card, null, true) <= 0 &&
					game.hasPlayer(function (current) {
						return current != player && get.value(card, current) > 0 && get.attitude(player, current) > 0;
					})
				) {
					return 2;
				}
				return 1;
			};
			if (
				player.countCards("h", function (card) {
					return checkx(card) > 0;
				}) <
				player.countCards("h") - player.hp
			) {
				return 0;
			}
			return checkx(card);
		},
		delay: false,
		discard: false,
		lose: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const bool = event.cards?.length > 0;
			player.addTempSkill("xinxhzhiyan_used", "phaseUseEnd");
			if (!bool) {
				player.markAuto("xinxhzhiyan_used", "draw");
				player.addTempSkill("xinxhzhiyan_false", "phaseUseEnd");
				player.draw(player.maxHp - player.countCards("h"));
			} else {
				player.markAuto("xinxhzhiyan_used", "give");
				player.give(event.cards, event.target);
			}
		},
		ai: {
			order(obj, player) {
				if (player.countCards("h") > player.hp) {
					return 10;
				}
				return 0.5;
			},
			result: {
				player(player, target) {
					if (!ui.selected.cards.length && player.countCards("h") < player.maxHp) {
						return 1;
					}
					return 0;
				},
				target: 1,
			},
		},
	},
	xinxhzhiyan_used: {
		charlotte: true,
		onremove: true,
	},
	xinxhzhiyan_false: {
		mod: {
			playerEnabled(card, player, target) {
				if (player != target && (!get.info(card) || !get.info(card).singleCard || !ui.selected.targets.length)) {
					return false;
				}
			},
		},
		charlotte: true,
		mark: true,
		intro: {
			content: "不能对其他角色使用牌",
		},
	},
};

export const translate = {
	yj_xuhuang: "☆徐晃",
	yj_xuhuang_prefix: "☆",
	xinxhzhiyan: "治严",
	xinxhzhiyan_false: "治严",
	xinxhzhiyan_info: "出牌阶段每项各限一次，若你的手牌数：大于体力值，则你可以将X张手牌交给一名其他角色（X为你的手牌数与体力值之差）；小于体力上限，则你可以摸X张牌且本阶段内不能再对其他角色使用牌。（X为你的手牌数与体力上限之差）",
	"#yj_xuhuang:die": "唉，明主未遇，大功未成……",
	"#xhzhiyan1": "治军严谨，方得精锐之师。",
	"#xhzhiyan2": "精兵当严于律己，束身自修。",
};

export const characterTitle = {
	yj_xuhuang: "沉详性严",
};

export const rank = "bp";

export const rarity = "rare";
