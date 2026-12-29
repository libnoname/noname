import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 8,
		skills: ["oljiuchi", "roulin", "benghuai", "olbaonue"],
		isZhugong: true,
	},
};

export const skill = {
	olbaonue: {
		audio: 2,
		zhuSkill: true,
		trigger: { global: "damageSource" },
		frequent: true,
		filter(event, player) {
			if (player == event.source || !event.source || event.source.group != "qun") {
				return false;
			}
			return player.hasZhuSkill("olbaonue", event.source);
		},
		getIndex: event => event.num,
		logTarget: "source",
		async content(event, trigger, player) {
			const next = player.judge(card => {
				if (get.suit(card) == "spade") {
					return 4;
				}
				return 0;
			});
			next.set("callback", async event => {
				if (event.judgeResult.suit == "spade") {
					await player.recover();
					if (get.position(event.judgeResult.card, true) == "o") {
						await player.gain(event.judgeResult.card, "gain2", "log");
					}
				}
			});
			next.judge2 = result => result.bool;
			await next;
		},
	},
	oljiuchi: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "jiu") {
					return Infinity;
				}
			},
		},
		audio: 2,
		enable: "chooseToUse",
		filterCard(card) {
			return get.suit(card) == "spade";
		},
		viewAs: { name: "jiu" },
		position: "hs",
		viewAsFilter(player) {
			return player.hasCard(card => get.suit(card) == "spade", "hs");
		},
		prompt: "将一张黑桃手牌当酒使用",
		check(cardx, player) {
			if (player && player == cardx.player) {
				return true;
			}
			if (_status.event.type == "dying") {
				return 1;
			}
			var player = _status.event.player;
			var shas = player.getCards("hs", function (card) {
				return card != cardx && get.name(card, player) == "sha";
			});
			if (!shas.length) {
				return -1;
			}
			if (shas.length > 1 && (player.getCardUsable("sha") > 1 || player.countCards("hs", "zhuge"))) {
				return 0;
			}
			shas.sort(function (a, b) {
				return get.order(b) - get.order(a);
			});
			var card = false;
			if (shas.length) {
				for (var i = 0; i < shas.length; i++) {
					if (shas[i] != cardx && lib.filter.filterCard(shas[i], player)) {
						card = shas[i];
						break;
					}
				}
			}
			if (card) {
				if (
					game.hasPlayer(function (current) {
						return (
							get.attitude(player, current) < 0 &&
							!current.hasShan() &&
							current.hp + current.countCards("h", { name: ["tao", "jiu"] }) > 1 + (player.storage.jiu || 0) &&
							player.canUse(card, current, true, true) &&
							!current.hasSkillTag("filterDamage", null, {
								player: player,
								card: card,
								jiu: true,
							}) &&
							get.effect(current, card, player) > 0
						);
					})
				) {
					return 4 - get.value(cardx);
				}
			}
			return -1;
		},
		ai: {
			threaten: 1.5,
		},
		trigger: { source: "damageEnd" },
		locked: false,
		forced: true,
		filter(event, player) {
			if (event.name == "chooseToUse") {
				return player.hasCard(card => get.suit(card) == "spade", "hs");
			}
			return event.card && event.card.name == "sha" && event.getParent(2).jiu == true && !player.isTempBanned("benghuai");
		},
		async content(event, trigger, player) {
			player.logSkill("oljiuchi");
			player.tempBanSkill("benghuai");
		},
	},
};

export const translate = {
	oljiuchi: "酒池",
	oljiuchi_info: `你可以将一张黑桃手牌当做【酒】使用。你使用【酒】无次数限制，且当你于回合内使用带有【酒】效果的【杀】造成伤害后，你令你的${get.poptip("benghuai")}失效直到回合结束。`,
	ol_dongzhuo: "界董卓",
	ol_dongzhuo_prefix: "界",
	olbaonue: "暴虐",
	olbaonue_info: "主公技，其他群雄角色造成1点伤害后，你可进行判定，若为♠，你回复1点体力并获得判定牌。",
	"#oljiuchi1": "好酒，痛快！",
	"#oljiuchi2": "某，千杯不醉！",
	"#olbaonue1": "天下群雄，唯我独尊！",
	"#olbaonue2": "吾乃人屠，当以兵为贡。",
	"#ol_dongzhuo:die": "地府……可有美人乎？",
	"#roulin_ol_dongzhuo1": "醇酒美人，幸甚乐甚！",
	"#roulin_ol_dongzhuo2": "这些美人，都可进贡。",
	"#benghuai_ol_dongzhuo1": "何人伤我？",
	"#benghuai_ol_dongzhuo2": "酒色伤身呐……",
};

export const characterTitle = {
	ol_dongzhuo: "祸乱朝纲",
};

export const rank = "b";

export const rarity = "rare";
