import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_huban: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olhuiyun"],
	},
};

export const skill = {
	//胡班
	olhuiyun: {
		audio: 2,
		enable: "phaseUse",
		viewAs: {
			name: "huogong",
			storage: { olhuiyun: true },
		},
		filterCard: true,
		position: "hes",
		onuse(links, player) {
			player.addTempSkill("olhuiyun_after");
			player.addTempSkill("olhuiyun_record");
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (card.name !== "huogong" || !card.storage?.olhuiyun) {
						return;
					}
					const storage = player.getStorage("olhuiyun_used");
					if (storage.length >= 3) {
						return;
					}
					let eff = 0;
					if (!storage.includes(3)) {
						eff = 1;
					}
					const cards = target.getCards("h", card => card.hasGaintag("olhuiyun_tag"));
					let cardx;
					if (!storage.includes(1) && cards.length) {
						cardx = cards.find(cardx => target.getUseValue(cardx) > 0);
					} else if (!storage.includes(2)) {
						cardx = target.getCards("h").find(cardx => target.getUseValue(cardx) > 0);
					}
					if (cardx) {
						eff = target.getUseValue(cardx) / 10;
					}
					let result = get.attitude(player, target) > 0 ? 0 : 1;
					return [result, -0.5, result, eff];
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			after: {
				audio: "olhuiyun",
				trigger: { global: "useCardAfter" },
				charlotte: true,
				locked: true,
				filter(event, player) {
					if (player.getStorage("olhuiyun_used").length > 2) {
						return false;
					}
					return event.card.name == "huogong" && event.card.storage?.olhuiyun && event.targets.some(i => i.isIn());
				},
				async cost(event, trigger, player) {
					const choices = [];
					const choiceList = ["使用展示牌，然后重铸所有手牌", "使用一张手牌，然后重铸展示牌", "摸一张牌"];
					for (let i = 1; i <= 3; i++) {
						if (!player.getStorage("olhuiyun_used").includes(i)) {
							choices.push("选项" + get.cnNumber(i, true));
						} else {
							choiceList[i - 1] = '<span style="opacity:0.5">' + choiceList[i - 1] + "</span>";
						}
					}
					const { control } = await player
						.chooseControl(choices)
						.set("choiceList", choiceList)
						.set("prompt", "晖云：选择一项，令" + get.translation(trigger.targets) + "可以选择执行")
						.set("ai", () => {
							return get.event().choice;
						})
						.set(
							"choice",
							(() => {
								if (choices.length == 1) {
									return choices[0];
								}
								const choicesx = choices.slice();
								if (get.attitude(player, trigger.targets[0]) > 0 && choices.includes("选项三")) {
									return "选项三";
								}
								choicesx.remove("选项三");
								return choicesx.randomGet();
							})()
						)
						.forResult();
					event.result = {
						bool: true,
						cost_data: control,
					};
				},
				async content(event, trigger, player) {
					const index = ["选项一", "选项二", "选项三"].indexOf(event.cost_data) + 1;
					game.log(player, "选择了", "#y" + event.cost_data);
					player.addTempSkill("olhuiyun_used", "roundStart");
					player.markAuto("olhuiyun_used", [index]);
					for (const target of trigger.targets.sortBySeat()) {
						if (!target.isIn()) {
							continue;
						}
						const cards = target.getCards("h", card => card.hasGaintag("olhuiyun_tag"));
						if (index == 1 && cards.length) {
							const result = await target
								.chooseToUse({
									filterCard(card) {
										if (get.itemtype(card) != "card" || !card.hasGaintag("olhuiyun_tag")) {
											return false;
										}
										return lib.filter.filterCard.apply(this, arguments);
									},
									prompt: "是否使用一张展示牌，然后重铸所有手牌？",
									addCount: false,
								})
								.forResult();
							if (result.bool) {
								const hs = target.getCards("h", lib.filter.cardRecastable);
								if (hs.length) {
									await target.recast(hs);
								}
							}
						} else if (index == 2) {
							const result = await target
								.chooseToUse({
									filterCard(card) {
										if (get.itemtype(card) != "card" || (get.position(card) != "h" && get.position(card) != "s")) {
											return false;
										}
										return lib.filter.filterCard.apply(this, arguments);
									},
									prompt: "是否使用一张手牌，然后重铸展示牌？",
									addCount: false,
								})
								.forResult();
							if (result.bool) {
								const hs = target.getCards("h", card => {
									if (!card.hasGaintag("olhuiyun_tag")) {
										return false;
									}
									return target.canRecast(card);
								});
								if (hs.length) {
									await target.recast(hs);
								}
							}
						} else if (index == 3) {
							const { bool } = await target
								.chooseBool("是否摸一张牌？")
								.set("ai", () => true)
								.forResult();
							if (bool) {
								await target.draw();
							}
						}
					}
				},
			},
			record: {
				trigger: { global: "showCardsEnd" },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.getParent().name != "huogong") {
						return false;
					}
					const card = event.getParent(2).card;
					return card?.storage?.olhuiyun;
				},
				async content(event, trigger, player) {
					game.broadcastAll(cards => {
						cards.forEach(card => card.addGaintag("olhuiyun_tag"));
					}, trigger.cards);
				},
			},
		},
	},
};

export const translate = {
	ol_huban: "OL胡班",
	ol_huban_prefix: "OL",
	olhuiyun: "晖云",
	olhuiyun_tag: "invisible",
	olhuiyun_info: "你可以将一张牌当【火攻】使用，此牌结算结束后，你选择一项令目标角色选择是否执行：1.使用展示的牌，然后重铸所有手牌；2.使用一张手牌，然后重铸展示牌；3.摸一张牌（每轮每项各限一次）。",
	"#olhuiyun1": "舍身饲离火，不负万古名。",
	"#olhuiyun2": "义士今犹在，青笺气干云。",
	"#ol_huban:die": "无耻鼠辈，吾耻与为伍！",
};

export const characterTitle = {
	ol_huban: "险误忠良",
};

export const rank = "c";

export const rarity = "junk";
