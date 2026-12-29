import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	nanjixianweng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xwshoufa", "fuzhao"],
		names: "null|null",
	},
};

export const skill = {
	//寿星
	xwshoufa: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h", card => lib.suit.includes(get.suit(card, player)));
		},
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog("###授法###请选择要给出的花色");
				return dialog;
			},
			chooseControl(event, player) {
				var list = player.getCards("h").reduce((arr, card) => arr.add(get.suit(card, player)), []);
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				return 1 + Math.random();
			},
			backup(result, player) {
				return {
					audio: "xwshoufa",
					filterCard(card, player) {
						return get.suit(card, player) == result.control;
					},
					selectCard: -1,
					position: "h",
					suit: result.control,
					filterTarget: lib.filter.notMe,
					discard: false,
					lose: false,
					async content(event, trigger, player) {
						const { cards, target } = event;
						await player.give(cards, target);
						let suit = get.info(event.name).suit;
						if (suit) {
							let skill = lib.skill.xwshoufa.derivation[["spade", "heart", "club", "diamond"].indexOf(suit)];
							player.addSkill("xwshoufa_clear");
							target.addAdditionalSkills(`xwshoufa_${player.playerid}`, skill, true);
						}
					},
					ai: {
						result: {
							target(player, target) {
								if (target.hasSkillTag("nogain")) {
									return 0;
								}
								if (!ui.selected.cards?.length) {
									return 0;
								}
								return ui.selected.cards.reduce((sum, card) => (sum += get.value(card, target)), 0);
							},
						},
					},
				};
			},
			prompt(result, player) {
				let skill = lib.skill.xwshoufa.derivation[["spade", "heart", "club", "diamond"].indexOf(result.control)];
				return `将所有${get.translation(result.control)}牌交给一名其他角色并令其获得【${get.translation(skill)}】`;
			},
		},
		ai: {
			order: 2,
			result: { player: 1 },
		},
		derivation: ["tiandu", "retianxiang", "reqingguo", "new_rewusheng"],
		subSkill: {
			clear: {
				trigger: {
					player: "phaseBegin",
				},
				direct: true,
				firstDo: true,
				charlotte: true,
				async content(event, trigger, player) {
					const func = async current => {
						await current.removeAdditionalSkills(`xwshoufa_${player.playerid}`);
					};
					await game.doAsyncInOrder(game.players, func);
				},
			},
			backup: {},
		},
	},
	fuzhao: {
		trigger: {
			global: "dying",
		},
		logTarget: "player",
		filter(event, player) {
			return event.player.hp < 1;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.judge(function (card) {
					if (get.suit(card) == "heart") {
						return 2;
					}
					return 0;
				})
				.forResult();
			if (result?.suit) {
				if (result.suit == "heart") {
					await target.recover();
				}
			}
		},
	},
};

export const translate = {
	nanjixianweng: "南极仙翁",
	xwshoufa: "授法",
	xwshoufa_info: `出牌阶段，你可以展示并将所有♠/♥/♣/♦花色的手牌交给一名其他角色，令其获得${get.poptip("tiandu")}/${get.poptip("retianxiang")}/${get.poptip("reqingguo")}/${get.poptip("new_rewusheng")}直到你的下个回合开始。`,
	fuzhao: "福照",
	fuzhao_info: "一名角色进入濒死状态时，你可以令其进行一次判定，若结果为♥，其回复1点体力。",
};

export const characterTitle = {
	nanjixianweng: "阐教真君",
};

export const characterIntro = {
	nanjixianweng: "南极仙翁，为中国古代神话传说中的仙人，是古典小说及电视剧中衍生出来的名称，在道教典籍中暂未发现有南极仙翁称呼的神仙，其原型是道教著名的神仙“寿星老人”。以居南极，故名。常有鹿、鹤二童为其役使；鹿、鹤、灵芝，俱寿之征也。",
};

export const rank = "b";

export const rarity = "rare";
