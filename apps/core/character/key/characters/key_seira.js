import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_seira: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["seira_xinghui", "seira_yuanying"],
		names: "樱庭|星罗",
	},
};

export const skill = {
	//樱庭星罗
	seira_xinghui: {
		trigger: { player: "phaseZhunbeiBegin" },
		check(event, player) {
			return !player.getExpansions("seira_xinghui").length;
		},
		content: [
			async (event, trigger, player) => {
				await game.delayx();
				// 苏婆神秘扔骰子，不想动
				if (get.isLuckyStar(player)) {
					event.num = 6;
					player.throwDice(6);
				} else {
					player.throwDice();
				}
			},
			async (event, trigger, player) => {
				const num = event.num;
				const cards = get.cards(num);
				game.cardsGotoOrdering(cards);
				const next = player.chooseToMove("allowChooseAll");
				next.set("prompt", "星辉：选择要作为“星屑”的牌（先选择的在上）");
				next.set("list", [["置于武将牌上", cards], ["置入弃牌堆"]]);
				next.set("processAI", list => {
					let cards = list[0][1];
					const player = _status.event.player;
					const top = [];
					const judges = player.getCards("j");
					let stopped = false;
					if (!player.hasWuxie()) {
						for (let i = 0; i < judges.length; i++) {
							const judge = get.judge(judges[i]);
							cards.sort((a, b) => judge(b) - judge(a));
							if (judge(cards[0]) < 0) {
								stopped = true;
								break;
							} else {
								top.unshift(cards.shift());
							}
						}
					}
					let bottom;
					if (!stopped) {
						cards.sort((a, b) => get.value(b, player) - get.value(a, player));
						while (cards.length) {
							if (get.value(cards[0], player) <= 5) break;
							top.unshift(cards.shift());
						}
					}
					bottom = cards;
					return [top, bottom];
				});
				const moveResult = await next.forResult();
				if (moveResult.bool && moveResult.moved && moveResult.moved[0].length) {
					const movedCards = moveResult.moved[0].slice().reverse();
					const targetResult = await player
						.chooseTarget(true, "将以下牌置于一名角色的武将牌上", get.translation(movedCards), (card, player, target) => !target.getExpansions("seira_xinghui").length)
						.set("ai", target => (target == _status.event.player ? 1 : 0))
						.forResult();
					if (targetResult.bool && targetResult.targets && targetResult.targets.length) {
						const target = targetResult.targets[0];
						player.line(target, { color: [253, 153, 182] });
						target.addToExpansion(movedCards).gaintag.add("seira_xinghui");
						game.log(player, "将" + get.cnNumber(movedCards.length) + "张牌置于", target, "的武将牌上");
						target.addSkill("seira_xinghui_hoshikuzu");
					}
				}
			},
		],
		intro: {
			markcount: "expansion",
			content(storage, player) {
				return "共有" + get.cnNumber(player.getExpansions("seira_xinghui").length) + "张牌";
			},
			onunmark(storage, player) {
				player.removeSkill("seira_xinghui_hoshikuzu");
			},
		},
		subSkill: {
			hoshikuzu: {
				trigger: { source: "damageBegin1" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.getExpansions("seira_xinghui").length > 0;
				},
				async content(event, trigger, player) {
					trigger.num++;
					game.log(player, "造成了", "#y暴击伤害");
				},
				group: ["seira_xinghui_draw", "seira_xinghui_judge"],
			},
			draw: {
				trigger: { player: "drawBefore" },
				forced: true,
				filter(event, player) {
					return player.getExpansions("seira_xinghui").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("seira_xinghui");
					const num = Math.min(cards.length, trigger.num);
					trigger.num -= num;
					await player.gain(cards.slice(0, num), "draw");
					if (trigger.num == 0) {
						trigger.cancel();
					}
				},
			},
			judge: {
				trigger: { player: "judgeBegin" },
				forced: true,
				filter(event, player) {
					return player.getExpansions("seira_xinghui").length > 0;
				},
				async content(event, trigger, player) {
					trigger.directresult = player.getExpansions("seira_xinghui")[0];
				},
			},
		},
	},
	seira_yuanying: {
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		selectTarget: 2,
		multitarget: true,
		multiline: true,
		line: { color: [253, 153, 182] },
		async content(event, trigger, player) {
			const targets = event.targets;
			for (const current of game.filterPlayer().sortBySeat()) {
				if (!targets.includes(current)) {
					await current.removeSkills("seira_yinyuan");
				} else {
					await current.addSkills("seira_yinyuan");
				}
			}
			await game.delayx();
		},
		ai: {
			order: 1,
			result: { target: 1 },
			expose: 0.1,
		},
		derivation: "seira_yinyuan",
	},
	seira_yinyuan: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.hasSkill("seira_yinyuan", null, null, false) && target.countCards("hej") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.gainPlayerCard(target, true, "hej");
			await target.recover();
		},
		mark: true,
		intro: {
			content: "你的手牌对其他“姻缘者”可见。出牌阶段限一次，你可以获得一名其他“姻缘者”区域内的一张牌，然后其回复1点体力。",
		},
		ai: {
			order: 9,
			viewHandcard: true,
			skillTagFilter(player, tag, arg) {
				if (player == arg) {
					return false;
				}
				return player.hasSkill("seira_yinyuan") && arg.hasSkill("seira_yinyuan");
			},
			result: {
				player(player, target) {
					let effect = get.effect(target, { name: "shunshou_copy" }, player, player);
					if (target.isDamaged()) {
						if (effect < 0) {
							effect /= 2;
						}
						effect += get.recoverEffect(target, player, player);
					}
					return effect;
				},
			},
		},
	},
};

export const translate = {
	key_seira: "樱庭星罗",
	seira_xinghui: "星辉",
	seira_xinghui_info: "准备阶段，你可以投掷一枚骰子，观看牌堆顶的X张牌（X为投掷点数）并以任意顺序扣置于一名没有“星屑”的角色的武将牌上，称为“星屑”。有“星屑”的角色造成的伤害+1，且当其从牌堆顶摸牌或取得判定牌时，改为从“星屑”中获取。",
	seira_yuanying: "缘映",
	seira_yuanying_info: `出牌阶段限一次，你可选择两名角色。这两名角色成为“姻缘者”且获得${get.poptip("seira_yinyuan")}直到你下次发动此技能。`,
	seira_yinyuan: "姻缘",
	seira_yinyuan_info: "你的手牌对其他“姻缘者”可见。出牌阶段限一次，你可以获得一名其他“姻缘者”区域内的一张牌，然后其回复1点体力。",
};

export const rank = "bp";

export const rarity = "legend";
