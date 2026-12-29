import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_guanxing: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyconglong", "tyzhaowu"],
	},
};

export const skill = {
	//关兴
	tyconglong: {
		trigger: {
			global: ["useCard", "damageBegin1", "phaseEnd"],
		},
		filter(event, player) {
			if (event.name === "phase") {
				let num = 0;
				player.getHistory("lose", evt => {
					if (evt.type === "discard") {
						num += evt.cards2.length;
					}
				});
				return num >= 2;
			}
			if (!event.card || event.card.name !== "sha" || get.color(event.card) !== "red") {
				return false;
			}
			return player.countCards("he", card => get.type2(card) === (event.name === "damage" ? "equip" : "trick"));
		},
		frequent: true,
		async cost(event, trigger, player) {
			if (trigger.name === "phase") {
				event.result = await player.chooseBool(get.prompt(event.skill), "摸一张牌").set("frequentSkill", event.skill).forResult();
			} else {
				const eff1 = get.damageEffect(trigger.player, trigger.source, player);
				const eff2 = get.attitude(player, trigger.player);
				event.result = await player
					.chooseToDiscard("he", card => {
						const type = _status.event.typex;
						return get.type2(card) === type;
					})
					.set("typex", trigger.name === "damage" ? "equip" : "trick")
					.set("prompt", get.prompt(event.skill))
					.set("prompt2", trigger.name === "damage" ? "令此伤害+1" : "令此牌不可响应")
					.set("eff", trigger.name === "damage" ? eff1 : eff2)
					.set("ai", card => {
						if (get.event().eff <= 0) {
							return 0;
						}
						if (get.color(card) === "red") {
							return 4 - get.value(card);
						}
						return 8 - get.value(card);
					})
					.set("chooseonly", true)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.draw();
			} else {
				await player.discard(event.cards);
				if (trigger.name === "damage") {
					trigger.num++;
				} else {
					trigger.directHit.addArray(game.players);
				}
			}
		},
	},
	tyzhaowu: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			return event.source && event.source !== player;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("he", get.prompt2(event.skill, trigger.source))
				.set("ai", card => {
					const player = get.player();
					const target = get.event().getTrigger().source;
					if (get.attitude(player, target) >= 0 || player.getStorage("tyzhaowu").includes(target)) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.set("chooseonly", true)
				.forResult();
			event.result.targets = [trigger.source];
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			player.addTempSkill("tyzhaowu_wusheng", "roundStart");
			player.markAuto("tyzhaowu_wusheng", event.targets);
		},
		subSkill: {
			wusheng: {
				mark: true,
				intro: {
					content: "本轮可对$使用父亲的力量",
				},
				charlotte: true,
				onremove: true,
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("tyzhaowu_wusheng").includes(target)) {
							return true;
						}
					},
					playerEnabled(card, player, target) {
						if (player.getStorage("tyzhaowu_wusheng").includes(target)) {
							return;
						}
						if (card.storage?.tyzhaowu) {
							return false;
						}
					},
				},
				locked: false,
				audio: "new_rewusheng",
				enable: "chooseToUse",
				filterCard(card, player) {
					return get.color(card) === "red";
				},
				position: "hes",
				viewAs: {
					name: "sha",
					storage: {
						tyzhaowu: true,
					},
				},
				viewAsFilter(player) {
					if (!player.countCards("hes", { color: "red" })) {
						return false;
					}
				},
				prompt: "将一张红色牌当杀使用或打出",
				check(card) {
					const val = get.value(card);
					return 5 - val;
				},
				ai: {
					respondSha: true,
					skillTagFilter(player) {
						if (!player.countCards("hes", { color: "red" })) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ty_guanxing: "桃关兴",
	ty_guanxing_prefix: "桃",
	tyconglong: "从龙",
	tyconglong_info: "一名角色使用红色【杀】时，你可以弃置一张锦囊牌，令此【杀】不可被响应；一名角色受到红色【杀】造成的伤害时，你可以弃置一张装备牌，令此伤害+1；一名角色的回合结束时，若你本回合弃置过至少两张牌，你可以摸一张牌。",
	tyzhaowu: "昭武",
	tyzhaowu_info: "当你受到其他角色造成的伤害后，你可以弃置一张牌。若如此做，直到本轮结束，你可以将一张红色牌当【杀】对其使用，且你对其使用牌无距离限制。",
};

export const characterTitle = {
	ty_guanxing: "少有令闻",
};

export const rank = "bp";

export const rarity = "rare";
