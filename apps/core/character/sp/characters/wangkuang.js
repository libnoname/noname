import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangkuang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olrenxia"],
	},
};

export const skill = {
	//王匡
	olrenxia: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("任侠：请选择一项", "hidden");
				dialog.add([
					[
						["discard", "重复弃置两张牌，直至手牌中没有【杀】或伤害类锦囊牌"],
						["draw", "重复摸两张牌，直至手牌中有【杀】或伤害类锦囊牌"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				if (button.link == "discard") {
					return player.hasCard(card => {
						if (!lib.filter.cardDiscardable(card, player, "renxia_discard")) {
							return false;
						}
						return card.name == "sha" || (get.type(card) == "trick" && get.tag(card, "damage") && get.type(card) != "delay");
					}, "he");
				}
				return true;
			},
			check(button) {
				const player = get.player();
				if (button.link == "discard") {
					return 2;
				}
				let bool = card => get.type(card) == "trick" && get.tag(card, "damage") && get.type(card) != "delay";
				if (player.countCards("h", "sha") > 1 && player.countCards("h", bool) > 1) {
					return 1;
				}
				return 3;
			},
			backup(links) {
				return get.copy(lib.skill["olrenxia_" + links[0]]);
			},
		},
		subSkill: {
			backup: { audio: "olrenxia" },
			discard: {
				audio: "olrenxia",
				async content(event, trigger, player) {
					while (true) {
						if (
							player.hasCard(card => {
								if (!lib.filter.cardDiscardable(card, player, "renxia_discard")) {
									return false;
								}
								return card.name == "sha" || (get.type(card) == "trick" && get.tag(card, "damage") && get.type(card) != "delay");
							}, "he")
						) {
							await player.chooseToDiscard(2, "he", true).set("ai", card => {
								let player = get.player();
								let bool = card => get.type(card) == "trick" && get.tag(card, "damage") && get.type(card) != "delay";
								if (card.name == "sha" || bool(card)) {
									return 10 - get.value(card);
								}
								return 5 - get.value(card);
							});
						} else {
							break;
						}
					}
					const evt = event.getParent("phaseUse", true);
					if (!evt || event.name == "renxia_discard") {
						return;
					}
					player
						.when("phaseUseEnd")
						.filter(evtx => evtx == evt)
						.step(async () => {
							const next = game.createEvent("renxia_draw", false);
							next.player = player;
							next.setContent(lib.skill.olrenxia_draw.content);
						});
				},
			},
			draw: {
				audio: "olrenxia",
				async content(event, trigger, player) {
					while (true) {
						await player.draw(2);
						if (player.hasCard(card => card.name == "sha" || (get.type(card) == "trick" && get.tag(card, "damage") > 0), "h")) {
							break;
						}
					}
					const evt = event.getParent("phaseUse", true);
					if (!evt || event.name == "renxia_draw") {
						return;
					}
					player
						.when("phaseUseEnd")
						.filter(evtx => evtx == evt)
						.step(async () => {
							const next = game.createEvent("renxia_discard", false);
							next.player = player;
							next.setContent(lib.skill.olrenxia_discard.content);
						});
				},
			},
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	wangkuang: "王匡",
	olrenxia: "任侠",
	olrenxia_info: "出牌阶段限一次，你可以执行一项：1.重复弃置两张牌，直至手牌中没有【杀】或伤害类锦囊牌；2.重复摸两张牌，直至手牌中有【杀】或伤害类锦囊牌。此阶段结束时，你执行另一项。",
	"#olrenxia1": "俊毅如风，任胸中长虹惊云。",
	"#olrenxia2": "侠之大者，为国为民。",
	"#wangkuang:die": "人心不古，世态炎凉。",
};

export const characterTitle = {
	wangkuang: "任侠纵横",
};

export const characterIntro = {
	wangkuang: "王匡（生卒年不详），字公节，东汉末年的地方军阀。兖州泰山郡（位于当今中国山东省泰安市东北方）人。起初，王匡在大将军何进手下任大将军府掾。何进死后，受拜为河内郡太守。董卓执政时，王匡与各地群雄同时起兵来讨伐董卓。最后，因妹夫胡母班的亲属和曹操的联手攻击而死。在纪传体史书《三国志》和《后汉书》中，皆有叙述王匡相关事迹；但无个人传记。",
};

export const rank = "c";

export const rarity = "rare";
