import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xinpi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xpchijie", "yinju"],
	},
};

export const skill = {
	xpchijie: {
		audio: 2,
		trigger: {
			target: "useCardToAfter",
		},
		filter(event, player) {
			const evt = event.getParent();
			const targets = evt.targets.slice(evt.num + 1);
			return event.player !== player && targets.length > 0;
		},
		usable: 1,
		prompt2(event, player) {
			const evt = event.getParent();
			const targets = evt.targets.slice(evt.num + 1);
			return `令${get.translation(event.card)}对${get.translation(targets)}无效`;
		},
		check(event, player) {
			const evt = event.getParent();
			const targets = evt.targets.slice(evt.num + 1);
			let num = 0;
			for (const current of targets) {
				num += get.effect(current, evt.card, evt.player, player);
			}
			return num < -1;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			evt.excluded.addArray(evt.targets);
		},
		group: "xpchijie2",
	},
	xpchijie2: {
		trigger: { global: "useCardAfter" },
		audio: "xpchijie",
		sourceSkill: "xpchijie",
		filter(event, player) {
			return event.player !== player && event.targets.includes(player) && event.cards.filterInD().length > 0 && !game.hasPlayer2(current => current.getHistory("damage", evt => evt.card === event.card).length > 0);
		},
		usable: 1,
		check(event, player) {
			return get.value(event.cards.filterInD(), player, "raw") > 0;
		},
		prompt2(event, player) {
			return `获得${get.translation(event.cards.filterInD())}。`;
		},
		async content(event, trigger, player) {
			await player.gain({
				cards: trigger.cards.filterInD(),
				log: true,
				animate: "gain2",
			});
		},
	},
	xpchijie4: {},
	yinju: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		filterTarget: lib.filter.notMe,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.yinju2 = event.target;
			player.addTempSkill("yinju2");
			event.target.addTempSkill("yinju2_target");
		},
		ai: {
			result: {
				order: 10,
				player(player, target) {
					if (player.hasCards("hs", card => get.tag(card, "damage") && player.canUse(card, target)) && target.hp <= 2) {
						return 0.1;
					}
					if (player.countCards("hes", card => player.canUse(card, target)) <= 2) {
						return -100;
					}
					return 1;
				},
				target(player, target) {
					return target.isDamaged() ? 5 : 3;
				},
			},
		},
	},
	yinju2: {
		trigger: {
			player: "useCardToPlayered",
			source: "damageBefore",
		},
		forced: true,
		onremove: true,
		filter(event, player, name) {
			if (name == "useCardToPlayered") {
				return event.target == player.storage.yinju2;
			}
			return event.player == player.storage.yinju2;
		},
		logTarget(event) {
			return event[event.name == "damage" ? "player" : "target"];
		},
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				trigger.cancel();
				await trigger.player.recover(trigger.num);
			} else {
				await game.asyncDraw([player, trigger.target]);
				await game.delayx();
			}
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (target !== player.storage.yinju2) {
						return;
					}
					if (card.name === "lebu") {
						return;
					}
					return [1, 0.6, 1, 0.6];
				},
			},
		},
		subSkill: {
			target: {
				charlotte: true,
				ai: {
					effect: {
						target(card, player, target) {
							if (!player || target !== player.storage.yinju2) {
								return;
							}
							if (card.name !== "huogong" && get.tag(card, "damage")) {
								return [0, target.isDamaged() ? 2.5 : 0.6, 0, 1];
							}
							return [1, 0.6, 1, 1];
						},
					},
				},
			},
		},
	},
};

export const translate = {
	xinpi: "辛毗",
	xpchijie: "持节",
	xpchijie_info: "每回合每项各限一次。1.当其他角色使用的牌对你结算结束后，你可以令此牌对所有后续目标无效。2.其他角色使用的牌结算完成时，若你是此牌的目标之一且此牌未造成过伤害，则你可以获得此牌对应的所有实体牌。",
	xpchijie2: "持节",
	yinju: "引裾",
	yinju_info: "限定技，出牌阶段，你可以选择一名其他角色。若如此做，直到回合结束：1.当你使用牌指定其为目标后，你与其各摸一张牌；2.当你即将对其造成伤害时，防止此伤害，然后其回复等量的体力。",
	yinju2: "引裾",
	"#xpchijie1": "此战不在急，请仲达明了。",
	"#xpchijie2": "持节阻战，奉帝赐诏。",
	"#yinju1": "据理直谏，吾人臣本分。",
	"#yinju2": "迁徙之计，危涉万民。",
	"#xinpi:die": "失民心，且无食……",
};

export const characterTitle = {
	xinpi: "一节肃六军",
};

export const characterIntro = {
	xinpi: "辛毗（生卒年不详），字佐治，颍川阳翟人。三国时期曹魏大臣。原居陇西（郡治在今甘肃临洮县），东汉光武帝建武年间，其先人东迁。当初，辛毗跟随其兄事袁绍。曹操任司空时，征召辛毗，他不受命。官渡战后，辛毗事袁绍的儿子袁谭。公元204年，曹操攻下邺城，上表推荐辛毗任议郎，后为丞相长史。公元220年，曹丕即皇帝位，以辛毗为侍中，赐爵关内侯，后赐广平亭侯。魏明帝即位，封辛毗颍乡侯，食邑三百户，后为卫尉。公元234年，诸葛亮屯兵渭南，司马懿上表魏明帝。魏明帝任辛毗为大将军军师，加使持节号。诸葛亮病逝后，辛毗返回，仍任卫尉。不久，逝世，谥肃侯。",
};

export const rank = "bm";

export const rarity = "rare";
