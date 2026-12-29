import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["reqianxun", "relianying"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	reqianxun: {
		audio: 2,
		trigger: {
			target: "useCardToBegin",
			player: "judgeBefore",
		},
		filter(event, player) {
			if (player.countCards("h") == 0) {
				return false;
			}
			if (event.getParent().name == "phaseJudge") {
				return true;
			}
			if (event.name == "judge") {
				return false;
			}
			if (event.targets && event.targets.length > 1) {
				return false;
			}
			if (event.card && get.type(event.card) == "trick" && event.player != player) {
				return true;
			}
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			if (!cards.length) {
				return;
			}
			const next = player.addToExpansion(cards, "giveAuto", player);
			next.gaintag.add("reqianxun2");
			await next;
			player.addSkill("reqianxun2");
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player == target || !target.hasFriend()) {
						return;
					}
					var type = get.type(card);
					var nh = Math.min(
						target.countCards(),
						game.countPlayer(i => get.attitude(target, i) > 0)
					);
					if (type == "trick") {
						if (!get.tag(card, "multitarget") || get.info(card).singleCard) {
							if (get.tag(card, "damage")) {
								return [1.5, nh - 1];
							}
							return [1, nh];
						}
					} else if (type == "delay") {
						return [0.5, 0.5];
					}
				},
			},
		},
	},
	reqianxun2: {
		trigger: { global: "phaseEnd" },
		forced: true,
		audio: false,
		sourceSkill: "reqianxun",
		async content(event, trigger, player) {
			const cards = player.getExpansions("reqianxun2");
			if (cards.length) {
				await player.gain(cards, "draw");
			}
			player.removeSkill("reqianxun2");
		},
		intro: {
			mark(dialog, storage, player) {
				var cards = player.getExpansions("reqianxun2");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return "共有" + get.cnNumber(cards.length) + "张牌";
				}
			},
			markcount: "expansion",
		},
	},
	relianying: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		direct: true,
		filter(event, player) {
			if (player.countCards("h")) {
				return false;
			}
			var evt = event.getl(player);
			return evt && evt.hs && evt.hs.length;
		},
		async content(event, trigger, player) {
			const num = trigger.getl(player).hs.length;
			const result = await player
				.chooseTarget(get.prompt("relianying"), "令至多" + get.cnNumber(num) + "名角色各摸一张牌", [1, num])
				.set("ai", function (target) {
					const player = _status.event.player;
					if (player == target) {
						return get.attitude(player, target) + 10;
					}
					return get.attitude(player, target);
				})
				.forResult();
			if (!result?.bool) return;
			player.logSkill("relianying", result.targets);
			await game.asyncDraw(result.targets);
			await game.delay();
		},
		ai: {
			threaten: 0.8,
			effect: {
				player_use(card, player, target) {
					if (player.countCards("h") === 1) {
						return [1, 0.8];
					}
				},
				target(card, player, target) {
					if (get.tag(card, "loseCard") && target.countCards("h") === 1) {
						return 0.5;
					}
				},
			},
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player) {
				return player.countCards("h") === 1;
			},
		},
	},
};

export const translate = {
	re_luxun: "界陆逊",
	re_luxun_prefix: "界",
	reqianxun: "谦逊",
	reqianxun2: "谦逊",
	relianying: "连营",
	reqianxun_info: "每当一张延时类锦囊牌或其他角色使用的普通锦囊牌生效时，若你是此牌的唯一目标，你可以将所有手牌置于你的武将牌上，若如此做，此回合结束时，你获得你武将牌上的所有牌。",
	relianying_info: "当你失去最后的手牌时，你可以令至多X名角色各摸一张牌（X为你此次失去的手牌数）。",
	"#reqianxun1": "满招损，谦受益。",
	"#reqianxun2": "谦谦君子，温润如玉。",
	"#relianying1": "生生不息，源源不绝。",
	"#relianying2": "失之淡然，得之坦然。",
	"#re_luxun:die": "我的未竟之业……",
};

export const characterTitle = {
	re_luxun: "江陵侯",
};

export const rank = "bm";

export const rarity = "junk";
