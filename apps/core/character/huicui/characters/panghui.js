import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	panghui: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["dcyiyong", "dcsuchou"],
	},
};

export const skill = {
	//庞会
	dcyiyong: {
		audio: 2,
		trigger: {
			source: "damageBegin1",
		},
		//usable:2,
		filter(event, player) {
			return player.countDiscardableCards(player, "he") > 0 && player != event.player;
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0 && player.countCards("he", card => lib.filter.cardDiscardable(card, player, "dcyiyong") && get.value(card, player) < 7) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const list = [player];
			if (trigger.player.countDiscardableCards(trigger.player, "he") > 0) {
				list.push(trigger.player);
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			const result = await player
				.chooseCardOL(list, "he", true, [1, Infinity], "异勇：弃置任意张牌", (card, player, target) => {
					return lib.filter.cardDiscardable(card, player, "dcyiyong");
				})
				.set("allowChooseAll", true)
				.set("ai", card => {
					const evt = _status.event.getParent(2);
					const evtx = _status.event.getParent();
					const source = evt.player,
						player = _status.event.player,
						target = evtx.list[1];
					if (!target) {
						return get.unuseful(card);
					}
					if (player == source) {
						let total = 0,
							need = 0;
						target.countCards("he", card => {
							if (lib.filter.cardDiscardable(card, target, "dcyiyong") && get.value(card) < 5) {
								need += get.number(card);
							}
						});
						for (const i of ui.selected.cards) {
							total += get.number(i);
						}
						if (total >= need + 5) {
							return 0;
						}
						let val = 6;
						if (
							target.hp <= 2 &&
							!target.hasSkillTag("filterDamage", null, {
								player: player,
								card: evt.getTrigger().card,
							})
						) {
							val += 2 + get.number(card) / 5;
						}
						if (target.countCards("he", card => get.value(card) < 5) >= 3) {
							val -= 3 + get.number(card) / 5;
						}
						return val - get.value(card);
					}
					if (ui.selected.cards.length > 1 && ui.selected.cards.length + 2 >= source.countCards("he")) {
						return 0;
					}
					if (
						player.hp <= 2 &&
						!target.hasSkillTag("filterDamage", null, {
							player: player,
							card: evt.getTrigger().card,
						})
					) {
						return 10 - get.value(card);
					}
					return 5 - get.value(card);
				})
				.forResult();
			const lose_list = [];
			for (let i = 0; i < result.length; i++) {
				const current = list[i],
					cards2 = result[i].cards;
				lose_list.push([current, cards2]);
			}
			await game.loseAsync({ lose_list: lose_list }).setContent("discardMultiple");
			const getn = function (cards) {
				return cards.map(i => get.number(i, false)).reduce((p, c) => p + c, 0);
			};
			const cards0 = result[0]?.cards || [];
			const cards1 = result[1]?.cards || [];
			const num0 = getn(cards0),
				num1 = getn(cards1);
			if (num0 <= num1) {
				await player.draw(cards1.length + 1);
			}
			if (num0 >= num1) {
				trigger.num++;
			}
		},
	},
	dcsuchou: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const { index } = await player
				.chooseControl()
				.set("prompt", "夙仇：请选择一项")
				.set("choiceList", ["失去1点体力，本阶段使用牌不可被响应", "减1点体力上限，本阶段使用牌不可被响应", "失去〖夙仇〗"])
				.set("ai", () => {
					const player = get.event().player;
					if (player.isHealthy()) {
						return player.maxHp <= 2 ? 2 : 0;
					}
					return 1;
				})
				.forResult();
			switch (index) {
				case 0:
					await player.loseHp();
					player.addTempSkill("dcsuchou_effect", "phaseUseAfter");
					break;
				case 1:
					await player.loseMaxHp();
					player.addTempSkill("dcsuchou_effect", "phaseUseAfter");
					break;
				case 2:
					await player.removeSkills("dcsuchou");
					break;
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				marktext: "仇",
				intro: { content: "使用牌不可被响应" },
				audio: "dcsuchou",
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name == "sha" || get.type(event.card) == "trick";
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
				ai: { directHit_ai: true },
			},
		},
	},
};

export const translate = {
	panghui: "庞会",
	dcyiyong: "异勇",
	dcyiyong_info: "当你对其他角色造成伤害时，若你有牌，你可以与其同时弃置至少一张牌。若你以此法弃置的牌的点数之和：不大于其，你摸X+1张牌；不小于其，此伤害+1（X为其以此法弃置的牌数）。",
	dcsuchou: "夙仇",
	dcsuchou_info: `锁定技，出牌阶段开始时，你选择一项：①失去1点体力或减1点体力上限，本阶段使用牌不可被响应；②失去此技能。`,
	"#dcyiyong1": "关氏鼠辈，庞令明之子来邪！",
	"#dcyiyong2": "凭一腔勇力，父仇定可报还！",
	"#dcsuchou1": "关家人我杀定了，谁也保不住！",
	"#dcsuchou2": "身陷仇海，谁知道我是怎么过的！",
	"#panghui:die": "大仇虽报，奈何心有余创……",
};

export const characterTitle = {
	panghui: "临渭亭侯",
};

export const characterIntro = {
	panghui: "庞会，（214—？），三国时期曹魏名将，庞德之子。曹丕即位后，思庞德忠烈，遂赐庞会等兄弟四人爵关内侯，邑各百户。庞会勇烈，有先父之风，官至中尉将军，封列侯。",
};

export const rank = "bp";

export const rarity = "epic";
