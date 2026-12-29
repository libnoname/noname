import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_lougui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["potguansha", "potjiyu"],
	},
};

export const skill = {
	//势娄圭
	potguansha: {
		limited: true,
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return player.hasCards("he");
		},
		check(event, player) {
			return player.getCards("he").reduce((sum, card) => sum + get.info("zhiheng").check(card), 0) > 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = player.getCards("he");
			await player.loseToDiscardpile({ cards });
			let gains = [];
			while (gains.length < cards.length) {
				const card = get.cardPile2(card => get.type(card) === "basic" && !gains.includes(card));
				if (card) {
					gains.push(card);
				} else {
					break;
				}
			}
			if (gains.length) {
				await player.gain({ cards: gains, animate: "gain2" });
				player.addTempSkill("potguansha_hand");
				player.addMark("potguansha_hand", gains.map(card => card.name).unique().length, false);
			}
		},
		subSkill: {
			hand: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("potguansha_hand");
					},
				},
				intro: { content: "手牌上限+#" },
			},
		},
	},
	potjiyu: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => lib.filter.cardDiscardable(card, player), "h");
		},
		filterCard: lib.filter.cardDiscardable,
		check(card) {
			return 8 - get.value(card);
		},
		prompt() {
			return lib.translate["potjiyu_info"].split("②")[0].slice(1);
		},
		usable: 1,
		async content(event, trigger, player) {
			let gains = [];
			let types = [get.type2(event.cards[0])];
			while (true) {
				const card = get.cardPile2(card => !types.includes(get.type2(card)));
				if (card) {
					gains.push(card);
					types.push(get.type2(card));
				} else {
					break;
				}
			}
			if (gains.length) {
				player.addTempSkill("potjiyu_effect", ["phaseBefore", "phaseChange", "phaseAfter", ...lib.phaseName.map(i => i + "After")]);
				await player.gain({
					cards: gains,
					animate: "gain2",
					gaintag: ["potjiyu_effect"],
				});
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
		group: "potjiyu_refresh",
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
					if (typeof player.storage?.counttrigger?.["potjiyu_refresh"] === "number") {
						delete player.storage.counttrigger["potjiyu_refresh"];
					}
				},
			},
			refresh: {
				audio: "potjiyu",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player.hasCard(card => card.hasGaintag("potjiyu_effect"), "h") || typeof player.getStat("skill")?.["potjiyu"] !== "number") {
						return false;
					}
					const evt = event.getl(player);
					if (!evt?.hs?.length) {
						return false;
					}
					if (event.name === "lose") {
						return Object.values(event.gaintag_map).flat().includes("potjiyu_effect");
					}
					return player.hasHistory("lose", evt => {
						if (event !== evt.getParent()) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("potjiyu_effect");
					});
				},
				usable: 2,
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					delete player.getStat("skill")["potjiyu"];
					player.popup("potjiyu");
					game.log(player, "重置了技能", "#g【" + get.translation("potjiyu") + "】");
				},
			},
		},
	},
};

export const translate = {
	pot_lougui: "势娄圭",
	pot_lougui_prefix: "势",
	potguansha: "灌沙",
	potguansha_info: "限定技，出牌阶段结束时，你可以将所有牌替换为等量基本牌，然后你本回合的手牌上限+X（X为你获得的基本牌名数）。",
	potjiyu: "急御",
	potjiyu_info: "①出牌阶段限一次，你可以弃置一张手牌，从牌堆中随机获得与此牌类别不同的牌各一张。②每阶段限两次，当你失去本阶段因〖急御①〗获得的所有牌后，你重置〖急御①〗。",
	"#potguansha1": "如此坚壁可成，虽金汤之固，未能过也。",
	"#potguansha2": "今趁天寒，可灌沙为城，不过达晓之功。",
	"#potjiyu1": "丞相今与贼战，当即筑营寨，以御敌变也。",
	"#potjiyu2": "丞相英明一世，岂为此事所迷？",
	"#potjiyu3": "三军既出，营为首务，安可不筑城以御乎？",
	"#pot_lougui:die": "丞相留步，老夫告辞。",
};

export const characterTitle = {
	pot_lougui: "一日之寒",
};

export const rank = "bm";

export const rarity = "rare";
