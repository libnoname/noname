import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_ol_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spolxudai", "spolzhujiu", "spoljinglei"],
	},
};

export const skill = {
	//SP刘备
	spolxudai: {
		audio: 2,
		limited: true,
		trigger: { player: ["useCard", "respond", "damageEnd"] },
		filter(event, player) {
			if (!game.hasPlayer(current => current != player && !current.hasSkill("spolzhujiu", null, null, false))) {
				return false;
			}
			return event.name == "damage" || event.respondTo;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target != player && !target.hasSkill("spolzhujiu", null, null, false);
				})
				.set("ai", target => {
					return get.attitude(get.player(), target);
				})
				.forResult();
		},
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const {
				targets: [target],
			} = event;
			await target.addSkills("spolzhujiu");
		},
		derivation: "spolzhujiu",
	},
	spolzhujiu: {
		audio: 2,
		onChooseToUse(event) {
			if (!game.online && !event.spolzhujiu) {
				event.set("spolzhujiu", event.player.getHistory("useCard", evt => get.name(evt.card) == "jiu").length + 1);
			}
		},
		enable: "chooseToUse",
		viewAs: {
			name: "jiu",
		},
		position: "hes",
		filter(event, player) {
			const num = event.spolzhujiu;
			return typeof num == "number" && player.countCards("hes") >= num;
		},
		filterCard: true,
		selectCard() {
			const num = get.event().spolzhujiu;
			return [num, Infinity];
		},
		log: false,
		allowChooseAll: true,
		async precontent(event, trigger, player) {
			player.logSkill("spolzhujiu");
			if (event.result.cards?.some(i => get.suit(i) !== "club")) {
				player.tempBanSkill("spolzhujiu");
			}
		},
		check(card) {
			const player = get.player();
			if (game.hasPlayer(current => current.hasSkill("spoljinglei") && !current.storage.counttrigger?.spoljinglei && get.attitude(current, player) > 0 && current.getHp() > 1)) {
				if (get.position(card) !== "h") {
					return -get.value(card);
				}
				return 10 - ui.selected.cards.length - get.value(card);
			}
			const num = get.event().spolzhujiu;
			if (typeof num == "number" && ui.selected.cards.length >= num) {
				return 0;
			}
			return 6 - get.value(card);
		},
		ai: {
			save: true,
			order(item, player) {
				if (get.event().dying) {
					return 9;
				}
				if (game.hasPlayer(current => current.hasSkill("spoljinglei") && !current.storage.counttrigger?.spoljinglei && get.attitude(current, player) > 0 && current.getHp() > 1)) {
					return get.order({ name: "sha" }) + 0.2;
				}
				return get.order({ name: "jiu" }) + 0.1;
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg?.card && get.name(arg.card) === "tao")) && get.event()?.type === "phase" && game.hasPlayer(current => current.hasSkill("spoljinglei") && !current.storage.counttrigger?.spoljinglei && get.attitude(current, player) > 0 && current.getHp() > 1) && player.hasCard(card => get.name(card) !== "tao", "h");
				}
			},
		},
	},
	spoljinglei: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		usable: 1,
		filter(event, player) {
			return event.card.name === "jiu" && !game.hasPlayer(current => current.isDying());
		},
		check(event, player) {
			if (get.damageEffect(player, player, player, "thunder") > 0) {
				return true;
			}
			return (
				Math.max(
					...[0].concat(
						game
							.filterPlayer(target => {
								return target.hasSkill("spolzhujiu", null, null, false);
							})
							.map(target => {
								return get.info("spoljinglei").getEffect(player, target);
							})
					)
				) > 0
			);
		},
		async content(event, trigger, player) {
			await player.damage("thunder", "nosource");
			if (!player.isIn() || !game.hasPlayer(target => target.hasSkill("spolzhujiu", null, null, false))) {
				return;
			}
			const result = await player
				.chooseTarget(
					"惊雷：请选择一名拥有〖煮酒〗的角色",
					(card, player, target) => {
						return target.hasSkill("spolzhujiu", null, null, false);
					},
					true
				)
				.set("prompt2", "令其将手牌调整至体力上限（至多摸至5），然后若该角色不为你：其须将以此法弃置的牌交给你")
				.set("ai", target => get.info("spoljinglei").getEffect(get.player(), target))
				.forResult();
			const target = result.targets?.[0];
			if (!target) {
				return;
			}
			const num = target.maxHp - target.countCards("h");
			if (num === 0) {
				return;
			}
			if (num > 0) {
				await target.drawTo(Math.min(target.maxHp, 5));
			} else {
				const num = Math.min(
					target.countCards("h") - target.maxHp,
					target.countCards("h", card => lib.filter.cardDiscardable(card, target))
				);
				if (num === 0) {
					return;
				}
				const result = await target.chooseToDiscard(num, true, "allowChooseAll").forResult();
				if (player != target && result?.cards?.someInD("d")) {
					await player.gain(result.cards.filterInD("d"), "gain2").set("giver", target);
				}
			}
		},
		getEffect(player, target) {
			if (player.countCards("hs", card => player.canSaveCard(card, player)) < 2 - player.hp) {
				return 0;
			}
			const draw = Math.min(5, target.maxHp) - target.countCards("h");
			const eff1 = get.damageEffect(player, player, player, "thunder");
			if (draw > 0) {
				return get.effect(target, { name: "draw" }, player, player) * draw + eff1;
			}
			if (draw < -1) {
				return get.effect(target, { name: "guohe_copy", position: "h" }, player, player) * Math.sqrt(Math.min(target.countDiscardableCards(target, "h"), -draw)) + eff1;
			}
			return 0;
		},
		ai: { combo: "spolzhujiu" },
	},
};

export const translate = {
	sp_ol_liubei: "SP刘备",
	sp_ol_liubei_prefix: "SP",
	spolxudai: "虚待",
	spolxudai_info: `限定技，当你响应牌或受到伤害后，你可以令一名其他角色获得${get.poptip("spolzhujiu")}。`,
	spolzhujiu: "煮酒",
	spolzhujiu_info: "你可以将至少X+1张牌当【酒】使用（X为你本回合已使用过【酒】的次数），然后若这些牌存在非梅花牌，此技能失效直到回合结束。",
	spoljinglei: "惊雷",
	spoljinglei_info: `每回合限一次，一名角色使用【酒】结算结束后，若没有处于濒死的角色，你可以受到1点无来源的雷电伤害，令一名拥有${get.poptip("spolzhujiu")}的角色将手牌调整至体力上限（至多摸至5），然后若该角色不为你：其须将以此法弃置的牌交给你。`,
	"#spolxudai1": "曹公之邀，备莫敢辞。",
	"#spolxudai2": "孟德兄以礼相待，备岂有不应之理。",
	"#spolzhujiu1": "当下青梅正好，可为佐酒之资。",
	"#spolzhujiu2": "枝头梅子青青，值煮酒正熟，不可不赏。",
	"#spoljinglei1": "备得仕于朝，天下英雄，实有未知。",
	"#spoljinglei2": "闻惊雷而颤，备肉眼安识英雄？",
	"#sp_ol_liubei:die": "一介凡夫俗子，不识龙为何物。",
};

export const characterTitle = {
	sp_ol_liubei: "潜龙勿用",
};

export const rank = "bp";

export const rarity = "epic";
