import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_huban: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcchongyi"],
	},
};

export const skill = {
	//胡班
	dcchongyi: {
		audio: 2,
		init: () => {
			game.addGlobalSkill("dcchongyi_ai");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("dcchongyi", null, null, false), true)) {
				game.removeGlobalSkill("dcchongyi_ai");
			}
		},
		trigger: { global: "useCard" },
		logTarget: "player",
		filter(event, player) {
			if (event.card.name !== "sha" || !event.player.isIn()) {
				return false;
			}
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== event.player) {
				return false;
			}
			const firstUse = event.player.getHistory("useCard").find(evtx => evtx.getParent("phaseUse") === evt);
			return firstUse === event;
		},
		prompt2: event => "令其摸两张牌，且使用【杀】的次数上限+1",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			await target.draw(2);
			target.addMark("dcchongyi_sha", 1, false);
			target.addTempSkill("dcchongyi_sha");
		},
		group: "dcchongyi_end",
		subSkill: {
			ai: {
				mod: {
					aiOrder(player, card, num) {
						if (card.name !== "sha") {
							return;
						}
						const evt = _status.event.getParent("phaseUse");
						if (!evt || evt.player !== player) {
							return;
						}
						if (player.hasHistory("useCard", evtx => evtx.getParent("phaseUse") === evt)) {
							return;
						}
						if (game.hasPlayer(current => current.hasSkill("dcchongyi") && get.attitude(player, current) >= 0)) {
							return num + 10;
						}
					},
				},
				trigger: { player: "dieAfter" },
				filter: () => !game.hasPlayer(i => i.hasSkill("dcchongyi", null, null, false), true),
				silent: true,
				forceDie: true,
				content: async () => {
					game.removeGlobalSkill("dcchongyi_ai");
				},
			},
			end: {
				audio: "dcchongyi",
				trigger: { global: "phaseUseEnd" },
				logTarget: "player",
				filter(event, player) {
					if (!event.player.isIn()) {
						return false;
					}
					const history = event.player.getHistory("useCard", evt => evt.getParent("phaseUse") === event);
					return history.length && history[history.length - 1].card.name === "sha";
				},
				prompt2(event, player) {
					const target = event.player;
					const history = target.getHistory("useCard", evt => evt.getParent("phaseUse") === event);
					const evt = history.lastItem;
					const cards = evt.cards.filterInD("d");
					let str = `令${get.translation(target)}本回合的手牌上限+1`;
					if (cards.length) {
						str += `，然后你获得${get.translation(cards)}`;
					}
					str += "。";
					return str;
				},
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					target.addMark("dcchongyi_keep", 1, false);
					target.addTempSkill("dcchongyi_keep");
					const history = target.getHistory("useCard", evt => evt.getParent("phaseUse") === trigger);
					const evt = history.lastItem;
					const cards = evt.cards.filterInD("d");
					if (!cards.length) {
						await game.delayx();
						return;
					}
					await player.gain({ cards, animate: "gain2" });
				},
			},
			sha: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("dcchongyi_sha");
						}
					},
				},
				onremove: true,
				intro: { content: "使用【杀】的次数上限+#" },
			},
			keep: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("dcchongyi_keep");
					},
				},
				onremove: true,
				intro: { content: "手牌上限+#" },
			},
		},
	},
};

export const translate = {
	dc_huban: "胡班",
	dcchongyi: "崇义",
	dcchongyi_info: "①一名角色使用【杀】时，若此牌是其于当前出牌阶段内使用的第一张牌，则你可以令其摸两张牌，且其本回合使用【杀】的次数上限+1。②一名角色的出牌阶段结束时，若其于此阶段内使用的最后一张牌为【杀】，则你可以令其本回合的手牌上限+1，然后你获得此【杀】。",
	"#dcchongyi1": "班虽卑微，亦知何为大义。",
	"#dcchongyi2": "大义当头，且助君一臂之力。",
	"#dc_huban:die": "行义而亡，虽死无憾……",
};

export const characterTitle = {
	dc_huban: "血火照路",
};

export const rank = "bp";

export const rarity = "rare";
