import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanfu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["hfjieying", "weipo"],
		clans: ["颍川韩氏"],
	},
};

export const skill = {
	hfjieying: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => (get.attitude(player, target) * (1 + target.countCards("h", card => !get.tag(card, "damage") && target.hasValueTarget(card)))) / (1 + target.countCards("h")),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill("hfjieying2", { player: "phaseEnd" });
		},
		ai: {
			expose: 0.05,
		},
	},
	hfjieying2: {
		mod: {
			cardEnabled(card, player) {
				return player.storage.hfjieying2 ? false : undefined;
			},
			cardSavable(card, player) {
				return player.storage.hfjieying2 ? false : undefined;
			},
			targetInRange(card, player) {
				if (player === _status.currentPhase && (card.name === "sha" || get.type(card) === "trick")) {
					return true;
				}
			},
			aiOrder(player, card, num) {
				const info = get.info(card);
				if (!get.tag(card, "damage") && (!info || !info.toself)) {
					return num + 8;
				}
			},
		},
		onremove: true,
		trigger: { player: "useCard2" },
		direct: true,
		charlotte: true,
		sourceSkill: "hfjieying",
		filter(event, player) {
			if (player !== _status.currentPhase || event.targets.length !== 1) {
				return false;
			}
			const card = event.card;
			if (card.name !== "sha" && get.type(card) !== "trick") {
				return false;
			}
			const info = get.info(card);
			if (info.allowMultiple === false) {
				return false;
			}
			if (!event.targets || info.multitarget) {
				return false;
			}
			return game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(card, player, current));
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt("hfjieying2"),
					prompt2: `为${get.translation(trigger.card)}增加一个目标`,
					filterTarget: (card, player, target) => !_status.event.targets.includes(target) && lib.filter.targetEnabled2(_status.event.card, player, target),
					ai: target => {
						const trigger = _status.event.getTrigger();
						const player = _status.event.player;
						return get.effect(target, trigger.card, player, player);
					},
				})
				.set("card", trigger.card)
				.set("targets", trigger.targets)
				.forResult();
			if (!result.bool) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}

			const targets = result.targets;
			player.logSkill("hfjieying2", targets);
			trigger.targets.addArray(targets);
		},
		group: "hfjieying3",
		mark: true,
		intro: {
			content(player) {
				if (player) {
					return "不能使用牌直到回合结束";
				}
				return "使用【杀】或普通锦囊牌时无距离限制且可以多指定一个目标";
			},
		},
	},
	hfjieying3: {
		trigger: { source: "damageSource" },
		forced: true,
		popup: false,
		sourceSkill: "hfjieying",
		filter(event, player) {
			return !player.storage.hfjieying2 && player === _status.currentPhase;
		},
		async content(event, trigger, player) {
			player.storage.hfjieying2 = true;
		},
	},
	weipo: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			return player !== event.player && player.countCards("h") < Math.min(5, player.maxHp) && (event.card.name === "sha" || get.type(event.card) === "trick");
		},
		async content(event, trigger, player) {
			player.addTempSkill("weipo2");
			await player.drawTo(Math.min(5, player.maxHp));
			const evt = trigger.getParent();
			if (!evt.weipo) {
				evt.weipo = {};
			}
			evt.weipo[player.playerid] = player.countCards("h");
		},
	},
	weipo2: {
		charlotte: true,
		trigger: { global: "useCardAfter" },
		forced: true,
		popup: false,
		sourceSkill: "weipo",
		filter(event, player) {
			return event.weipo && event.weipo[player.playerid] !== undefined && event.weipo[player.playerid] > player.countCards("h");
		},
		async content(event, trigger, player) {
			player.tempBanSkill("weipo", { player: "phaseBegin" });
			if (!player.hasCards("h") || !trigger.player.isIn()) {
				return;
			}
			const result = await player
				.chooseCard({
					position: "h",
					forced: true,
					prompt: `将一张手牌交给${get.translation(trigger.player)}`,
				})
				.forResult();
			if (result.bool) {
				await player.give(result.cards, trigger.player);
			}
		},
	},
};

export const translate = {
	hanfu: "韩馥",
	hfjieying: "节应",
	hfjieying2: "节应",
	hfjieying3: "节应",
	hfjieying_info: "结束阶段，你可以选择一名其他角色，该角色下回合使用目标数为1的【杀】或普通锦囊牌无距离限制且可多指定一个目标，且当其造成伤害后，其无法再使用牌直到回合结束。",
	weipo: "危迫",
	weipo_info: "锁定技，其他角色使用【杀】或普通锦囊牌指定你为目标后，若你的手牌数小于X，则你将手牌摸至X张，并记录摸牌事件结算后的手牌数Y。此牌结算结束后，若你的手牌数小于Y，则你将一张手牌交给此牌的使用者，且此技能失效直到你的下回合开始。（X为你的体力上限且至多为5）",
	"#hfjieying1": "秉志持节，应时而动。",
	"#hfjieying2": "授节于汝，随机应变！",
	"#weipo1": "临渊勒马，进退维谷！",
	"#weipo2": "前狼后虎，朝不保夕！",
	"#hanfu:die": "袁本初，你为何不放过我！",
};

export const characterTitle = {
	hanfu: "度势恇然",
};

export const characterIntro = {
	hanfu: "韩馥（？—191年），字文节，颍川郡（今河南禹州）人。东汉末年的诸侯，冀州牧。韩馥担任过东汉的御史中丞，之后被董卓举荐为冀州牧；在各诸侯起兵讨伐董卓时，韩馥也是其中之一的参与者。韩馥与袁绍也曾经有意立刘虞为皇帝。当时冀州民殷人盛，兵粮优足，于是袁绍便用计夺取冀州，韩馥被迫投靠张邈；之后张邈与袁绍的使者见面，韩馥以为是要来杀害自己的，于是在厕所中以刻书用的小刀自杀。",
};

export const rank = "b";

export const rarity = "rare";
