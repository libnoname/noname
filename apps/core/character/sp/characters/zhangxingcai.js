import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangxingcai: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["shenxian", "qiangwu"],
	},
};

export const skill = {
	shenxian: {
		audio: 2,
		trigger: { global: ["loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.type != "discard" || _status.currentPhase == player || event.getlx === false) {
				return false;
			}
			if (event.name == "lose" && event.player == player) {
				return false;
			}
			if (player.hasSkill("shenxian2")) {
				return false;
			}
			var cards = event.cards.slice(0);
			var evt = event.getl(player);
			if (evt && evt.cards) {
				cards.removeArray(evt.cards);
			}
			for (var i = 0; i < cards.length; i++) {
				if (get.type(cards[i], null, event.hs && event.hs.includes(cards[i]) ? event.player : false) == "basic" && cards[i].original != "j") {
					return true;
				}
			}
			return false;
		},
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			if (trigger.delay == false) {
				await game.delay();
			}
			const drawNext = player.draw();
			if (event.name == "shenxian") {
				player.addTempSkill("shenxian2");
			}
			await drawNext;
		},
		ai: {
			threaten: 1.5,
		},
	},
	shenxian2: { charlotte: true },
	qiangwu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			const result = await player
				.judge(card => {
					if (
						game.hasPlayer(cur => {
							return get.event().player.canUse("sha", cur);
						})
					) {
						return get.number(card);
					}
					return 1 / get.number(card);
				})
				.forResult();
			player.storage.qiangwu = result.number;
			player.addTempSkill("qiangwu3", "phaseUseEnd");
		},
		ai: {
			result: {
				player: 1,
			},
			order: 11,
		},
	},
	qiangwu3: {
		mod: {
			targetInRange(card, player) {
				if (card.name == "sha") {
					const num = get.number(card);
					if (num == "unsure" || num < player.storage.qiangwu) {
						return true;
					}
				}
			},
			cardUsable(card, player) {
				if (card.name == "sha") {
					const num = get.number(card);
					if (num == "unsure" || num > player.storage.qiangwu) {
						return true;
					}
				}
			},
		},
		trigger: { player: "useCard1" },
		sourceSkill: "qiangwu",
		filter(event, player) {
			if (_status.currentPhase == player && event.card.name == "sha" && get.number(event.card) > player.storage.qiangwu && event.addCount !== false) {
				return true;
			}
			return false;
		},
		forced: true,
		popup: false,
		firstDo: true,
		async content(event, trigger, player) {
			trigger.addCount = false;
			if (player.stat[player.stat.length - 1].card.sha > 0) {
				player.stat[player.stat.length - 1].card.sha--;
			}
		},
	},
};

export const translate = {
	zhangxingcai: "张星彩",
	shenxian: "甚贤",
	qiangwu: "枪舞",
	qiangwu_info: "出牌阶段限一次，你可以进行判定。若如此做，直到回合结束，你使用点数小于判定结果的【杀】时不受距离限制，且你使用点数大于判定结果的【杀】时无使用次数限制。",
	shenxian_info: "每名角色的回合限一次，你的回合外，当有其他角色因弃置而失去基本牌时，你可以摸一张牌。",
	"#shenxian1": "抚慰军心，以安国事。",
	"#shenxian2": "愿尽己力，为君分忧。",
	"#qiangwu1": "咆哮沙场，万夫不敌！",
	"#qiangwu2": "父亲未尽之业，由我继续！",
	"#zhangxingcai:die": "复兴汉室之路，臣妾再也不能陪伴左右了……",
};

export const characterTitle = {
	zhangxingcai: "敬哀皇后",
};

export const characterIntro = {
	zhangxingcai: "蜀名将张飞与夏侯氏所生之女，刘禅的妻子，史上称为“敬哀皇后”。",
};

export const rank = "bp";

export const rarity = "rare";
