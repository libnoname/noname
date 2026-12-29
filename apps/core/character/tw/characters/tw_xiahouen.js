import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xiahouen: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["twfujian", "twjianwei"],
		names: "夏侯|恩",
	},
};

export const skill = {
	//夏侯恩
	twfujian: {
		audio: 2,
		group: "twfujian_lose",
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseZhunbeiBegin"],
		},
		filter(event, player) {
			if (player.getEquips(1).length) {
				return false;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const card = get.cardPile2(card => {
				return get.type(card) === "equip" && get.subtype(card) === "equip1";
			}, "random");
			event.card = card;
			if (card) {
				player.equip(card);
			} else {
				game.log("但是牌堆中没有武器牌了！");
				event.finish();
			}
		},
		subSkill: {
			lose: {
				audio: "twfujian",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player == _status.currentPhase) {
						return false;
					}
					if (event.name == "gain" && event.player == player) {
						return false;
					}
					var evt = event.getl(player);
					if (evt && evt.cards2 && evt.cards2.some(i => get.subtype(i) == "equip1")) {
						return true;
					}
					return false;
				},
				forced: true,
				async content(event, trigger, player) {
					player.loseHp();
				},
			},
		},
	},
	twjianwei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			if (!player.getEquips(1).length) {
				return false;
			}
			return game.hasPlayer(current => player.inRange(current) && player.canCompare(current));
		},
		pindianCheck(player, target) {
			const hs = player.getCards("h").sort((a, b) => b.number - a.number);
			const ts = target.getCards("h").sort((a, b) => b.number - a.number);
			if (!hs.length || !ts.length) {
				return 0;
			}
			return Math.min(13, hs[0].number + player.getAttackRange()) > ts[0].number || (ts[0].number > 9 && get.value(ts[0]) <= 5) || target.hasCards("j");
		},
		locked: false,
		group: ["twjianwei_pindian", "twjianwei_zhaocha"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "与攻击范围内的一名角色拼点。若你赢，你获得其每个区域里的一张牌；若其赢，其获得你装备区里的武器牌",
					filterTarget: (card, player, target) => player.inRange(target) && player.canCompare(target),
					ai(target) {
						if (lib.skill.twjianwei.pindianCheck(player, target)) {
							return -5 * get.attitude(player, target);
						}
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				const num = ["h", "e", "j"].filter(position => target.hasCards(position)).length;
				if (num) {
					await player.gainPlayerCard({
						target,
						selectButton: num,
						position: "hej",
						forced: true,
						filterButton: button => {
							return ui.selected.buttons.every(selected => get.position(button.link) !== get.position(selected.link));
						},
					});
				}
			} else if (!result.tie) {
				const cards = player.getEquips(1);
				if (cards.length) {
					await target.gain({
						cards,
						source: player,
						animate: "give",
					});
				}
			}
		},
		mod: {
			aiValue(player, card, num) {
				if (card.name === "qinggang" || card.name === "qibaodao") {
					return num / 5;
				}
			},
		},
		ai: {
			unequip: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.card || arg.card.name !== "sha" || !player.getEquip(1)) {
					return false;
				}
			},
		},
		subSkill: {
			pindian: {
				audio: "twjianwei",
				trigger: { player: "compare", target: "compare" },
				filter(event, player) {
					if (!player.getEquips(1).length || player.getAttackRange() <= 0) {
						return false;
					}
					if (event.player === player) {
						return !event.iwhile;
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.getAttackRange();
					if (player === trigger.player) {
						trigger.num1 = Math.min(13, trigger.num1 + num);
					} else {
						trigger.num2 = Math.min(13, trigger.num2 + num);
					}
					game.log(player, `的拼点牌点数+${num}`);
				},
			},
			//你是故意找茬是不是
			zhaocha: {
				trigger: { global: "phaseZhunbeiBegin" },
				filter(event, player) {
					if (event.player === player) {
						return false;
					}
					return event.player.canCompare(player);
				},
				direct: true,
				async content(event, trigger, player) {
					const choice = get.attitude(trigger.player, player) < 0 && !lib.skill.twjianwei.pindianCheck(player, trigger.player);
					const boolResult = await trigger.player
						.chooseBool({
							prompt: `剑威：是否与${get.translation(player)}拼点？`,
							prompt2: "若你赢，你获得其装备区里的武器牌；若其赢，其获得你每个区域里的一张牌",
							choice,
							ai: () => get.event().choice,
						})
						.forResult();
					if (!boolResult.bool) {
						return;
					}

					trigger.player.logSkill("twjianwei", player);
					const result = await trigger.player.chooseToCompare(player).forResult();
					if (result.tie) {
						return;
					}
					if (result.bool) {
						const cards = player.getEquips(1);
						if (cards.length) {
							await trigger.player.gain({
								cards,
								source: player,
								animate: "give",
							});
						}
						return;
					}

					const num = ["h", "e", "j"].filter(position => trigger.player.hasCards(position)).length;
					if (num) {
						await player.gainPlayerCard({
							target: trigger.player,
							selectButton: num,
							position: "hej",
							forced: true,
							filterButton: button => {
								return ui.selected.buttons.every(selected => get.position(button.link) !== get.position(selected.link));
							},
						});
					}
				},
			},
		},
	},
};

export const translate = {
	tw_xiahouen: "夏侯恩",
	twfujian: "负剑",
	twfujian_info: "锁定技。①游戏开始时或准备阶段，若你的装备区里没有武器牌，你随机将牌堆中的一张武器牌置入装备区。②当你于回合外失去武器牌后，你失去1点体力。",
	twjianwei: "剑威",
	twjianwei_info: "①若你的装备区里有武器牌，你使用【杀】无视防具且拼点牌点数+X（X为你的攻击范围）。②{其他角色的准备阶段，其可以与你拼点}/{准备阶段，你可以与攻击范围内的一名角色拼点}。若你赢，你获得其每个区域内的各一张牌；若其赢，其获得你装备区里的武器牌。",
	"#twfujian1": "得此宝剑，如虎添翼！",
	"#twfujian2": "丞相至宝，汝岂配用之？啊！……",
	"#twjianwei1": "小小匹夫，可否闻长坂剑神之名号？",
	"#twjianwei2": "此剑吹毛得过，削铁如泥。",
	"#tw_xiahouen:die": "长坂剑神，也陨落了……",
};

export const characterTitle = {
	tw_xiahouen: "长坂剑灵",
};

export const rank = "bp";

export const rarity = "rare";
