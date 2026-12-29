import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_shen_guanyu: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["dcwushen", "dcwuhun"],
		groupInGuozhan: "shu",
		dieAudios: ["shen_guanyu"],
	},
};

export const skill = {
	//神关羽
	dcwushen: {
		audio: "wushen",
		mod: {
			cardname(card, player, name) {
				if (get.suit(card) === "heart") {
					return "sha";
				}
			},
			cardnature(card, player) {
				if (get.suit(card) === "heart") {
					return false;
				}
			},
			targetInRange(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") {
						return true;
					}
				}
			},
			cardUsable(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") {
						return Infinity;
					}
				}
			},
		},
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card.name === "sha" && get.suit(event.card) === "heart";
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = trigger.player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
			trigger.card.storage ??= {};
			trigger.card.storage[event.name] = true;
		},
		group: "dcwushen_damage",
		subSkill: {
			damage: {
				audio: "dcwushen",
				trigger: { source: "damageSource" },
				filter(event, player) {
					if (!event.card || event.card.name !== "sha" || get.suit(event.card) !== "heart") {
						return false;
					}
					return event.card.storage?.dcwushen;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw({ num: 1 });
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondSha") && current < 0) {
						return 0.6;
					}
				},
			},
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.card.name === "sha" && get.suit(arg.card) === "heart";
			},
		},
	},
	dcwuhun: {
		marktext: "魇",
		intro: {
			name: "梦魇",
			content: "mark",
			onunmark: true,
		},
		audio: "wuhun2",
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player, name) {
			const target = name === "damageSource" ? event.player : event.source;
			return target?.isIn() && event.num > 0;
		},
		forced: true,
		logTarget(event, player, name) {
			return name === "damageSource" ? event.player : event.source;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			targets[0].addMark(event.name, trigger.num);
		},
		group: "dcwuhun_die",
		subSkill: {
			die: {
				audio: "wuhun2",
				trigger: { player: "die" },
				filter(event, player) {
					return game.hasPlayer(current => {
						return current !== player && current.hasMark("dcwuhun");
					});
				},
				forced: true,
				direct: true,
				forceDie: true,
				skillAnimation: true,
				animationColor: "soil",
				async content(event, trigger, player) {
					let maxNum = 0;
					for (const current of game.players) {
						if (current === player) {
							continue;
						}

						const markNum = current.countMark("dcwuhun");
						maxNum = Math.max(maxNum, markNum);
					}
					const num = maxNum;
					let result = await player
						.chooseTarget({
							forced: true,
							prompt: "###请选择【武魂】的目标###令其进行判定，若判定结果不为【桃】或【桃园结义】，则其死亡",
							filterTarget(card, player, target) {
								return target !== player && target.countMark("dcwuhun") === get.event().num;
							},
							ai: target => -get.attitude(get.player(), target),
							forceDie: true,
							num,
						})
						.forResult();
					if (result?.bool && result.targets?.length) {
						const target = result.targets[0];
						event.target = target;
						player.logSkill(event.name, target);
						player.line(target, { color: [255, 255, 0] });
						await game.delay(2);
						result = await target
							.judge({
								judgestr: get.translation(event.name),
								judge: card => (["tao", "taoyuan"].includes(card.name) ? 10 : -10),
								jugde2: result => !result.bool,
							})
							.forResult();
						if (!result?.bool) {
							await target.die();
						}
					}
				},
			},
		},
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
					let die = [null, 1];
					let temp;
					game.filterPlayer(i => {
						temp = i.countMark("dcwuhun");
						if (i === player && target.hp + target.hujia > 1) {
							temp++;
						}
						if (temp > die[1]) {
							die = [i, temp];
						} else if (temp === die[1]) {
							if (!die[0]) {
								die = [i, temp];
							} else if (get.attitude(target, i) < get.attitude(target, die[0])) {
								die = [i, temp];
							}
						}
					});
					if (die[0]) {
						if (damage) {
							return [1, 0, 1, (-6 * get.sgnAttitude(player, die[0])) / Math.max(1, target.hp)];
						}
						return [1, (6 * get.sgnAttitude(player, die[0])) / Math.max(1, target.hp)];
					}
				},
			},
		},
	},
};

export const translate = {
	dc_shen_guanyu: "新杀神关羽",
	dc_shen_guanyu_prefix: "新杀|神",
	dcwushen: "武神",
	dcwushen_info: "锁定技，你的红桃手牌视为【杀】；你使用红桃【杀】无距离和任何次数限制，且此红桃【杀】造成伤害后，你摸一张牌。",
	dcwuhun: "武魂",
	dcwuhun_info: "锁定技，当你造成/受到1点伤害后，你令受伤角色/伤害来源获得1枚“梦魇”标记；当你死亡时，你令拥有最多“梦魇”标记的一名其他角色进行判定，若结果不为【桃】或【桃园结义】，其死亡。",
};

export const characterTitle = {
	dc_shen_guanyu: "鬼神再临",
};

export const rank = "am";

export const rarity = "legend";
