import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dragqianxun", "draglianying"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//龙陆逊
	dragqianxun: {
		trigger: { player: "phaseJudgeBegin" },
		filter(event, player) {
			return player.countCards("h") > 1;
		},
		enable: "phaseUse",
		selectCard: 2,
		filterCard: true,
		prompt: "弃置两张手牌并摸一张牌",
		check(card) {
			return 4 - get.value(card);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("h", 2, get.prompt(event.skill), "弃置两张手牌并弃置判定区里的一张牌")
				.set("ai", card => {
					if (_status.event.goon) {
						return 6 - get.value(card);
					}
					return 0;
				})
				.set(
					"goon",
					(() => {
						if (player.hasSkillTag("rejudge") && player.countCards("j") < 2) {
							return false;
						}
						return player.hasCard(card => {
							if (get.tag(card, "damage") && get.damageEffect(player, player, get.player(), get.natureList(card)) >= 0) {
								return false;
							}
							const cardx = { name: card.viewAs || card.name, cards: [card] };
							return get.effect(player, cardx, player, player) < 0;
						}, "j");
					})()
				)
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			if (trigger?.name === "phaseJudge") {
				await player.discard(event.cards);
				await player.discardPlayerCard(player, "j", true);
			} else {
				await player.draw();
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					if (player.countCards("h") > player.getHandcardLimit()) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	draglianying: {
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player) {
			if (player.countCards("h")) {
				return false;
			}
			const skills = player.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (!info || info.charlotte || get.skillInfoTranslation(skill, player).length === 0) {
					return false;
				}
				return true;
			});
			const evtx = event.getParent("useSkill", true);
			if (evtx && skills.includes(evtx.skill)) {
				return false;
			}
			if (skills.some(skill => event.getParent(skill, true, true))) {
				return false;
			}
			const evt = event.getl(player);
			return evt?.player === player && evt?.hs?.length > 0;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const result = await player.chooseToDiscard([1, 2], "弃置至多两张牌，若弃置两张牌则令一种牌名的牌对你无效", "he", true).forResult();
			if (result?.cards?.length > 1) {
				player.addTempSkill("draglianying_effect", { player: "phaseBegin" });
				const list = get.inpileVCardList(info => !player.getStorage("draglianying_effect").includes(info[2]) && !info[3]);
				if (!list.length) {
					return;
				}
				const result2 = await player
					.chooseButton(["令一种牌名对你无效", [list, "vcard"]], true)
					.set("ai", button => {
						const player = get.player();
						return -get.effect(player, { name: button.link[2] }, player, player);
					})
					.forResult();
				if (!result2.bool) {
					return;
				}
				player.markAuto("draglianying_effect", result2.links[0][2]);
			}
		},
		ai: {
			threaten: 0.8,
			effect: {
				player_use(card, player, target) {
					if (player.countCards("h") === 1) {
						return [1, 0.8];
					}
				},
				target(card, player, target) {
					if (get.tag(card, "loseCard") && target.countCards("h") === 1) {
						return 0.5;
					}
				},
			},
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player, tag) {
				if (player.countCards("h") !== 1) {
					return false;
				}
			},
		},
		subSkill: {
			effect: {
				trigger: {
					target: "useCardToBefore",
				},
				forced: true,
				onremove: true,
				charlotte: true,
				mark: true,
				intro: {
					content(storage, player) {
						if (!storage?.length) {
							return "无效果";
						}
						return `直到你的下回合开始前，${storage.map(i => get.translation(i)).join("、")}对你无效`;
					},
				},
				filter(event, player) {
					return player.getStorage("draglianying_effect").includes(event.card.name);
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (target.getStorage("draglianying_effect").includes(card.name)) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	drag_luxun: "龙陆逊",
	drag_luxun_prefix: "龙",
	dragqianxun: "谦逊",
	dragqianxun_info: "判定阶段开始时/出牌阶段，你可以弃置两张手牌，然后弃置判定区一张牌/摸一张牌。",
	draglianying: "连营",
	draglianying_info: "当你不因你持有的技能而失去最后的手牌时，你可以摸两张牌并选择一项：1.弃置一张牌；2.弃置两张牌，令一种牌名的牌对你无效直到你的下回合开始。",
};

export const characterTitle = {
	drag_luxun: "淑人君子",
};

export const rank = "bm";

export const rarity = "rare";
