import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["luoshen", "qingguo"],
	},
};

export const skill = {
	luoshen: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			event.cards ??= [];
			while (true) {
				const judgeEvent = player.judge({
					judge(card) {
						if (get.color(card) == "black") {
							return 1.5;
						}
						return -1.5;
					},
					judge2(result) {
						return result.bool;
					},
				});
				if (get.mode() !== "guozhan" && !player.hasSkillTag("rejudge")) {
					judgeEvent.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.color === "black" && get.position(event.card, true) === "o") {
							await player.gain({
								cards: [event.card],
								animate: "gain2",
							});
						}
					});
				} else {
					judgeEvent.set("callback", async event => {
						if (event.judgeResult.color === "black") {
							event.getParent().orderingCards.remove(event.card);
						}
					});
				}
				const result = await judgeEvent.forResult();
				if (!result?.bool || !result.card) {
					break;
				}

				event.cards.push(result.card);
				const result2 = await player
					.chooseBool({
						prompt: "是否再次发动【洛神】？",
					})
					.set("frequentSkill", "luoshen")
					.forResult();
				if (!result2?.bool) {
					break;
				}
			}
			if (event.cards.someInD()) {
				await player.gain({
					cards: event.cards.filterInD(),
					animate: "gain2",
				});
			}
		},
	},
	qingguo: {
		mod: {
			aiValue(player, card, num) {
				if (get.name(card) != "shan" && get.color(card) != "black") {
					return;
				}
				const cards = player.getCards("hs", card => get.name(card) == "shan" || get.color(card) == "black");
				cards.sort((a, b) => {
					return (get.name(b) == "shan" ? 1 : 2) - (get.name(a) == "shan" ? 1 : 2);
				});
				const geti = () => {
					if (cards.includes(card)) {
						cards.indexOf(card);
					}
					return cards.length;
				};
				if (get.name(card) == "shan") {
					return Math.min(num, [6, 4, 3][Math.min(geti(), 2)]) * 0.6;
				}
				return Math.max(num, [6.5, 4, 3][Math.min(geti(), 2)]);
			},
			aiUseful(...args) {
				return lib.skill.qingguo.mod?.aiValue?.(...args) ?? 0;
			},
		},
		locked: false,
		audio: 2,
		audioname: ["sb_zhenji"],
		audioname2: {
			re_zhenji: "reqingguo",
		},
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard(card) {
			return get.color(card) === "black";
		},
		viewAs: { name: "shan" },
		viewAsFilter(player) {
			if (!player.hasCards("hs", { color: "black" })) {
				return false;
			}
		},
		position: "hs",
		prompt: "将一张黑色手牌当闪使用或打出",
		check() {
			return 1;
		},
		ai: {
			order: 3,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.hasCards("hs", { color: "black" })) {
					return false;
				}
			},
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondShan") && current < 0) {
						return 0.6;
					}
				},
			},
		},
	},
};

export const translate = {
	zhenji: "甄宓",
	luoshen: "洛神",
	qingguo: "倾国",
	luoshen_info: "准备阶段，你可以判定。若结果为黑色，你获得判定牌。你可重复此流程，直到出现红色的判定结果。",
	luoshen_info_guozhan: "准备阶段，你可以判定。若结果为黑色，则可以继续判定，直到出现红色的判定牌。然后你获得所有黑色的判定牌。（判定结果为黑色的牌在此过程中不会进入弃牌堆）",
	qingguo_info: "你可以将一张黑色手牌当做【闪】使用或打出。",
	"#luoshen1": "髣髴兮若轻云之蔽月。",
	"#luoshen2": "飘飖兮若流风之回雪。",
	"#qingguo1": "凌波微步，罗袜生尘。",
	"#qingguo2": "体迅飞凫，飘忽若神。",
	"#zhenji:die": "悼良会之永绝兮，哀一逝而异乡……",
};

export const characterTitle = {
	zhenji: "薄幸的美人",
};

export const characterIntro = {
	zhenji: "中山无极人，别称甄洛或甄宓，谥号文昭甄皇后。魏文帝曹丕的正室。懂诗文，有倾国倾城之貌，《洛神赋》即是曹植为她所作。",
};

export const rank = "d";

export const rarity = "junk";
