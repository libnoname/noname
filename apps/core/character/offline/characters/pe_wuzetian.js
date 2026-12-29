import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_wuzetian: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["peersheng", "pelinchao"],
	},
};

export const skill = {
	//武则天
	peersheng: {
		audio: 2,
		forced: true,
		locked: false,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter", "phaseEnd"],
		},
		filter(event, player) {
			const target = game.findPlayer(current => current.getSeatNum() === 1);
			if (!target?.isIn()) {
				return false;
			}
			if (event.name === "phase") {
				const cards = target
					.getHistory("useCard")
					.filter(evt => ["basic", "trick"].includes(get.type(evt.card)))
					.flatMap(evt => get.autoViewAs({ name: evt.card.name, nature: evt.card.nature, isCard: true }, "unsure"))
					.unique();
				return cards.some(card => player.hasUseTarget(card)) && event.player == target;
			}
			const cards = event.getg?.(target);
			return event.getParent(2)?.name !== "peersheng" && cards?.length > 0;
		},
		async content(event, trigger, player) {
			const target = game.findPlayer(current => current.getSeatNum() === 1);
			if (trigger.name === "phase") {
				const cards = target
					.getHistory("useCard")
					.filter(evt => ["basic", "trick"].includes(get.type(evt.card)))
					.flatMap(evt => get.autoViewAs({ name: evt.card.name, nature: evt.card.nature, isCard: true }, "unsure"));
				while (true) {
					if (cards.some(card => player.hasUseTarget(card))) {
						const result = await player
							.chooseButton({
								createDialog: ["二圣：你可以视为使用一张牌", [cards, "vcard"]],
								filterButton(button, player) {
									const card = button.link;
									return player.hasUseTarget(card);
								},
								ai(button) {
									const player = get.player();
									const card = button.link;
									//防止ai只杀不酒
									if (card.name === "jiu") {
										return 114514;
									}
									return player.getUseValue(card);
								},
							})
							.forResult();
						if (result?.bool && result.links?.length) {
							const card = result.links[0];
							cards.removeArray(cards.filter(cardx => cardx.name === card.name));
							await player.chooseUseTarget(card, true, false);
						} else {
							break;
						}
					} else {
						break;
					}
				}
			} else {
				await player.draw({ num: trigger.getg(target).length });
			}
		},
	},
	pelinchao: {
		audio: 2,
		limited: true,
		derivation: "penvdi",
		skillAnimation: true,
		animationColor: "wood",
		trigger: { global: "dieBegin" },
		filter(event, player) {
			const target = game.findPlayer(current => current.getSeatNum() === 1);
			return event.player === target;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0 || player === event.player;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player === trigger.player) {
				trigger.cancel();
			}
			await player.recoverTo(player.maxHp);
			let evt = _status.event.getParent("phaseUse");
			if (evt && evt.name === "phaseUse") {
				evt.skipped = true;
			}
			evt = event.getParent("phase", true);
			if (evt) {
				if (_status.currentPhase) {
					game.log(_status.currentPhase, "结束了回合");
				}
				evt.num = evt.phaseList.length;
				evt.goto(11);
			}
			await player.addSkills("penvdi");
			player.insertPhase();
			//村村的规   有需要自己改
			if (player !== trigger.player && player.identity !== trigger.player.identity && ["identity", "doudizhu", "brawl"].includes(get.mode())) {
				game.broadcastAll(
					(player, target) => {
						player.identity = target.identity;
						if (target.isZhu) {
							delete target.isZhu;
						}
						if (player.identity === "zhu") {
							game.zhu = player;
						}
						player.showIdentity();
					},
					player,
					trigger.player
				);
				if (player.identity === "zhu") {
					await event.trigger("zhuUpdate");
				}
			}
		},
	},
	penvdi: {
		audio: 2,
		zhuSkill: true,
		forced: true,
		trigger: {
			global: ["phaseDrawBegin2", "damageBegin3"],
			player: "useCardToPlayer",
		},
		filter(event, player) {
			if (event.name === "useCardToPlayer") {
				return event.target.hasAllHistory("useCard", evt => get.is.damageCard(evt.card) && evt.targets?.includes(player));
			}
			if (!event.player.hasSex("female")) {
				return false;
			}
			if (event.name === "damage") {
				return game.getGlobalHistory("everything", evt => evt.name === "damage" && evt.player === event.player, event).indexOf(event) === 0;
			}
			return !event.numFixed;
		},
		logTarget(event, player) {
			return event.name === "useCardToPlayer" ? event.target : event.player;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (trigger.name === "useCardToPlayer") {
				if (trigger.getParent().addCount !== false) {
					trigger.getParent().addCount = false;
					const stat = player.getStat("card");
					const name = trigger.card.name;
					if (typeof stat[name] === "number" && stat[name] > 0) {
						stat[name]--;
					}
				}
				const num = player.countAllHistory("useCard", evt => evt.targets?.includes(target)) + target.countAllHistory("useCard", evt => evt.targets?.includes(player));
				if (num > 0) {
					await target.loseMaxHp(num);
				}
			} else if (trigger.name === "damage") {
				trigger.cancel();
			} else {
				trigger.num++;
			}
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (target.hasAllHistory("useCard", evt => get.is.damageCard(evt.card) && evt.targets?.includes(player))) {
					return Infinity;
				}
			},
		},
	},
};

export const translate = {
	pe_wuzetian: "武曌",
	peersheng: "二圣",
	peersheng_info: "一号位不以此法获得牌时，你摸等量的牌；一号位回合结束时，你可以视为使用其本回合使用过的任意张不同名的基本或普通锦囊牌。",
	pelinchao: "临朝",
	pelinchao_info: `限定技，一号位死去时，你可以回复所有体力并结束当前回合，然后你执行一个额外回合，并获得其身份牌（只生效身份场、斗地主）和${get.poptip("penvdi")}。`,
	penvdi: "女帝",
	penvdi_info: "主公技，锁定技，女性角色摸牌数+1，每回合首次受到伤害时防止之；你对对你使用过伤害牌的角色使用牌无次数限制，且你用牌每次指定其时，其减X点体力上限（X为你与其互相指定为目标的次数之和）。",
};

export const characterTitle = {
	pe_wuzetian: "助天承圣皇帝",
};

export const rank = "am";

export const rarity = "epic";
