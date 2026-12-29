import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wukuang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["clanlianzhu", "clanmuyin"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//族吴匡
	clanlianzhu: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				let str = "转换技。每名角色Ａ的出牌阶段限一次。";
				if (!storage) {
					str += "Ａ可以重铸一张牌，然后你可以重铸一张牌。若这两张牌颜色相同，则你的手牌上限+1。";
				} else {
					str += "Ａ可以令你选择一名在你或Ａ攻击范围内的另一名其他角色Ｂ，然后Ａ和你可依次选择是否对Ｂ使用一张【杀】。若这两张【杀】颜色不同，则你的手牌上限-1";
				}
				return str;
			},
		},
		global: "clanlianzhu_global",
		subSkill: {
			global: {
				forceaudio: true,
				audio: "clanlianzhu",
				enable: "phaseUse",
				filter: (event, player) => game.hasPlayer(current => lib.skill.clanlianzhu_global.filterTarget(null, player, current)),
				filterCard: (card, player) => game.hasPlayer(current => current.hasSkill("clanlianzhu") && !current.hasSkill("clanlianzhu_targeted") && !current.storage.clanlianzhu) && player.canRecast(card),
				selectCard: [0, 1],
				check(card) {
					return 5 - get.value(card);
				},
				filterTarget(card, player, target) {
					return (
						target.hasSkill("clanlianzhu") &&
						!target.hasSkill("clanlianzhu_targeted") &&
						(!target.storage.clanlianzhu ||
							(target.storage.clanlianzhu &&
								game.hasPlayer(current => {
									if (current == player || current == target) {
										return false;
									}
									return true;
								})))
					);
				},
				selectTarget() {
					const player = get.player();
					const count = game.countPlayer(current => lib.skill.clanlianzhu_global.filterTarget(null, player, current));
					return count == 1 ? -1 : 1;
				},
				filterOk() {
					const target = ui.selected.targets[0];
					if (!target) {
						return false;
					}
					if (!target.storage.clanlianzhu) {
						return ui.selected.cards.length == 1;
					}
					return ui.selected.cards.length == 0;
				},
				position: "he",
				discard: false,
				lose: false,
				delay: false,
				prompt() {
					const player = get.player();
					const bocchi = [],
						kita = [];
					game.countPlayer(target => {
						if (target.hasSkill("clanlianzhu") && !target.hasSkill("clanlianzhu_targeted")) {
							if (target.storage.clanlianzhu) {
								if (
									game.hasPlayer(current => {
										if (current == player || current == target) {
											return false;
										}
										return true;
									})
								) {
									kita.add(target);
								}
							} else {
								if (player.countCards("he") > 0) {
									bocchi.add(target);
								}
							}
						}
					});
					bocchi.sortBySeat();
					kita.sortBySeat();
					let str = "";
					if (bocchi.length) {
						str += "重铸一张牌，然后令";
						bocchi.forEach((current, i) => {
							str += get.translation(current);
							if (i < bocchi.length - 1) {
								str += "或";
							}
						});
						str += "选择是否重铸一张牌";
						if (kita.length) {
							str += "。<br>或者";
						}
					}
					if (kita.length) {
						str += "令";
						kita.forEach((current, i) => {
							str += get.translation(current);
							if (i < kita.length - 1) {
								str += "或";
							}
						});
						str += "选择一名目标，然后对其进行集火";
					}
					str += "。";
					return str;
				},
				async content(event, trigger, player) {
					const { cards, target } = event;
					let result;

					target.addTempSkill("clanlianzhu_targeted", "phaseUseAfter");
					target.changeZhuanhuanji("clanlianzhu");

					if (cards?.length) {
						await player.recast(cards);
						if (!target.countCards("he") && !_status.connectMode) {
							result = { bool: false };
						} else {
							result = await target.chooseCard("he", "联诛：是否重铸一张牌？", lib.filter.cardRecastable).forResult();
						}
						if (result?.bool) {
							await target.recast(result.cards);
							if (get.color(cards[0]) === get.color(result.cards[0])) {
								lib.skill.chenliuwushi.change(target, 1);
							}
						}
					} else {
						const targets = game.filterPlayer(current => {
							if (current == player || current == target) {
								return false;
							}
							return true;
						});

						if (!targets.length) {
							return;
						}

						result =
							targets.length == 1
								? { bool: true, targets }
								: await target
										.chooseTarget(`联诛：选择${player == target ? "你" : `${get.translation(player)}与你`}使用【杀】的目标`, true, (card, player, target) => {
											return get.event().targets?.includes(target);
										})
										.set("ai", target => {
											const player = get.player();
											return get.effect(target, { name: "sha" }, player, player);
										})
										.set("targets", targets)
										.forResult();

						if (!result?.bool) {
							return;
						}

						const targetx = result.targets[0];
						target.line(targetx);

						if (!event.isMine() && !event.isOnline()) {
							await game.delayx();
						}

						const users = [player, target];
						const usedCards = [];

						for (const current of users) {
							if (!current.isIn()) {
								continue;
							}
							result = await current
								.chooseToUse(
									function (card, player, event) {
										if (get.name(card) != "sha") {
											return false;
										}
										return lib.filter.filterCard.apply(this, arguments);
									},
									"联诛：是否对" + get.translation(targetx) + "使用一张杀？"
								)
								.set("targetRequired", true)
								.set("complexSelect", true)
								.set("complexTarget", true)
								.set("filterTarget", function (card, player, target) {
									if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
										return false;
									}
									return lib.filter.targetEnabled.apply(this, arguments);
								})
								.set("sourcex", targetx)
								.set("addCount", false)
								.forResult();

							if (result?.bool) {
								usedCards.push(result.card);
							}
						}
						const bool1 = usedCards.length == 0;
						const bool2 = usedCards.length == 2 && get.color(usedCards[0], false) === get.color(usedCards[1], false);
						if (!bool1 && !bool2) {
							lib.skill.chenliuwushi.change(target, -1);
						}
					}
				},
				ai: {
					order: 4.1,
					result: {
						player(player, target) {
							if (!target.storage.clanlianzhu && player.hasCard(card => get.value(card) < 5, "he")) {
								return 1;
							}
							return 0;
						},
						target(player, target) {
							if (target.storage.clanlianzhu && player.hasSha()) {
								return 1;
							}
							return 0;
						},
					},
				},
			},
			targeted: { charlotte: true },
		},
	},
};

