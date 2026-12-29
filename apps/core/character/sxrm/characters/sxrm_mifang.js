import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_mifang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sxrmhuoe", "sxrmtanduo"],
	},
};

export const skill = {
	//糜芳
	sxrmhuoe: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			const card = new lib.element.VCard({ name: "huogong", isCard: true });
			return game.hasPlayer(current => current != player && player.canUse(card, current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					get.prompt2(event.skill),
					(card, player, target) => {
						const { huogong } = get.event();
						return target != player && player.canUse(huogong, target);
					},
					[1, 4]
				)
				.set("huogong", get.autoViewAs({ name: "huogong", isCard: true, storage: { sxrmhuoe: true } }, []))
				.set("ai", target => {
					const { huogong, player } = get.event();
					return get.effect(target, huogong, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const card = get.autoViewAs({ name: "huogong", isCard: true, storage: { sxrmhuoe: true } }, []),
				targets = event.targets;
			player.addTempSkill("sxrmhuoe_effect");
			const next = player.useCard(card, targets);
			await next;
			player.removeSkill("sxrmhuoe_effect");
			const names = ["huogong", "useCard"];
			const cards = game
				.getGlobalHistory("everything", evt => {
					if (evt.name !== "showCards") {
						return false;
					}
					for (const i in names) {
						const evtx = evt.getParent(Number(i) + 1);
						if (evtx.name !== names[i] || evtx.player !== player) {
							return false;
						} else if (evtx.name === "useCard" && evtx !== next) {
							return false;
						}
					}
					return true;
				})
				.reduce((arr, evt) => arr.concat(evt.cards ?? []), [])
				.unique();
			if (!cards.length) {
				return;
			}
			let num = 0;
			while (cards.length) {
				const card = cards.shift();
				num += get.number(card);
				const result = await player
					.chooseTarget(`火厄：分配${get.translation(card)}给一名角色`, true)
					.set("ai", target => {
						const { cardx, player } = get.event();
						return get.value(cardx, target) * get.attitude(player, target);
					})
					.set("cardx", card)
					.forResult();
				if (result?.bool) {
					const target = result.targets[0],
						owner = get.owner(card);
					if (!owner) {
						await target.gain(card, "gain2");
					} else if (target !== owner) {
						await target.gain(card, owner, "give");
					}
				}
			}
			if (num < 13) {
				await player.loseHp();
			}
		},
		ai: {
			effect: {
				player(card, player, target, result1) {
					if (card.name !== "huogong" || !card.storage?.sxrmhuoe) {
						return;
					}
					if (player === target || get.attitude(player, target) > 0 || !target.hasCards("h")) {
						return;
					}
					if (result1 < 0) {
						return -1;
					} else if (result1 === 0) {
						return [1, 1];
					}
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					player: "chooseToDiscardBegin",
				},
				charlotte: true,
				filter(event, player) {
					const evt = event.getParent();
					return evt.name == "huogong" && evt.card?.storage?.sxrmhuoe;
				},
				async cost(event, trigger, player) {
					if (
						player.countCards(trigger.position, card => {
							if (!lib.filter.cardDiscardable(card, player, trigger)) {
								return false;
							}
							return trigger.filterCard(card, player);
						})
					) {
						trigger.forced = true;
						const evt = trigger.getParent(2);
						evt.targets.splice(evt.num + 1);
					} else if (player.countCards("h")) {
						const evt = trigger.getParent();
						const next = evt.target.viewHandcards(player);
						event.next.remove(next);
						trigger.next.push(next);
					}
				},
			},
		},
	},
	sxrmtanduo: {
		audio: 2,
		trigger: { player: "phaseChange" },
		forced: true,
		filter(event, player) {
			if (!event.phaseList[event.num].startsWith("phaseDiscard")) {
				return false;
			}
			return player.needsToDiscard();
		},
		async content(event, trigger, player) {
			trigger.phaseList[trigger.num] = `phaseDraw|${event.name}`;
			await game.delayx();
		},
	},
};

export const translate = {
	sxrm_mifang: "慢糜芳",
	sxrm_mifang_prefix: "慢",
	sxrmhuoe: "火厄",
	sxrmhuoe_info: "结束阶段，你可以视为对至多四名其他角色使用一张【火攻】，若你有可弃置的牌，须弃置之并取消剩余目标，否则其观看你的手牌。结算结束后你分配因此展示的牌，若点数之和小于13，你失去1点体力。",
	sxrmtanduo: "贪惰",
	sxrmtanduo_info: "锁定技，你需要弃牌的弃牌阶段改为摸牌阶段。",
};

export const characterTitle = {
	sxrm_mifang: "负荆之臣",
};

export const rank = "a";

export const rarity = "epic";
