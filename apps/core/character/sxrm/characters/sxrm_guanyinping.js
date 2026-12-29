import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_guanyinping: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["sxrmyinmou", "sxrmquchi"],
	},
};

export const skill = {
	//关银屏
	sxrmyinmou: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter", "gainAfter"],
		},
		filter(event, player) {
			const evts = game.getGlobalHistory("everything", evt => {
				return evt?.sxrmConnectCardsMap?.has?.(player);
			});
			return evts.indexOf(event) == 0;
		},
		forced: true,
		locked: false,
		logTarget(event, player) {
			const map = event.sxrmConnectCardsMap;
			return Array.from(map.keys()).sortBySeat();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			const func = async target => {
				await target.draw(Math.min(5, targets.length));
			};
			await game.doAsyncInOrder(targets, func);
		},
		global: "sxrmyinmou_global",
		subSkill: {
			global: {
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					if (!player.hasSex("male") || !player.countCards("h", card => !get.is.connectedCard(card))) {
						return false;
					}
					return game.hasPlayer(current => {
						return current.hasSkill("sxrmyinmou") && current.countCards("h", card => !get.is.connectedCard(card));
					});
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget(get.prompt("sxrmyinmou"), "连接你与一名拥有〖姻谋〗的角色各一张未连接的手牌", (card, player, target) => {
							return target.hasSkill("sxrmyinmou") && target.countCards("h", card => !get.is.connectedCard(card));
						})
						.set("ai", target => {
							return get.attitude(get.player(), target) / (1 + target.countConnectedCards());
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0],
						connects = new Map();
					for (const current of [target, player].sortBySeat().toUniqued()) {
						const cards = current.getCards("h", card => !get.is.connectedCard(card));
						if (!current.isIn() || !cards.length) {
							continue;
						}
						const result =
							cards.length == 1
								? { bool: true, links: cards }
								: await player
										.choosePlayerCard(current, "h", true)
										.set("filterButton", button => {
											return !get.is.connectedCard(button.link);
										})
										.forResult();
						if (result?.bool) {
							connects.set(current, result.links);
						}
					}
					for (const [current, cards] of connects) {
						await current.connectCards(cards);
					}
				},
			},
		},
	},
	sxrmquchi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			const cards = target.getConnectedCards();
			let num = cards.length ? 2 : 1;
			if (cards.length) {
				await target.resetConnectedCards(cards);
			}
			const next = target.damage("fire");
			next.num = num;
			await next;
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target, "fire");
				},
			},
		},
	},
};

export const translate = {
	sxrm_guanyinping: "慢关银屏",
	sxrm_guanyinping_prefix: "慢",
	sxrmyinmou: "姻谋",
	sxrmyinmou_info: `一名男性角色的结束阶段，其可以连接你与其各一张未被${get.poptip("sxrm_connect")}的手牌。你每回合首次失去${get.poptip("sxrm_connect")}牌后，本次同时失去${get.poptip("sxrm_connect")}牌的角色依次摸X张牌（X为这些角色数且至多为5）。`,
	sxrmquchi: "驱斥",
	sxrmquchi_info: `出牌阶段限一次，你可以对一名角色造成1点火焰伤害，若其有${get.poptip("sxrm_connect")}牌，重置这些牌并令此伤害+1。`,
	"#sxrmyinmou1": "权子若想娶我，聘礼当为江东！",
	"#sxrmyinmou2": "尔等倾服我父，何不拱手臣服？",
	"#sxrmquchi1": "犬儿得虎女？梦中亦休要思！",
	"#sxrmquchi2": "吾父天神之姿，岂得小犬为婿？",
	"#sxrm_guanyinping:die": "鼠辈…竟敢偷袭荆州……",
};

export const characterTitle = {
	sxrm_guanyinping: "天骄虎女",
};

export const rank = "bm";

export const rarity = "rare";
