import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_bosi: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 6,
		skills: ["hm_weiluan", "hm_tianpan", "hm_gaiming"],
	},
};

export const skill = {
	//卜巳
	hm_weiluan: {
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseDrawBegin2", "phaseUseBegin"],
		},
		forced: true,
		filter(event, player, triggername) {
			if (triggername === "phaseDrawBegin2") {
				return !event.numFixed;
			}
			return true;
		},
		async content(event, trigger, player) {
			const next = player.judge(card => {
				const suit = get.suit(card);
				if (suit === "spade") {
					return 4;
				}
				return 0;
			});
			next.judge2 = result => result.bool === false;
			const { suit } = await next.forResult();
			if (suit === "spade") {
				switch (event.triggername) {
					case "phaseZhunbeiBegin":
						player.addTempSkill("hm_weiluan_attackRange");
						break;
					case "phaseDrawBegin2":
						trigger.num++;
						break;
					case "phaseUseBegin":
						player.addTempSkill("hm_weiluan_sha");
						break;
				}
			}
		},
		subSkill: {
			attackRange: {
				charlotte: true,
				mod: {
					attackRange(player, num) {
						return num++;
					},
				},
			},
			sha: {
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + 1;
						}
					},
				},
			},
		},
	},
	hm_tianpan: {
		trigger: {
			player: "judgeEnd",
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.result.suit === "spade") {
				if (get.position(trigger.result.card, true) === "o") {
					await player.gain(trigger.result.card, "gain2");
				}
				const { control } = await player
					.chooseControl("baonue_hp", "baonue_maxHp", (event, player) => {
						if (player.hp === player.maxHp) {
							return "baonue_maxHp";
						}
						if (player.hp < player.maxHp - 1 || player.hp <= 2) {
							return "baonue_hp";
						}
						return "baonue_hp";
					})
					.set("prompt", "天判：恢复1点体力或加1点体力上限")
					.forResult();
				if (control === "baonue_hp") {
					await player.recover();
				} else {
					await player.gainMaxHp(true);
				}
			} else {
				const { control } = await player
					.chooseControl("baonue_hp", "baonue_maxHp", (event, player) => {
						if (player.hp === player.maxHp) {
							return "baonue_hp";
						}
						if (player.hp < player.maxHp - 1 || player.hp <= 2) {
							return "baonue_maxHp";
						}
						return "baonue_hp";
					})
					.set("prompt", "天判：失去1点体力或减1点体力上限")
					.forResult();
				if (control === "baonue_hp") {
					await player.loseHp();
				} else {
					await player.loseMaxHp(true);
				}
			}
		},
	},
	hm_gaiming: {
		usable: 1,
		trigger: {
			player: "judge",
		},
		filter(event, player) {
			const card = player.judging[0];
			return get.suit(card, player) !== "spade";
		},
		prompt2: "亮出牌堆顶的一张牌代替判定牌",
		async content(event, trigger, player) {
			const card = get.cards(1)[0];
			await player.respond([card], "hm_gaiming", "highlight", "noOrdering");
			if (player.judging[0].clone) {
				player.judging[0].clone.classList.remove("thrownhighlight");
				game.broadcast(card => {
					if (card.clone) {
						card.clone.classList.remove("thrownhighlight");
					}
				}, player.judging[0]);
				game.addVideo("deletenode", player, get.cardsInfo([player.judging[0].clone]));
			}
			await game.cardsDiscard(player.judging[0]);
			player.judging[0] = card;
			trigger.orderingCards.add(card);
			game.log(player, "的判定牌改为", card);
			await game.delay(2);
		},
	},
};

export const translate = {
	hm_bosi: "卜巳",
	hm_weiluan: "为乱",
	hm_weiluan_info: "锁定技，准备阶段/摸牌阶段/出牌阶段开始时，你进行判定，若结果为黑桃，你的攻击范围/摸牌阶段摸牌数/使用【杀】的次数上限+1。",
	hm_tianpan: "天判",
	hm_tianpan_info: "锁定技，当你的判定牌生效时，若结果为黑桃，你获得此牌，然后你回复1点体力或1点体力上限；不为黑桃，你失去1点体力或减1体力上限。",
	hm_gaiming: "改命",
	hm_gaiming_info: "每回合限一次，当你的判定牌生效前，若结果不为黑桃，你可以亮出牌堆顶的一张牌代替之。",
};

export const characterTitle = {
	hm_bosi: "黄巾渠帅",
};

export const characterIntro = {
	hm_bosi: "卜巳是东汉末年黄巾起义中的重要将领，作为张角麾下渠帅参与兖州地区的军事行动。他曾在兖州扫荡周边县城，导致莘县、阳谷县、东阿县等地县令弃城而逃并计划攻取范县和濮阳以扩大势力。其结局存在不同记载：部分史料称其在东郡仓亭之战中被皇甫嵩俘虏，另有记载称其于东郡仓亭之战中被傅燮俘虏。卜巳的活动对东汉朝廷震动较大，间接推动了汉灵帝的求贤诏令。",
};

export const rank = "c";

export const rarity = "junk";
