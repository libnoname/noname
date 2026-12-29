import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_caoxing: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbjinzu", "mbanxian"],
	},
};

export const skill = {
	mbjinzu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => current != player);
		},
		filterTarget(card, player, target) {
			return target != player;
		},
		position: "h",
		filterCard: true,
		check(card) {
			const player = get.player();
			let num = player.countCards("h"),
				sha = player.countCards("h", "sha");
			if (sha && num - sha > 0 && player.hasUseTarget("sha", undefined, true)) {
				return get.name(card, player) != "sha";
			}
			return 20 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: 0,
		async content(event, trigger, player) {
			const card = event.cards[0],
				target = event.target;
			if (!target.countCards("h")) {
				//神秘结算之空城即背水
				player.$throw(card);
				await player.showCards(card, get.translation(player) + "发动了【劲镞】");
				await player.modedDiscard(card);
				const stat = player.getStat().skill;
				if (stat.mbjinzu) {
					delete stat.mbjinzu;
				}
				const skill = "mbjinzu_effect";
				player.storage[skill] ??= new Map();
				player.storage[skill].set(target, !player.storage[skill].has(target) ? 1 : player.storage[skill].get(target) + 1);
				player.addTempSkill(skill);
				player.markSkill(skill);
				return;
			}
			const result =
				target.countCards("h") > 2
					? await target.chooseCard("劲镞：展示两张手牌", 2, "h", true).forResult()
					: {
							bool: true,
							cards: target.getCards("h"),
						};
			if (!result?.bool) {
				return;
			}
			const cards = [card].concat(result.cards);
			player.$throw(card);
			target.$throw(result.cards);
			game.log(player, "展示了", player, "的", card, "和", target, "的", result.cards);
			await player.showCards(cards, get.translation(player) + "发动了【劲镞】").set("log", false);
			const numbers = cards.map(card => get.number(card)).toUniqued(),
				min = Math.min(...numbers),
				max = Math.max(...numbers),
				number = get.number(card);
			if (number == min || number == max) {
				const lose_list = [
					[player, [card]],
					[target, result.cards],
				];
				await game
					.loseAsync({
						lose_list: lose_list,
					})
					.setContent("discardMultiple");
				const stat = player.getStat().skill;
				if (stat.mbjinzu) {
					delete stat.mbjinzu;
				}
			}
			if (result.cards.some(cardx => get.number(cardx) <= number) && result.cards.some(cardx => get.number(cardx) >= number)) {
				const skill = "mbjinzu_effect";
				player.storage[skill] ??= new Map();
				player.storage[skill].set(target, !player.storage[skill].has(target) ? 1 : player.storage[skill].get(target) + 1);
				player.addTempSkill(skill);
				player.markSkill(skill);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				audio: "mbjinzu",
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card?.name == "sha";
				},
				forced: true,
				async content(event, trigger, player) {
					const targets = Array.from(player.storage[event.name].keys()).sortBySeat();
					trigger.directHit.addArray(targets);
					for (const [target, num] of player.storage[event.name]) {
						const id = target.playerid;
						const map = trigger.customArgs;
						map[id] ??= {};
						if (typeof map[id].extraDamage !== "number") {
							map[id].extraDamage = 0;
						}
						map[id].extraDamage += num;
					}
					player.removeSkill(event.name);
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (tag == "directHit_ai" && (arg?.card?.name !== "sha" || !player.getStorage("mbjinzu_effect", new Map())?.has(arg?.target))) {
							return false;
						}
					},
				},
				intro: {
					content(storage, player) {
						if (!storage?.size) {
							return "";
						}
						let str = "下一张杀不可响应的角色和对应伤害增加值";
						for (const [target, num] of storage) {
							str += `<li>${get.translation(target)}：${num}`;
						}
						return str;
					},
				},
				targetprompt2: target => {
					const player = get.player(),
						card = get.card();
					if (card?.name == "sha") {
						if (player.getStorage("mbjinzu_effect", new Map())?.has(target)) {
							return `强命+${player.getStorage("mbjinzu_effect", new Map()).get(target)}`;
						}
					}
				},
				onChooseToUse(event) {
					event.targetprompt2.add(lib.skill.mbjinzu_effect.targetprompt2);
				},
				onChooseTarget(event) {
					event.targetprompt2.add(lib.skill.mbjinzu_effect.targetprompt2);
				},
			},
		},
		ai: {
			order(item, player) {
				let sha = player.countCards("hs", card => card.name == "sha" && player.hasUseTarget("sha", true, true));
				if (!sha.length) {
					return 0.5;
				} else if (player.countCards("hs", card => get.tag(card, "draw"))) {
					return 0;
				} else if (!game.hasPlayer(target => target != player && get.attitude(player, target) < 0 && lib.skill.mbjinzu.ai.result.target(player, target) < 0)) {
					return 0;
				}
				return 9;
			},
			result: {
				target(player, target) {
					if (!target.hasCards("h")) {
						let sha = player.countCards("hs", card => card.name == "sha" && player.hasUseTarget("sha", true, true));
						if (!sha.length) {
							return 0;
						} else if (target.hasSkillTag("filterDamage", null, { player })) {
							return 0;
						} else if (!player.hasCards("h", "sha")) {
							return 0;
						} else if (!player.canUse("sha", target, undefined, true)) {
							return 0;
						} else if (get.effect(target, { name: "sha" }, player, player) < 0) {
							return 0;
						} else if (player.hasHistory("useSkill", evt => evt.skill == "mbanxian") && !player.canUse("sha", target, true, true)) {
							return 0;
						}
					}
					return -1;
				},
			},
		},
	},
	mbanxian: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard") {
				return false;
			}
			const evt = event.getl(player);
			if (!evt?.hs?.some(i => get.position(i, true) == "d" && i.name == "sha")) {
				return false;
			}
			const history = player
				.getHistory("lose", evtx => {
					if (evtx.type != "discard") {
						return false;
					}
					return evtx?.hs?.length;
				})
				.map(evtx => (event.name == "lose" ? evtx : evtx.getParent()));
			return history.indexOf(event) == 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt2(event.skill), trigger.getl(player).hs])
				.set("filterButton", button => {
					return get.event().canGain.includes(button.link);
				})
				.set(
					"canGain",
					trigger.getl(player).hs.filter(card => get.position(card, true) == "d" && card.name == "sha")
				)
				.forResult();
			event.result = {
				bool: result.bool,
				cards: result?.links,
			};
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.gain(cards, "gain2");
			if (player.hasUseTarget(cards[0], false, false)) {
				await player.chooseUseTarget(cards[0], true, false, "nodistance");
			}
		},
		//group: "mbanxian_draw",
		subSkill: {
			draw: {
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event?.card?.name == "sha" && event.getParent("mbanxian", true);
				},
				popup: false,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw(2);
				},
			},
		},
	},
};

export const translate = {
	mb_caoxing: "射曹性",
	mb_caoxing_prefix: "射",
	mbjinzu: "劲镞",
	mbjinzu_info: "出牌阶段限一次，你可以选择一名其他角色，与其分别同时展示一/两张手牌，若你的展示牌点数在所有牌中：为最值，你弃置所有展示牌，重置此技能；不为唯一最值，你本回合使用的下一张【杀】对其造成伤害+1且其不可响应。",
	mbanxian: "暗弦",
	mbanxian_info: "你每回合首次弃置手牌时，可以获得并使用其中的一张【杀】（无距离次数限制）。",
	"#mb_caoxing:die": "未想此子，竟恐怖如斯。",
	"#mbanxian1": "今日让尔，知我箭术的厉害！",
	"#mbanxian2": "暗挽雕弓，箭引霹雳之声！",
	"#mbjinzu1": "此箭一出，必丧我流矢之下！",
	"#mbjinzu2": "纵汝武艺通天，亦躲不过我穿心一箭。",
};

export const characterTitle = {
	mb_caoxing: "喙睛阴鸷",
};

export const rank = "bp";

export const rarity = "rare";
