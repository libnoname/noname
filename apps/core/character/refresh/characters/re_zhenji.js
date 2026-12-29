import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhenji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["reluoshen", "qingguo"],
	},
};

export const skill = {
	reluoshen: {
		audio: 2,
		locked: false,
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			player.addTempSkill("reluoshen_add");

			const cards = new Set();
			let continuing = false;
			do {
				const next = player.judge({
					judge(card) {
						return get.color(card) === "black" ? 1.5 : -1.5;
					},
					judge2(result) {
						return result.bool;
					},
				});

				if (get.mode() !== "guozhan" && !player.hasSkillTag("rejudge")) {
					next.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.color === "black" && get.position(event.card, true) === "o") {
							await player.gain({
								cards: [event.card],
								gaintag: ["reluoshen"],
							});
						}
					});
				} else {
					next.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.color === "black") {
							event.getParent().orderingCards.remove(event.card);
						}
					});
				}

				const result = await next.forResult();

				if (!result.bool) {
					break;
				}

				cards.add(result.card);
				const continueResult = await player.chooseBool({ prompt: "是否继续进行判定？" }).set("frequentSkill", "reluoshen").forResult();
				continuing = continueResult.bool;
			} while (continuing);

			const gainning = [...cards].filter(card => get.position(card, true) === "o");
			if (gainning.length) {
				await player.gain({
					cards: gainning,
					animate: "gain2",
					gaintag: ["reluoshen"],
				});
			}
		},
		subSkill: {
			add: {
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("reluoshen")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("reluoshen")) {
							return false;
						}
					},
				},
				onremove(player) {
					player.removeGaintag("reluoshen");
				},
			},
		},
	},
};

export const translate = {
	re_zhenji: "界甄宓",
	re_zhenji_prefix: "界",
	reluoshen: "洛神",
	reluoshen_info: `准备阶段，你可以进行判定，若结果为黑色则获得此判定牌，且可重复此流程直到出现红色的判定结果。你因此技能得到的牌不计入当前回合的手牌上限。`,
	reluoshen_info_guozhan: `准备阶段，你可以进行判定，若为黑色则可以继续判定，直到出现红色。然后你获得所有黑色的判定牌。你因此技能得到的牌不计入当前回合的手牌上限（结果为黑色的判定牌于此过程中不会进入弃牌堆）。`,
	"#reluoshen1": "屏翳收风，川后静波。",
	"#reluoshen2": "冯夷鸣鼓，女娲清歌。",
	"#re_zhenji:die": "出亦复何苦，入亦复何愁……",
};

export const characterTitle = {
	re_zhenji: "轻云蔽月",
};

export const rank = "bm";

export const rarity = "rare";
