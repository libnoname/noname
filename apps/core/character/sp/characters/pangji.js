import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pangji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olbiguo", "oldouyu"],
	},
};

export const skill = {
	//逄纪
	olbiguo: {
		audio: 2,
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return player.hasDiscardableCards(player, "he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill),
					position: "he",
					ai(card) {
						return 6 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards: discard } = event;
			await player.modedDiscard({ cards: discard });
			const cards = ["basic", "trick", "equip"].map(type => get.cardPile2(card => get.type2(card) == type));
			if (cards.length) {
				await player.showCards(cards, get.translation(player) + "发动了【愎果】");
				await player.gain({ cards, animate: "gain2" });
			}
			player.addTempSkill(`${event.name}_effect`);
		},
		subSkill: {
			effect: {
				audio: "olbiguo",
				charlotte: true,
				trigger: {
					target: "useCardToTargeted",
				},
				filter(event, player) {
					return game.hasPlayer(target => player.canCompare(target));
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "可以与一名其他角色拼点，没赢的角色本回合不能使用或打出与双方拼点牌类型相同的牌",
							filterTarget(card, player, target) {
								return player.canCompare(target);
							},
							ai(target) {
								return -get.attitude(_status.event.player, target) / target.countCards("h");
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const result = await player.chooseToCompare(target).set("small", player.hasSkill("oldouyu")).forResult();
					const types = [get.type2(result.player), get.type2(result.target)].unique();
					[player, target].forEach(target => {
						if (target != result.winner) {
							target.addTempSkill("olbiguo_debuff");
							target.markAuto("olbiguo_debuff", types);
						}
					});
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "不能使用或打出$牌",
				},
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("olbiguo_debuff").includes(get.type2(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("olbiguo_debuff").includes(get.type2(card))) {
							return false;
						}
					},
					cardRespondable(card, player) {
						if (player.getStorage("olbiguo_debuff").includes(get.type2(card))) {
							return false;
						}
					},
				},
			},
		},
	},
	oldouyu: {
		audio: 2,
		trigger: {
			global: "compareCardShowBefore",
		},
		filter(event, player) {
			if (event.player == player) {
				return true;
			}
			if (event.targets?.length) {
				return event.targets.includes(player);
			} else {
				return event.target == player;
			}
		},
		async cost(event, trigger, player) {
			if (trigger.targets?.length) {
				const targets = [trigger.player, ...trigger.targets].remove(player);
				event.result = await player
					.chooseTarget({
						prompt: get.prompt2(event.skill),
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
						ai(target) {
							return Math.random() - 0.5;
						},
					})
					.set("targets", targets)
					.forResult();
			} else {
				const target = trigger.player == player ? trigger.target : trigger.player;
				event.result = await player
					.chooseBool({
						prompt: get.prompt2(event.skill, target),
						choice: true,
					})
					.forResult();
				event.result.targets = [target];
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const targets = [player, target];
			game.log(targets, "交换了拼点牌");
			if (trigger.targets?.length) {
				const { cardlist, lose_list } = trigger;
				const [card1] = lose_list.find(i => i[0] === targets[0])[1];
				const [card2] = lose_list.find(i => i[0] === targets[1])[1];
				const index1 = cardlist.indexOf(card1);
				const index2 = cardlist.indexOf(card2);
				if (index1 >= 0 && index2 >= 0) {
					[cardlist[index1], cardlist[index2]] = [cardlist[index2], cardlist[index1]];
				} else {
					trigger.card1 = index1 < 0 ? card2 : card1;
					cardlist[index1 < 0 ? index2 : index1] = index1 < 0 ? card1 : card2;
				}
			} else {
				const list = [trigger.card1, trigger.card2];
				trigger.card1 = list[1];
				trigger.card2 = list[0];
			}
			player
				.when({ global: ["chooseToCompareAfter", "compareMultipleAfter"] })
				.filter(evt => {
					if (evt.name == "chooseToCompare") {
						return evt == trigger;
					}
					return evt.getParent() == trigger;
				})
				.then(async (event, trigger, player) => {
					const winner = trigger.winner || trigger.result.winner;
					if (winner == player) {
						await player.draw(2);
					}
				});
		},
	},
};

export const translate = {
	pangji: "逢纪",
	olbiguo: "愎果",
	olbiguo_info: "摸牌阶段结束时，你可弃置一张牌，改为从牌堆中展示并获得每个类型的牌各一张。然后你本回合成为牌的目标后，你可以与一名其他角色拼点，没赢的角色本回合不能使用或打出与双方拼点牌类型相同的牌。",
	oldouyu: "斗誉",
	oldouyu_info: "你的拼点牌亮出前，你可以与对方交换拼点牌，若你赢，你摸两张牌。",
	"#olbiguo1": "三军号令皆自我出，莫要再来置喙！",
	"#olbiguo2": "黄河奔流入海，未假外力！",
	"#oldouyu1": "安静如斯？嗯，必是腹诽！",
	"#oldouyu2": "胜则叹，败则喜，你是何居心？",
	"#pangji:die": "兵马之意不从我出，无罪，无罪！",
};

export const characterTitle = {
	pangji: "妄画蛇足",
};

export const characterIntro = {
	pangji: "逢纪（？-202年），字元图，南阳人。公元189年（中平六年），袁绍逃离董卓势力范围时，与逢纪、许攸同到冀州。袁绍甚为赏识逢纪的智谋而重用。初平二年（191年），逢纪提议利用公孙瓒攻击韩馥，实则提议韩馥和袁绍共同防御冀州，结果袁绍成功反客为主。建安五年（200年），袁绍在官渡之战败回，后悔当初不听田丰之计，逢纪即时进言田丰知道袁绍兵败后取笑袁绍不听其言。建安七年，袁绍去世，逢纪、审配私下改袁绍遗命，立袁尚继位。袁谭不能继位，自称车骑将军，屯黎阳。袁尚不给袁谭多兵，使逢纪随之。袁谭要求配兵为审配拒绝，一怒之下杀了逢纪。",
};

export const rank = "b";

export const rarity = "rare";
