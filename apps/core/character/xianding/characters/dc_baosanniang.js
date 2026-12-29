import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_baosanniang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["dcheming", "dcwushuo"],
		dieAudios: ["baosanniang"],
	},
};

export const skill = {
	//新鲍三娘
	dcheming: {
		audio: "xinfu_xushen",
		forced: true,
		locked: false,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			if (!game.hasPlayer(current => current.hasSex("male"))) return false;
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current.hasSex("male"));
			if (!targets.length) return;
			const result =
				targets.length > 1
					? await player
							.chooseTarget({
								prompt: "和鸣：请选择一名男性角色作为伴侣",
								forced: true,
								filterTarget(card, player, target) {
									return target.hasSex("male");
								},
								ai: target => get.attitude(get.player(), target) > 0,
							})
							.forResult()
					: { bool: true, targets };
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target, "green");
				player.markAuto(event.name, [target]);
			}
		},
		intro: { content: "已与$结为伴侣" },
		group: "dcheming_wushuo",
		subSkill: {
			wushuo: {
				audio: "dcheming",
				forced: true,
				locked: false,
				round: 1,
				trigger: { player: "dcwushuoAfter" },
				filter(event, player) {
					return player.getStorage("dcheming").some(target => target.getAttackRange() == player.getAttackRange() && target.isIn());
				},
				logTarget(event, player) {
					return player
						.getStorage("dcheming")
						.filter(target => target.getAttackRange() == player.getAttackRange() && target.isIn())
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					await game.asyncDraw([player].concat(targets), 2);
					await game.doAsyncInOrder(targets, async target => {
						if (target.isIn()) {
							await get.info("dcwushuo").wushuo(target, target.getAttackRange());
						}
					});
				},
			},
		},
	},
	dcwushuo: {
		audio: "xinfu_wuniang",
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player, name) {
			if (event.card.name != "sha") return false;
			return name == "useCardToPlayered" || event.player?.isIn();
		},
		async cost(event, trigger, player) {
			const target = event.triggername == "useCardToPlayered" ? player : trigger.player;
			const result = await player
				.chooseControl({
					prompt: get.prompt(event.skill, target),
					controls: ["+1", "-1", "cancel2"],
					//插眼等ai大手子
					ai: () => ["+1", "-1"].randomGet(),
				})
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		logTarget(event, player, name) {
			return name == "useCardToPlayered" ? player : event.player;
		},
		async content(event, trigger, player) {
			const {
				cost_data,
				targets: [target],
			} = event;
			get.info(event.name).attack(target, cost_data == "+1" ? 1 : -1);
			await get.info(event.name).wushuo(player, target.getAttackRange());
		},
		attack(player, num) {
			if (!player.hasSkill("dcwushuo_attack")) player.addTempSkill("dcwushuo_attack");
			const count = player.getStorage("dcwushuo_attack", 0) + num;
			player.setStorage("dcwushuo_attack", count, true);
			game.log(player, "的攻击范围", `${num > 0 ? "+1" : "-1"}`);
		},
		async wushuo(player, num) {
			if (num < 1) {
				await player.recover();
				player.tempBanSkill("dcwushuo");
			} else {
				switch (num) {
					case 1:
						await player.draw(2);
						break;
					case 2:
						const card = get.cardPile2(card => card.name == "sha");
						if (card) {
							player.addSkill("dcwushuo_tag");
							await player.gain({ cards: [card], animate: "gain2", gaintag: ["dcwushuo_tag"] });
						} else {
							player.popup("我杀呢！");
						}
						break;
					case 3:
						if (player.canMoveCard()) {
							await player.moveCard();
						}
						break;
					default:
						const result = await player
							.chooseTarget({
								prompt: "舞槊：对一名角色造成1点火焰伤害",
								forced: true,
								ai: target => get.damageEffect(target, get.player(), get.player(), "fire"),
							})
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							player.line(target, "fire");
							await target.damage({ source: player, num: 1, nature: "fire" });
						}
						player.tempBanSkill("dcwushuo");
						break;
				}
			}
		},
		subSkill: {
			attack: {
				charlotte: true,
				marktext: "舞",
				onremove: true,
				mod: {
					attackRange(player, num) {
						return num + player.getStorage("dcwushuo_attack", 0);
					},
				},
				intro: {
					content(storage = 0, player) {
						return `攻击范围${storage >= 0 ? "+" : ""}${storage}`;
					},
				},
			},
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcwushuo_tag"))) {
							return Infinity;
						}
					},
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcwushuo_tag")) return true;
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("dcwushuo_tag")) return false;
					},
				},
				inherit: "nocount",
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) === event && evt.hs.length && Object.values(evt.gaintag_map).flat().includes("dcwushuo_tag");
						})
					);
				},
			},
		},
	},
};

export const translate = {
	dc_baosanniang: "新杀鲍三娘",
	dc_baosanniang_prefix: "新杀",
	dcwushuo: "舞槊",
	dcwushuo_info: "你使用【杀】指定或成为【杀】的目标后，你可令此【杀】的使用者本回合攻击范围+1或-1。若此时其攻击范围：<br>小于1，你回复1点体力且此技能本回合失效；<br>等于1，你摸两张牌；<br>等于2，你从牌堆获得一张不计入手牌上限且无次数限制的【杀】；<br>等于3，你可移动场上一张牌；<br>大于3，你对一名角色造成1点火焰伤害且此技能本回合失效。",
	dcheming: "和鸣",
	dcheming_info: `游戏开始时，你选择一名男性角色。每轮限一次，你发动${get.poptip("dcwushuo")}结算后，若该角色与你攻击范围相同，你与其各摸两张牌并令其执行一次${get.poptip("dcwushuo")}中对应攻击范围的效果。`,
};

export const characterTitle = {
	dc_baosanniang: "飒沓绯霜",
};

export const rank = "b";

export const rarity = "rare";
