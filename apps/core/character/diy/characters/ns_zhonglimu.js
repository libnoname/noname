import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_zhonglimu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["nskuanhuai", "nsdingbian"],
		names: "钟离|牧",
	},
};

export const skill = {
	//钟离牧
	nskuanhuai: {
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const card = get.discardPile(card => get.type(card) != "basic");
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
			player.addTempSkill("nskuanhuai_blocker", "phaseUseAfter");
			player.addTempSkill("nskuanhuai_effect");
		},
		subSkill: {
			blocker: {
				charlotte: true,
				mod: {
					cardEnabled(card) {
						if (get.type(card) == "basic") {
							return false;
						}
					},
					cardSavable(card) {
						if (get.type(card) == "basic") {
							return false;
						}
					},
				},
			},
			effect: {
				trigger: { player: "phaseDiscardEnd" },
				charlotte: true,
				popup: false,
				filter(event, player) {
					return player.hasHistory("lose", function (evt) {
						if (evt.type != "discard" || evt.getParent("phaseDiscard") != event) {
							return false;
						}
						for (var i of evt.cards2) {
							if (get.type(i, null, false) == "basic" && get.position(i, true) == "d" && player.hasUseTarget(i)) {
								return true;
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					let result;
					const cards = player
						.getHistory("lose", evt => evt.type === "discard" && evt.getParent("phaseDiscard") === trigger)
						.flatMap(evt => evt.cards2)
						.filter(card => get.type(card, null, false) === "basic" && get.position(card, true) === "d");

					while (true) {
						const cards2 = cards.filter(card => get.position(card, true) == "d" && player.hasUseTarget(card));
						if (!cards2.length) {
							return;
						}

						result = await player
							.chooseButton({
								createDialog: ["宽怀：是否使用其中一张牌？", cards2],
							})
							.forResult();
						if (!result.bool) {
							return;
						}

						const card = result.links?.[0];
						const index = cards.indexOf(card);
						if (index != -1) {
							cards.splice(index, 1);
						}
						await player.chooseUseTarget(card, true);
					}
				},
			},
		},
	},
	nsdingbian: {
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			return get.type(event.card) != "basic";
		},
		async content(event, trigger, player) {
			let result;

			player.addTempSkill("nsdingbian_mark");
			player.addMark("nsdingbian_mark", 1, false);

			const storage = player.getStorage("nsdingbian_ignore");
			let goon = false;
			for (const name of lib.inpile) {
				if (get.type(name) == "basic" && !storage.includes(name)) {
					goon = true;
					break;
				}
			}

			if (goon) {
				result = await player
					.chooseControl()
					.set("choiceList", ["从牌堆中获得一张基本牌", "令一种基本牌于本回合内不计入手牌上限"])
					.set("prompt", "定边：请选择一项")
					.set("ai", () => {
						const player = _status.event.player;
						const list = ["tao", "shan"];
						const list2 = player.getStorage("nsdingbian_ignore");
						list.removeArray(list2);
						if (!list.length) {
							return 0;
						}
						const num1 = player.countCards("hs", card => {
							return get.type(card) != "basic" && player.hasValueTarget(card, null, true);
						});
						const num2 = player.getHandcardLimit();
						if (player.countCards("h", list) <= num2 - num1) {
							return 0;
						}
						return 1;
					})
					.forResult();
			} else {
				result = { index: 0 };
			}

			if (result.index == 0) {
				const card = get.cardPile2(card => get.type(card, null, false) == "basic");
				if (card) {
					await player.gain(card, "gain2");
				}
				return;
			}

			const list = [];
			const storage2 = player.getStorage("nsdingbian_ignore");
			for (const name of lib.inpile) {
				if (get.type(name) == "basic" && !storage2.includes(name)) {
					list.push(name);
				}
			}

			result = await player
				.chooseButton(["令一种基本牌于本回合内不计入手牌上限", [list, "vcard"]], true)
				.set("ai", button => {
					const name = button.link[2];
					const player = _status.event.player;
					if (name == "sha") {
						return 0;
					}
					const cards = player.getCards("h", name);
					if (!cards.length) {
						return 0;
					}
					return get.value(cards, player);
				})
				.forResult();

			if (result.bool && result.links?.length) {
				player.markAuto("nsdingbian_ignore", [result.links[0][2]]);
			}
		},
		subSkill: {
			mark: {
				onremove(player) {
					delete player.storage.nsdingbian_mark;
					delete player.storage.nsdingbian_ignore;
				},
				mod: {
					maxHandcard: (player, num) => num - player.countMark("nsdingbian_mark"),
					ignoredHandcard(card, player) {
						if (player.getStorage("nsdingbian_ignore").includes(get.name(card, player))) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && player.getStorage("nsdingbian_ignore").includes(get.name(card, player))) {
							return false;
						}
					},
				},
				intro: { content: "手牌上限-#" },
			},
		},
	},
};

export const translate = {
	ns_zhonglimu: "钟离牧",
	nskuanhuai: "宽怀",
	nskuanhuai_info: "出牌阶段开始时，你可以从弃牌堆中获得一张非基本牌。若如此做：你本阶段内不能使用基本牌，且本回合的弃牌阶段结束时，你可以依次使用本阶段内弃置的基本牌。",
	nsdingbian: "定边",
	nsdingbian_info: "锁定技，当你于回合内使用锦囊牌或装备牌后，你令自己本回合的手牌上限-1且选择一项：⒈从牌堆获得一张基本牌。⒉令一种基本牌于本回合内不计入手牌上限。",
};

export const characterTitle = {
	ns_zhonglimu: "#gJG赛文♠7",
};

export const rank = "bp";

export const rarity = "epic";
