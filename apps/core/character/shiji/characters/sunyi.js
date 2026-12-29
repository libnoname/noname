import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zaoli"],
	},
};

export const skill = {
	//孙翊
	zaoli: {
		trigger: { player: "phaseBegin" },
		audio: 2,
		forced: true,
		filter(event, player) {
			return player.hasMark("zaoli");
		},
		async content(event, trigger, player) {
			const num = player.storage.zaoli;
			player.removeMark("zaoli", num);
			const result = player.hasCards("he")
				? await player
						.chooseToDiscard({
							prompt: "躁厉：弃置至少一张牌",
							selectCard: [1, Infinity],
							position: "he",
							forced: true,
							allowChooseAll: true,
							ai(card) {
								return card.hasGaintag("zaoli") ? 1 : 5 - get.value(card);
							},
						})
						.forResult()
				: { bool: false, cards: [] };
			await player.draw(num + (result.bool ? result.cards?.length : 0));
			if (num > 2) {
				await player.loseHp();
			}
		},
		mod: {
			cardEnabled2(card, player) {
				if (player.isPhaseUsing() && get.itemtype(card) === "card" && card.hasGaintag("zaoli")) {
					return false;
				}
			},
		},
		group: ["zaoli_add", "zaoli_count"],
		init(player) {
			if (player === _status.currentPhase) {
				const gains = player.getHistory("gain").flatMap(evt => evt.cards);
				const hs = player.getCards("h", card => !gains.includes(card));
				if (hs.length) {
					player.addGaintag(hs, "zaoli");
				}
			}
		},
		onremove(player) {
			player.removeGaintag("zaoli");
			delete player.storage.zaoli;
		},
		intro: { content: "mark" },
		subSkill: {
			add: {
				audio: "zaoli",
				trigger: { player: ["useCard", "respond"] },
				forced: true,
				filter(event, player) {
					return (
						player.countMark("zaoli") < 4 &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evt.hs && evt.hs.length > 0 && evtx === event;
						})
					);
				},
				async content(event, trigger, player) {
					player.addMark("zaoli", 1);
				},
			},
			count: {
				trigger: { global: "phaseBeginStart" },
				forced: true,
				firstDo: true,
				silent: true,
				filter(event, player) {
					if (player === event.player) {
						return player.hasCards("h");
					}
					return player.hasCard(card => card.hasGaintag("zaoli"));
				},
				async content(event, trigger, player) {
					if (player === trigger.player) {
						player.addGaintag(player.getCards("h"), "zaoli");
					} else {
						player.removeGaintag("zaoli");
					}
				},
			},
		},
	},
};

export const translate = {
	sunyi_prefix: "手杀",
	sunyi: "手杀孙翊",
	zaoli: "躁厉",
	zaoli_info: "锁定技。①你不能于出牌阶段使用或打出你手牌中不为本回合得到的牌。②当你使用或打出手牌时，你获得一个“厉”（至多4个）。③回合开始时，若你有“厉”，则你移去所有“厉”并弃置任意张牌，然后摸X+Y张牌。若X大于2，你失去1点体力（X为你移去的标记数，Y为你弃置的牌数）。",
	"#zaoli1": "喜怒不形于色，诈伪要明之徒。",
	"#zaoli2": "摇舌鼓唇，竖子是之也！",
	"#sunyi:die": "叛我贼子，虽死亦不饶之……",
};

export const characterTitle = {
	sunyi: "骁悍激躁",
};

export const rank = "c";

export const rarity = "rare";
