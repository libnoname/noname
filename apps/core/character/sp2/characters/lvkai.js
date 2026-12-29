import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvkai: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinfu_tunan", "xinfu_bijing"],
	},
};

export const skill = {
	xinfu_tunan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cards = get.cards(1, true);
			await target.viewCards(get.translation(player) + "对你发动了【图南】", cards);
			const [card] = cards;
			const bool1 = game.hasPlayer(function (current) {
				return target.canUse(card, current, false);
			});
			const bool2 = game.hasPlayer(function (current) {
				return target.canUse(get.autoViewAs({ name: "sha" }, [card]), current);
			});
			let result;
			if (bool1 && bool2) {
				result = await target
					.chooseControl(function () {
						return 0;
					})
					.set("choiceList", ["使用" + get.translation(cards) + "。（没有距离限制）", "将" + get.translation(cards) + "当做【杀】使用。"])
					.set("ai", function () {
						return _status.event.choice;
					})
					.set("choice", target.getUseValue(card, false) > target.getUseValue({ name: "sha", cards: cards }) ? 0 : 1)
					.forResult();
			} else if (bool1) {
				result = { index: 0 };
			} else if (bool2) {
				result = { index: 1 };
			} else {
				return;
			}
			if (typeof result.index == "number") {
				const { index } = result;
				if (index == 1) {
					await target.chooseUseTarget({ name: "sha" }, cards, true, false).set("viewAs", false);
				} else {
					await target.chooseUseTarget(card, true, false, "nodistance");
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target: 1,
			},
		},
	},
	xinfu_bijing: {
		audio: 2,
		subSkill: {
			lose: {
				trigger: {
					global: "phaseDiscardBegin",
				},
				audio: "xinfu_bijing",
				charlotte: true,
				filter(event, player) {
					if (event.player === player) {
						return false;
					}
					return (
						player.getHistory("lose", evt => {
							for (const i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("xinfu_bijing")) {
									return true;
								}
							}
						}).length > 0 && event.player.hasCards("he")
					);
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					await trigger.player.chooseToDiscard({ selectCard: 2, forced: true, position: "he" });
				},
				sub: true,
			},
			discard: {
				audio: "xinfu_bijing",
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.hasCard(card => card.hasGaintag("xinfu_bijing") && player.canRecast(card), "h");
				},
				async content(event, trigger, player) {
					await player.recast(player.getCards("h", card => card.hasGaintag("xinfu_bijing") && player.canRecast(card)));
				},
				sub: true,
			},
		},
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2(event.skill),
					position: "h",
					selectCard: [1, 2],
					ai: card => {
						if (card.name === "shan") {
							return 6;
						}
						return 6 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addGaintag(event.cards, "xinfu_bijing");
			player.addSkill("xinfu_bijing_lose");
			player.addSkill("xinfu_bijing_discard");
		},
	},
};

export const translate = {
	lvkai: "吕凯",
	xinfu_tunan: "图南",
	xinfu_tunan_info: "出牌阶段限一次，你可以令一名其他角色观看牌堆顶的一张牌，然后该角色选择一项：1.使用此牌（无距离限制）；2.将此牌当普通【杀】使用。",
	xinfu_bijing: "闭境",
	xinfu_bijing_info: "结束阶段，你可以选择至多两张手牌并标记为“闭境”，然后你获得如下效果：1.其他角色的弃牌阶段开始时，若你于本回合内失去过“闭境”，其弃置两张牌；2.准备阶段，你重铸所有“闭境”牌。",
	"#xinfu_tunan1": "敢问丞相，何时挥师南下？",
	"#xinfu_tunan2": "攻伐之道，一念之间。",
	"#xinfu_bijing1": "拒吴闭境，臣誓保永昌！",
	"#xinfu_bijing2": "一臣无二主，可战不可降！",
	"#lvkai:die": "守节不易，吾愿舍身为蜀……",
};

export const characterTitle = {
	lvkai: "铁心司南",
};

export const characterIntro = {
	lvkai: "吕凯（？―225年），字季平，永昌郡不韦县（今云南保山东北）人，三国时期蜀汉官员。初任永昌郡五官掾功曹。章武三年（223年），建宁太守雍闿反叛，投降吴国，吴国任雍闿为永昌太守，吕凯闭境抗拒雍闿。建兴三年（225年），丞相诸葛亮南征，表奏吕凯功劳，任命他为云南太守，封阳迁亭侯。吕凯还未上任，便被叛乱的少数民族杀害。",
};

export const rank = "bm";

export const rarity = "rare";
