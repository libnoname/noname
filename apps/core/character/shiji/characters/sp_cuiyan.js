import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_cuiyan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["spyajun", "spzundi"],
	},
};

export const skill = {
	//崔琰
	spyajun: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			let hs = player.getCards("h");
			return (
				hs.length > 0 &&
				!player.hasSkillTag("noCompareSource") &&
				player.hasHistory("gain", evt => {
					for (const i of evt.cards) {
						if (hs.includes(i)) {
							return true;
						}
					}
					return false;
				}) &&
				game.hasPlayer(current => current !== player && player.canCompare(current))
			);
		},
		async cost(event, trigger, player) {
			let cards = [];
			const hs = player.getCards("h");
			player.getHistory("gain", evt => {
				cards.addArray(evt.cards);
			});
			cards = cards.filter(i => hs.includes(i));
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt("spyajun"),
					prompt2: "操作提示：选择一张本回合新得到的牌作为拼点牌，然后选择一名拼点目标",
					cards: cards,
					filterCard(card) {
						return _status.event.cards.includes(card);
					},
					filterTarget(card, player, target) {
						return player.canCompare(target);
					},
					ai1(card) {
						return get.number(card) - get.value(card);
					},
					ai2(target) {
						return -get.attitude(_status.event.player, target) * Math.sqrt(5 - Math.min(4, target.countCards("h"))) * (target.hasSkillTag("noh") ? 0.5 : 1);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards: [card],
				targets: [target],
			} = event;
			const next = player.chooseToCompare(target);
			next.fixedResult ??= {};
			next.fixedResult[player.playerid] = card;
			const result = await next.forResult();
			if (result.bool) {
				const cards = [result.player, result.target].filterInD("d");
				if (cards.length) {
					const result2 = await player
						.chooseButton(["雅俊：是否将一张牌置于牌堆顶？", cards])
						.set("ai", button => {
							if (get.color(button.link) === "black") {
								return 1;
							}
							return 0;
						})
						.forResult();
					if (result2.bool && result2.links?.length) {
						const { links } = result2;
						game.log(player, "将", links, "置于牌堆顶");
						await game.cardsGotoPile(links, "insert");
					}
				}
			} else {
				player.addMark("spyajun_less", 1, false);
				player.addTempSkill("spyajun_less");
			}
		},
		group: "spyajun_draw",
		subSkill: {
			draw: {
				audio: "spyajun",
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				locked: false,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
			less: {
				onremove: true,
				charlotte: true,
				intro: { content: "手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("spyajun_less");
					},
				},
			},
		},
	},
	spzundi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		filterTarget: true,
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.judge().forResult();
			if (result.color) {
				switch (result.color) {
					case "black":
						await target.draw(3);
						break;

					case "red":
						await target.moveCard();
						break;

					default:
						break;
				}
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (target.canMoveCard(true)) {
						return 3;
					}
					return 1;
				},
			},
		},
	},
};

export const translate = {
	sp_cuiyan_prefix: "手杀",
	sp_cuiyan: "手杀崔琰",
	spyajun: "雅俊",
	spyajun_info: "①摸牌阶段，你令额定摸牌数+1。②出牌阶段开始时，你可以用一张本回合得到的牌与其他角色拼点。若你赢，则你可将其中一张拼点牌置于牌堆顶。若你没赢，你本回合的手牌上限-1。",
	spzundi: "尊嫡",
	spzundi_info: "出牌阶段限一次，你可以弃置一张手牌并选择一名角色，然后你进行判定。若结果为：黑色，其摸三张牌；红色，其可以移动场上的一张牌。",
	"#spyajun1": "君子如珩，缨绂有容！",
	"#spyajun2": "仁声未闻，岂可先计后兵！",
	"#spzundi1": "盖闻春秋之义，立子自当立长。",
	"#spzundi2": "五官将才德兼备，是以宜承正统。",
	"#sp_cuiyan:die": "生当如君子，死当追竹德……",
};

export const characterTitle = {
	sp_cuiyan: "伯夷之风",
};

export const rank = "b";

export const rarity = "rare";