export const translate = {
	clan_wukuang_prefix: "族",
	clan_wukuang: "族吴匡",
	clanlianzhu: "联诛",
	clanlianzhu_info: "转换技，每名角色Ａ的出牌阶段限一次，阳：Ａ可以重铸一张牌，然后你可以重铸一张牌。若这两张牌颜色相同，则你的手牌上限+1；阴：Ａ可以令你选择另一名其他角色Ｂ，然后Ａ和你可依次选择是否对Ｂ使用一张无距离限制的【杀】。若这两张【杀】颜色不同，则你的手牌上限-1。",
	"#clanlianzhu1": "奸宦作乱，当联兵伐之。",
	"#clanlianzhu2": "尽诛贼常侍，正在此时。",
	"#clan_wukuang:die": "孟德何在？本初何在？",
	"#clanmuyin_clan_wukuang1": "家有贵女，其德泽三代。",
	"#clanmuyin_clan_wukuang2": "吾家当以此女而兴之。",
};

export const dynamicTranslate = {
	clanlianzhu(player) {
		const bool = player.storage.clanlianzhu;
		let yang = "Ａ可以重铸一张牌，然后你可以重铸一张牌。若这两张牌颜色相同，则你的手牌上限+1",
			yin = "Ａ可以令你选择另一名其他角色Ｂ，然后Ａ和你可依次选择是否对Ｂ使用一张无距离限制的【杀】。若这两张【杀】颜色不同，则你的手牌上限-1";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，每名角色Ａ的出牌阶段限一次，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	clan_wukuang: "诛绝宦竖",
};

export const rank = "c";

export const rarity = "junk";
