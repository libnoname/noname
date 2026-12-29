import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_zhangji: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["casilve", "casuibian"],
	},
};

export const skill = {
	//长安张济
	casilve: {
		audio: "xinfu_tunjun",
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseTarget(
					get.prompt(event.skill),
					"改为获得任意名角色至多两张牌",
					[1, 2],
					(card, player, target) => target.countCards("h") > 0,
					target => {
						const att = get.attitude(_status.event.player, target);
						if (target.hasSkill("tuntian")) {
							return att / 10;
						}
						return 1 - att;
					}
				)
				.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			if (targets.length > 1) {
				await player.gainMultiple(targets, "he");
			} else {
				await player.gainPlayerCard(targets[0], [1, 2], "he", true);
			}
			trigger.changeToZero();
			const num = Math.min(
				player.getHistory("gain", evt => evt.getParent(event.name) === event).reduce((sum, evt) => (sum += evt.cards?.length || 0), 0),
				player.countCards("he")
			);
			const result = await player
				.chooseCard("he", `肆掠：将${get.cnNumber(num)}置于武将牌上`, num, true)
				.set("ai", card => 7 - get.value(card))
				.forResult();
			if (result.bool) {
				const next = player.addToExpansion(result.cards, player, "giveAuto");
				next.gaintag.add(event.name);
				await next;
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: {
			threaten: 2,
			expose: 0.3,
			ai: { combo: "casuibian" },
		},
	},
	casuibian: {
		audio: "xinfu_lveming",
		trigger: { global: "useCard" },
		filter(event, player) {
			const suit = get.suit(event.card, event.player);
			return player.getExpansions("casilve").some(card => get.suit(card, false) === suit);
		},
		async cost(event, trigger, player) {
			const suit = get.suit(trigger.card, trigger.player);
			const result = await player
				.chooseButton([
					get.prompt(event.skill, trigger.player),
					[
						[
							["damage", `弃置所有花色为${get.translation(suit)}的“掠”，对其造成1点伤害`],
							["draw", "与其各摸一张牌"],
							["losehp", `失去1点体力并令${get.translation(trigger.card)}失效，然后将此牌交给一名角色并摸一张牌`],
						],
						"textbutton",
					],
				])
				.set("ai", button => {
					const { player } = get.event();
					const trigger = get.event().getTrigger();
					switch (button.link) {
						case "damage": {
							return get.damageEffect(trigger.player, player, player) / 10;
						}
						case "draw": {
							return 2;
						}
						case "losehp": {
							let eff = 1 + get.effect(player, { name: "losehp" }, player, player);
							if (trigger.targets?.length) {
								for (const target of trigger.targets) {
									eff -= get.effect(target, trigger.card, player, player);
								}
							}
							return eff;
						}
					}
					return 0;
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.bool ? result.links[0] : null,
			};
		},
		async content(event, trigger, player) {
			const sel = event.cost_data;
			switch (sel) {
				case "damage": {
					const cards = player.getExpansions("casilve").filter(card => get.suit(card, false) === get.suit(trigger.card, trigger.player));
					if (cards.length) {
						await player.loseToDiscardpile(cards);
					}
					player.line(trigger.player, "green");
					await trigger.player.damage();
					break;
				}
				case "draw": {
					await game.asyncDraw([player, trigger.player]);
					break;
				}
				case "losehp": {
					await player.loseHp();
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					if (trigger.cards.length) {
						const result = await player
							.chooseTarget(`随变：令一名角色获得${get.translation(trigger.cards)}`, true)
							.set("ai", target => {
								const player = get.player();
								return get.attitude(player, target);
							})
							.forResult();
						if (result.bool) {
							await result.targets[0].gain(trigger.cards, "gain2");
						}
					}
					await player.draw();
					break;
				}
			}
		},
		ai: { combo: "casilve" },
	},
};

export const translate = {
	ca_zhangji: "长安张济",
	ca_zhangji_prefix: "长安",
	casilve: "肆掠",
	casilve_info: "摸牌阶段开始时，你可以改为获得任意名角色至多两张牌，然后将等量的牌置于武将牌上，称为“掠”。",
	casuibian: "随变",
	casuibian_info: "一名角色使用与“掠”花色相同的牌时，你可选择一项：1.弃置所有此花色“掠”并对其造成1点伤害；2.与其各摸一张牌；3.失去1点体力令此牌无效，然后将此牌交给一名角色并摸一张牌。",
};

export const characterTitle = {
	ca_zhangji: "悍威狠决",
};

export const rank = "bm";

export const rarity = "rare";
