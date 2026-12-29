import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_shen_guanyu: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["tywushen", "tywuhun"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//桃神关羽
	tywushen: {
		audio: "wushen",
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard(card, player) {
			return get.suit(card) === "heart";
		},
		position: "hes",
		viewAs: {
			name: "sha",
			storage: {
				tywushen: true,
			},
		},
		viewAsFilter(player) {
			if (!player.countCards("hes", { suit: "heart" })) {
				return false;
			}
		},
		prompt: "将一张红桃牌当杀使用或打出",
		check(card) {
			const val = get.value(card);
			if (_status.event.name === "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("hes", { suit: "heart" })) {
					return false;
				}
			},
			respondSha: true,
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.tywushen) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (card?.storage?.tywushen) {
					return true;
				}
			},
		},
		group: "tywushen_respond",
		subSkill: {
			respond: {
				trigger: { player: "useCard" },
				direct: true,
				forced: true,
				filter(event, player) {
					return event.card?.storage?.tywushen;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						if (player.stat[player.stat.length - 1].card.sha > 0) {
							player.stat[player.stat.length - 1].card.sha--;
						}
					}
				},
			},
		},
	},
	tywuhun: {
		audio: "wuhun2",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && event.source.isIn();
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			trigger.source.addMark("tywuhun", trigger.num);
		},
		group: "tywuhun_die",
		ai: {
			notemp: true,
			effect: {
				target: (card, player, target) => {
					if (!target.hasFriend()) {
						return;
					}
					const rec = get.tag(card, "recover");
					const damage = get.tag(card, "damage");
					if (!rec && !damage) {
						return;
					}
					if (damage && player.hasSkillTag("jueqing", false, target)) {
						return 1.7;
					}
					const die = [null, 1];
					for (const current of game.filterPlayer()) {
						let count = current.countMark("new_wuhun");
						if (current === player && target.hp + target.hujia > 1) {
							count++;
						}
						if (count > die[1] || (count === die[1] && (!die[0] || get.attitude(target, current) < get.attitude(target, die[0])))) {
							die[0] = current;
							die[1] = count;
						}
					}
					if (!die[0]) {
						return;
					}
					if (damage) {
						return [1, 0, 1, (-6 * get.sgnAttitude(player, die[0])) / Math.max(1, target.hp)];
					}
					return [1, (6 * get.sgnAttitude(player, die[0])) / Math.max(1, target.hp)];
				},
			},
		},
		marktext: "魇",
		intro: {
			name: "梦魇",
			content: "mark",
			onunmark: true,
		},
		subSkill: {
			die: {
				audio: "wuhun2",
				trigger: { player: "die" },
				filter(event, player) {
					return event.source || game.hasPlayer(current => current !== player && current.hasMark("tywuhun"));
				},
				forced: true,
				direct: true,
				forceDie: true,
				skillAnimation: true,
				animationColor: "soil",
				async content(event, trigger, player) {
					let num = 0;
					for (const current of game.players) {
						if (current !== player && current.countMark("tywuhun") > num) {
							num = current.countMark("tywuhun");
						}
					}
					const result = await player
						.chooseTarget({
							forced: true,
							prompt: "请选择【武魂】的目标",
							prompt2: "令其进行判定，若判定结果不为【桃】，则其死亡",
							filterTarget: (card, player, target) => target !== player && (target === trigger.source || target.countMark("tywuhun") === num),
							ai: target => -get.attitude(player, target),
						})
						.set("forceDie", true)
						.set("num", num)
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					event.target = target;
					player.logSkill("tywuhun_die", target);
					player.line(target, { color: [255, 255, 0] });
					await game.delay(2);
					const judgeResult = await target
						.judge({
							judge: card => (["tao"].includes(card.name) ? 10 : -10),
							judge2: result => result.bool === false,
						})
						.forResult();
					if (!judgeResult.bool) {
						await target.die();
					}
				},
			},
		},
	},
};

export const translate = {
	ty_shen_guanyu: "桃神关羽",
	ty_shen_guanyu_prefix: "桃神",
	tywushen: "武神",
	tywushen_info: "你可以将红桃牌当作无距离和次数限制且不可被响应的【杀】使用或打出。",
	tywuhun: "武魂",
	tywuhun_info: "锁定技，你受到1点伤害后，令伤害来源获得1枚“梦魇”标记；当你死亡时，你令杀死你的角色或拥有“梦魇”标记最多的一名其他角色进行判定，若结果不为【桃】，其死亡。",
};

export const characterTitle = {
	ty_shen_guanyu: "佑子伐吴",
};

export const rank = "bp";

export const rarity = "epic";
