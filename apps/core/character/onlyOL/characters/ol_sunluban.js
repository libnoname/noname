import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["olzenhui", "oljiaojin"],
	},
};

export const skill = {
	//界大虎
	olzenhui: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (!event.targets.length || !event.isFirstTarget) {
				return false;
			}
			const card = event.card,
				info = get.info(card);
			if ((card.name != "sha" && info.type != "trick") || info.singleCard) {
				return false;
			}
			if (!player.isPhaseUsing() || player.getStorage("olzenhui_used")?.length > 1) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && !event.targets.includes(current) && lib.filter.targetEnabled2(card, player, current) && lib.filter.targetInRange(card, player, current);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					if (player == target) {
						return false;
					}
					const evt = _status.event.getTrigger();
					return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
				})
				.set("ai", function (target) {
					const trigger = _status.event.getTrigger(),
						player = _status.event.player;
					return Math.max(target.countGainableCards(player, "he") ? get.effect(target, { name: "shunshou_copy2" }, player, player) : 0, get.effect(target, trigger.card, player, player));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("olzenhui_used", "phaseUseAfter");
			const target = event.targets[0];
			const result = player.getStorage("olzenhui_used").length
				? {
						bool: true,
						index: 1 - player.getStorage("olzenhui_used")[0],
					}
				: target.countGainableCards(player, "he")
					? await target
							.chooseControl()
							.set("choiceList", [`交给${get.translation(player)}一张牌，然后代替其成为${get.translation(trigger.card)}的使用者`, `成为${get.translation(trigger.card)}的额外目标`])
							.set("ai", function () {
								const trigger = _status.event.getTrigger(),
									{ player, source } = get.event();
								if (!player.countGainableCards(source, "he")) {
									return 0;
								}
								const eff = get.effect(player, trigger.card, source, source);
								if (get.attitude(player, source) > 0 && eff < 0) {
									return 0;
								}
								return get.effect(player, { name: "shunshou_copy2" }, source, source) > eff ? 1 : 0;
							})
							.set("source", player)
							.forResult()
					: {
							bool: true,
							index: 1,
						};
			player.markAuto("olzenhui_used", [result.index]);
			const evt = trigger.getParent();
			if (result.index == 0) {
				trigger.untrigger();
				if (evt.addCount !== false) {
					evt.addCount = false;
					const stat = evt.player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				}
				evt.player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
				await target.chooseToGive(player, "he", true);
			} else {
				game.log(target, "成为了", trigger.card, "的额外目标");
				evt.targets.push(target);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	oljiaojin: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return player.countCards("he", card => (!get.is.damageCard(card) && get.type2(card) == "trick") || get.type(card) == "equip") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					position: "he",
					prompt: get.prompt2(event.skill),
					filterCard(card, player) {
						return (!get.is.damageCard(card) && get.type2(card) == "trick") || get.type(card) == "equip";
					},
					ai(card) {
						let player = _status.event.player;
						if (player.hp == 1 || _status.event.getTrigger().num > 1) {
							return 9 - get.value(card);
						}
						if (player.hp == 2) {
							return 8 - get.value(card);
						}
						return 7 - get.value(card);
					},
					chooseonly: true,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.modedDiscard({ cards: event.cards });
			await game.delay(0.5);
			trigger.cancel();
			if (trigger.cards?.someInD("od")) {
				await player.gain({ cards: trigger.cards.filterInD("od"), animate: "gain2" });
			}
		},
	},
};

export const translate = {
	ol_sunluban: "OL界孙鲁班",
	ol_sunluban_prefix: "OL界",
	olzenhui: "谮毁",
	olzenhui_info: "出牌阶段各限一次，你使用【杀】或普通锦囊牌（【借刀杀人】等带有指向性目标的牌除外）指定目标时，可以令一名能成为此牌目标的角色选择一项：1.交给你一张牌并代替你成为此牌使用者（不计次数）；2.成为此牌的额外目标。",
	oljiaojin: "骄矜",
	oljiaojin_info: "你受到伤害时，可以弃置一张非伤害锦囊牌或装备牌并防止此伤害，然后获得造成伤害的牌。",
	"#olzenhui1": "父疾，而子不侍，此为不孝。",
	"#olzenhui2": "君患，而臣不忧，是为不忠。",
	"#oljiaojin1": "天家贵胄，岂是汝诏可收？",
	"#oljiaojin2": "同泽无怨，哼，惟心不自安。",
	"#ol_sunluban:die": "此皆熊、损所白，我实不知。",
};

export const characterTitle = {
	ol_sunluban: "为虎作伥",
};

export const rank = "am";

export const rarity = "rare";
