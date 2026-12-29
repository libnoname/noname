import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gaolan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xiying"],
	},
};

export const skill = {
	//官渡之战
	xiying: {
		trigger: { player: "phaseUseBegin" },
		audio: 2,
		filter(event, player) {
			return player.hasCards("h", card => _status.connectMode || get.type(card) !== "basic");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2("xiying"),
					position: "h",
					filterCard: card => get.type(card) !== "basic",
					chooseonly: true,
					ai: card => _status.event.val - get.value(card),
				})
				.set("val", 4 * Math.sqrt(game.countPlayer(current => get.attitude(player, current) < 0 && current.hasCards("he"))))
				.forResult();
			if (event.result.bool) {
				event.result.targets = game.filterPlayer(current => current !== player);
				event.result.targets.sortBySeat();
			}
		},
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards, discarder: player });
			player.addTempSkill("xiying_gain");
			for (const target of event.targets) {
				if (!target.isIn()) {
					continue;
				}
				const result = await target
					.chooseToDiscard({
						position: "he",
						prompt: "弃置一张牌，或本回合内不能使用或打出牌",
						ai: card => {
							const current = _status.event.player;
							const source = _status.event.getTrigger().player;
							if (get.attitude(source, current) > 0) {
								return -1;
							}
							if (_status.event.getRand() > 0.5) {
								return 5 - get.value(card);
							}
							return -1;
						},
					})
					.forResult();
				if (!result.bool) {
					target.addTempSkill("xiying2");
				}
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.target.hasSkill("xiying2");
			},
		},
		subSkill: {
			gain: {
				audio: "xiying",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.getHistory("sourceDamage", evt => evt.isPhaseUsing(player)).length > 0;
				},
				async content(event, trigger, player) {
					const card = get.cardPile2(card => {
						const type = get.type(card, null, false);
						if (type !== "basic" && type !== "trick") {
							return false;
						}
						return get.tag(card, "damage") > 0;
					});
					if (!card) {
						return;
					}
					await player.gain({ cards: [card], animate: "gain2" });
				},
			},
		},
	},
	xiying2: {
		mark: true,
		intro: { content: "本回合内不能使用或打出牌" },
		mod: {
			cardEnabled(card) {
				return false;
			},
			cardSavable(card) {
				return false;
			},
			cardRespondable(card) {
				return false;
			},
		},
	},
};

export const translate = {
	gaolan: "OL高览",
	gaolan_prefix: "OL",
	xiying: "袭营",
	xiying2: "袭营",
	xiying_info: "出牌阶段开始时，你可以弃置一张非基本手牌，然后令所有其他角色依次选择一项：弃置一张牌，或本回合内不能使用或打出牌；且你本回合内获得如下效果：结束阶段，若你于本回合的出牌阶段内造成过伤害，则你从牌堆中获得一张伤害性基本牌或普通锦囊牌。",
	"#xiying1": "此番若功不能成，我军恐难以再战。",
	"#xiying2": "速袭曹营，以解乌巢之难！",
	"#gaolan:die": "郭图小辈之计……误军呐！",
};

export const characterTitle = {
	gaolan: "诽殇之柱",
};

export const rank = "c";

export const rarity = "junk";
