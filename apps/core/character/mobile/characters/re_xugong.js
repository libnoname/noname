import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xugong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rebiaozhao", "yechou"],
		doubleGroup: ["wu", "qun"],
		dieAudios: ["xugong"],
	},
};

export const skill = {
	rebiaozhao: {
		audio: "biaozhao",
		// intro: {
		// 	content: "expansion",
		// 	markcount: "expansion",
		// },
		trigger: {
			player: "phaseJieshuBegin",
		},
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 0 && !player.getExpansions("rebiaozhao").length;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard("he", get.prompt("rebiaozhao"), "将一张牌置于武将牌上作为“表”")
				.set("ai", function (card) {
					return 6 - get.value(card);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("rebiaozhao");
				const addExpansionEvent = player.addToExpansion(player, result.cards);
				addExpansionEvent.gaintag.add("rebiaozhao");
				await addExpansionEvent;
			}
		},
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				var content = player.getExpansions("rebiaozhao");
				if (content && content.length) {
					if (player == game.me || player.isUnderControl()) {
						dialog.addAuto(content);
					} else {
						return "共有" + get.cnNumber(content.length) + "张表";
					}
				}
			},
			content(content, player) {
				var content = player.getExpansions("rebiaozhao");
				if (content && content.length) {
					if (player == game.me || player.isUnderControl()) {
						return get.translation(content);
					}
					return "共有" + get.cnNumber(content.length) + "张表";
				}
			},
		},
		ai: {
			notemp: true,
		},
		group: ["rebiaozhao2", "rebiaozhao3"],
	},
	rebiaozhao2: {
		trigger: {
			global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		forced: true,
		audio: "biaozhao",
		sourceSkill: "rebiaozhao",
		filter(event, player) {
			var cards = player.getExpansions("rebiaozhao"),
				cards2 = event.getd();
			if (!cards.length || !cards2.length) {
				return false;
			}
			var num = get.number(cards[0]);
			var cards = event.getd();
			for (var card of cards) {
				if (get.number(card) == num) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			player.loseToDiscardpile(player.getExpansions("rebiaozhao"));
			player.loseHp();
		},
	},
	rebiaozhao3: {
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		forced: true,
		charlotte: true,
		audio: "biaozhao",
		sourceSkill: "rebiaozhao",
		filter(event, player) {
			return player.getExpansions("rebiaozhao").length > 0;
		},
		async content(event, trigger, player) {
			await player.loseToDiscardpile(player.getExpansions("rebiaozhao"));
			const result = await player
				.chooseTarget("令一名角色摸三张牌并回复1点体力", true)
				.set("ai", function (target) {
					var num = 2;
					if (target.isDamaged()) {
						num++;
					}
					return num * get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target, "green");
				await target.draw(3);
				await target.recover();
			}
		},
	},
};

export const translate = {
	re_xugong: "手杀许贡",
	re_xugong_prefix: "手杀",
	rebiaozhao: "表召",
	rebiaozhao_info: "结束阶段，你可以将一张牌置于武将牌上，称为「表」。当有一张与「表」点数相同的牌进入弃牌堆后，你将「表」置入弃牌堆并失去1点体力。准备阶段，若你的武将牌上有「表」，则你移去「表」并选择一名角色，该角色回复1点体力并摸三张牌。",
	rebiaozhao2: "表召",
	rebiaozhao2_info: "",
	rebiaozhao3: "表召",
	rebiaozhao3_info: "",
};

export const characterTitle = {
	re_xugong: "独计击流",
};

export const rank = "bm";

export const rarity = "rare";
