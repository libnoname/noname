import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhurong: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["sblieren", "sbjuxiang"],
		doubleGroup: ["shu", "qun"],
		names: "null|null",
	},
};

export const skill = {
	//祝融
	sblieren: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.targets.length === 1 && event.card.name === "sha" && player.canCompare(event.target);
		},
		check(event, player) {
			return get.attitude(player, event.target) <= 0 || game.hasPlayer(current => get.damageEffect(current, player, player) > 0);
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const result = await player.chooseToCompare(trigger.target).forResult();
			if (result?.bool) {
				player.addTempSkill("sblieren_damage");
				if (!trigger.card.storage) {
					trigger.card.storage = {};
				}
				trigger.card.storage.sblieren = [player, trigger.target];
			}
		},
		subSkill: {
			damage: {
				audio: "sblieren",
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return (
						event.card.name === "sha" &&
						event.card.storage &&
						event.card.storage.sblieren &&
						event.card.storage.sblieren[0] === player &&
						game.hasPlayer(current => {
							return !event.card.storage.sblieren.includes(current);
						})
					);
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const target = trigger.card.storage.sblieren[1];
					event.result = await player
						.chooseTarget({
							prompt: `烈刃：是否对除${get.translation(target)}外的一名其他角色造成1点伤害？`,
							filterTarget: (card, player, target) => target !== _status.event.targeted && target !== player,
						})
						.set("targeted", target)
						.set("ai", targetx => get.damageEffect(targetx, _status.event.player, _status.event.player))
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.damage();
				},
			},
		},
	},
	sbjuxiang: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		forced: true,
		direct: true,
		filter(event, player) {
			return !player.hasHistory("useCard", evt => evt.card.name === "nanman") && (!_status.sbjuxiang_nanman || _status.sbjuxiang_nanman.length);
		},
		group: ["sbjuxiang_cancel", "sbjuxiang_gain"],
		async content(event, trigger, player) {
			if (!_status.sbjuxiang_nanman) {
				_status.sbjuxiang_nanman = [
					{ name: "nanman", number: 7, suit: "spade" },
					{ name: "nanman", number: 7, suit: "club" },
				];
				game.broadcastAll(() => {
					if (!lib.inpile.includes("nanman")) {
						lib.inpile.add("nanman");
					}
				});
			}
			const result = await player
				.chooseTarget({
					prompt: "请选择【巨象】的目标",
					prompt2: `将游戏外的随机一张【南蛮入侵】交给一名角色（剩余${get.cnNumber(_status.sbjuxiang_nanman.length)}张）`,
					forced: true,
					ai: target => {
						const player = _status.event.player;
						return Math.max(0, target.getUseValue({ name: "nanman" })) * get.attitude(player, target) * (target === player ? 0.5 : 1);
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("sbjuxiang", target);
			if (!_status.sbjuxiang_nanman.length) {
				return;
			}
			const info = _status.sbjuxiang_nanman.randomRemove();
			const card = game.createCard2(info);
			const gainEvent = target.gain({ cards: [card], animate: "gain2" });
			gainEvent.giver = player;
			await gainEvent;
		},
		ai: {
			expose: 0.05,
			effect: {
				target(card) {
					if (card.name === "nanman") {
						return [0, 1, 0, 0];
					}
				},
			},
		},
		subSkill: {
			cancel: {
				audio: "sbjuxiang",
				trigger: { target: "useCardToBefore" },
				forced: true,
				priority: 15,
				filter(event, player) {
					return event.card.name === "nanman";
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			gain: {
				audio: "sbjuxiang",
				trigger: { global: "useCardAfter" },
				forced: true,
				filter(event, player) {
					return event.card.name === "nanman" && event.player !== player && event.cards.filterInD().length > 0;
				},
				async content(event, trigger, player) {
					await player.gain({ cards: trigger.cards.filterInD(), animate: "gain2" });
				},
			},
		},
	},
};

export const translate = {
	sb_zhurong_prefix: "谋",
	sb_zhurong: "谋祝融",
	sblieren: "烈刃",
	sblieren_info: "当你使用【杀】指定唯一目标后，你可以与其拼点。若你赢，此【杀】结算结束后，你可以对另一名其他角色造成1点伤害。",
	sbjuxiang: "巨象",
	sbjuxiang_info: "锁定技。①【南蛮入侵】对你无效。②当其他角色使用【南蛮入侵】结算结束后，你获得此牌对应的所有实体牌。③结束阶段，若你未于本回合使用过【南蛮入侵】，你将一张游戏外的随机【南蛮入侵】（共两张）交给一名角色。",
	"#sblieren1": "哼！可知本夫人厉害？",
	"#sblieren2": "我的飞刀，谁敢小瞧？",
	"#sbjuxiang1": "哼！何须我亲自出马！",
	"#sbjuxiang2": "都给我留下吧！",
	"#sb_zhurong:die": "大王……这诸葛亮果然厉害……",
};

export const characterTitle = {
	sb_zhurong: "野性的女王",
};

export const rank = "am";

export const rarity = "epic";
