import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caozhen: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["residi"],
	},
};

export const skill = {
	residi: {
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		audio: 2,
		filter(event, player) {
			return (
				player.countCards("he", function (card) {
					if (_status.connectMode) {
						return true;
					}
					return get.type(card) != "basic";
				}) > 0
			);
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseCard("he", get.prompt("residi"), "将一张非基本牌置于武将牌上作为“司”", function (card, player) {
					return get.type(card) != "basic";
				})
				.set("ai", function (card) {
					if (get.position(card) == "e") {
						return 5 + player.hp - get.value(card);
					}
					return 7 - get.value(card);
				})
				.forResult();

			// step 1
			if (result.bool) {
				player.logSkill("residi");
				player.addToExpansion(result.cards, "give", player).gaintag.add("residi");
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		group: "residi_push",
		ai: {
			notemp: true,
		},
	},
	residi_push: {
		trigger: { global: "phaseUseBegin" },
		direct: true,
		sourceSkill: "residi",
		filter(event, player) {
			return event.player != player && player.getExpansions("residi").length > 0;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseButton([get.prompt("residi", trigger.player), player.getExpansions("residi")])
				.set("ai", function (button) {
					var player = _status.event.player;
					var target = _status.event.getTrigger().player;
					if (get.attitude(player, target) > -1) {
						return 0;
					}
					var card = button.link;
					var color = get.color(button.link, false);
					var eff = target.countCards("h", function (card) {
						return get.color(card, target) == color && target.hasValueTarget(card);
					});
					if (
						!target.countCards("h", function (card) {
							return get.color(card, target) == color && get.name(card, target) == "sha" && target.hasValueTarget(card);
						})
					) {
						eff += 1.5;
					}
					if (
						!target.countCards("h", function (card) {
							return get.color(card, target) == color && get.type2(card, target) == "trick" && target.hasValueTarget(card);
						})
					) {
						eff += 1.5;
					}
					return eff - 1;
				})
				.forResult();

			// step 1
			if (result.bool) {
				if (!trigger.residi) {
					trigger.residi = [];
				}
				trigger.residi.push(player);
				var card = result.links[0];
				var target = trigger.player;
				player.logSkill("residi", target);
				player.loseToDiscardpile(card);
				var color = get.color(card, false);
				if (!target.storage.residi2) {
					target.storage.residi2 = [];
				}
				target.storage.residi2.add(color);
				target.addTempSkill("residi2", "phaseUseAfter");
				target.markSkill("residi2");
				player.addTempSkill("residi3", "phaseUseAfter");
			}
		},
	},
	residi2: {
		onremove: true,
		mod: {
			cardEnabled(card, player) {
				if (player.getStorage("residi2").includes(get.color(card, player))) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (player.getStorage("residi2").includes(get.color(card, player))) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.getStorage("residi2").includes(get.color(card, player))) {
					return false;
				}
			},
		},
		intro: {
			content: "不能使用或打出$牌",
		},
		marktext: "敌",
	},
	residi3: {
		audio: "residi",
		trigger: { global: "phaseUseEnd" },
		forced: true,
		sourceSkill: "residi",
		filter(event, player) {
			if (!event.residi || !event.residi.includes(player)) {
				return false;
			}
			var sha = player.canUse("sha", event.player, false),
				trick = true;
			event.player.getHistory("useCard", function (evt) {
				if (evt.getParent("phaseUse") != event) {
					return false;
				}
				if (sha && evt.card.name == "sha") {
					sha = false;
				}
				if (trick && get.type2(evt.card, false) == "trick") {
					trick = false;
				}
			});
			return sha || trick;
		},
		async content(event, trigger, player) {
			const canUseSha = player.canUse("sha", trigger.player, false);
			let sha = canUseSha;
			let trick = true;

			trigger.player.getHistory("useCard", evt => {
				if (evt.getParent("phaseUse") != trigger) {
					return false;
				}
				if (sha && evt.card.name == "sha") {
					sha = false;
				}
				if (trick && get.type2(evt.card, false) == "trick") {
					trick = false;
				}
				return false;
			});

			if (sha) {
				await player.useCard({ name: "sha", isCard: true }, trigger.player).forResult();
			}
			if (trick) {
				await player.draw(2).forResult();
			}
		},
	},
};

export const translate = {
	re_caozhen: "界曹真",
	re_caozhen_prefix: "界",
	residi: "司敌",
	residi_push: "司敌",
	residi2: "司敌",
	residi3: "司敌",
	residi_info: "结束阶段，你可以将一张非基本牌置于武将牌上，称为“司”。其他角色的出牌阶段开始时，你可以移去一张“司”。若如此做，其本阶段内不能使用或打出与“司”颜色相同的牌。此阶段结束时，若其于此阶段内未使用过：【杀】，你视为对其使用一张【杀】。锦囊牌，你摸两张牌。",
	"#residi1": "总算困住你了！",
	"#residi2": "你出得了手吗？",
	"#re_caozhen:die": "未竟之业，请你们务必继续！",
};

export const rank = "b";

export const rarity = "rare";
