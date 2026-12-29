import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yjluoshen", "qingguo"],
	},
};

export const skill = {
	//用间篇豪华版盒子甄姬
	yjluoshen: {
		audio: "luoshen",
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			event.cards = [];
			while (true) {
				const judgeEvent = player.judge({
					judge(card) {
						const color = get.color(card);
						const parentEvent = get.event().getParent("yjluoshen");
						if (!parentEvent) {
							return 1;
						}
						if (!parentEvent.color) {
							parentEvent.color = color;
						} else if (parentEvent.color !== color) {
							return -1;
						}
						return 1;
					},
					judge2: result => result.bool,
				});
				if (get.mode() !== "guozhan" && !player.hasSkillTag("rejudge")) {
					judgeEvent.set("callback", async (event, trigger, player) => {
						if (get.position(event.card, true) === "o") {
							await player.gain({
								cards: [event.card],
								animate: "gain2",
							});
						}
					});
				} else {
					judgeEvent.set("callback", async event => {
						event.getParent().orderingCards.remove(event.card);
					});
				}
				const judgeResult = await judgeEvent.forResult();
				if (judgeResult.judge <= 0) {
					event.cards = event.cards.filter(card => get.position(card, true) === "o");
					if (event.cards.length) {
						await player.gain({ cards: event.cards, animate: "gain2" });
					}
					return;
				}
				event.cards.push(judgeResult.card);
				const continueResult = await player.chooseBool({ prompt: "是否再次发动【洛神】？" }).set("frequentSkill", "yjluoshen").forResult();
				if (!continueResult.bool) {
					if (event.cards.length) {
						await player.gain({ cards: event.cards, animate: "gain2" });
					}
					return;
				}
			}
		},
	},
};

export const translate = {
	yj_zhenji: "用间甄宓",
	yj_zhenji_prefix: "用间",
	yjluoshen: "洛神",
	yjluoshen_info: "准备阶段，你可以判定并获得判定牌，且可重复此流程直到结果的颜色不同。",
};

export const characterTitle = {
	yj_zhenji: "皎月莲香",
};

export const rank = "am";

export const rarity = "epic";
