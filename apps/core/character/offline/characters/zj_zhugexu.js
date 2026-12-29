import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhugexu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zj_tuizhi", "zj_qianjun", "zj_guluo"],
	},
};

export const skill = {
	//诸葛绪
	zj_tuizhi: {
		enable: "chooseToUse",
		hiddenCard(player, name) {
			if (get.type(name) === "basic" && lib.inpile.includes(name) && player.countCards("h")) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || !player.countCards("h")) {
				return false;
			}
			for (const i of lib.inpile) {
				if (get.type(i) === "basic" && event.filterCard({ name: i, isCard: true }, player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[0] !== "basic") {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3] }, "unsure");
					return event.filterCard(card, player, event);
				});
				return ui.create.dialog("退制", [list, "vcard"], "hidden");
			},
			check(button) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				if (button.link[2] === "shan") {
					return 3;
				}
				const player = _status.event.player;
				if (button.link[2] === "jiu") {
					if (player.getUseValue({ name: "jiu" }) <= 0) {
						return 0;
					}
					if (player.countCards("h", "sha")) {
						return player.getUseValue({ name: "jiu" });
					}
				}
				return player.getUseValue({ name: button.link[2], nature: button.link[3] }) / 4;
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return player.getCards("h").every(cardx => {
							if (get.color(cardx) !== get.color(card)) {
								return true;
							}
							return lib.filter.cardDiscardable(cardx, player);
						});
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						number: null,
						isCard: true,
					},
					position: "h",
					ignoreMod: true,
					check(card) {
						return player.getCards("h", cardx => get.color(cardx) === get.color(card)).reduce((sum, cardx) => sum - get.value(cardx), 10);
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("zj_tuizhi");
						const cards = player.getCards("h", card => get.color(card) === get.color(event.result.cards[0]));
						await player.showCards(cards);
						await player.discard(cards);
						event.result.card = {
							name: event.result.card.name,
							nature: event.result.card.nature,
							isCard: true,
						};
						event.result.cards = [];
						player
							.when({
								player: "useCardAfter",
							})
							.filter(evt => evt.getParent() === event.getParent())
							.step(async (event, trigger, player) => {
								if (game.hasPlayer2(current => current.hasHistory("sourceDamage", evt => evt.card === trigger.card), true)) {
									await player.draw();
								}
							});
					},
				};
			},
			prompt(links, player) {
				const [_1, _2, name, nature] = links[0];
				return `弃置一种颜色的所有手牌，然后视为使用${get.translation(nature) || ""}${get.translation(name)}`;
			},
		},
		ai: {
			order: 1,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("h")) {
					return false;
				}
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
	},
	zj_qianjun: {
		trigger: {
			global: "useCardAfter",
		},
		filter(event, player) {
			if (event.player === player || event.card?.name !== "sha") {
				return false;
			}
			const card = get.autoViewAs({ name: "sha" }, "unsure");
			return event.targets?.some(target => player.canUse(card, target, false));
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player
				.chooseToUse(function (card, player, event) {
					if (get.name(card) !== "sha") {
						return false;
					}
					return lib.filter.filterCard.apply(this, arguments);
				}, get.prompt2(event.name))
				.set("targetRequired", true)
				.set("filterTarget", function (card, player, target) {
					const { preTargets: targets } = get.event();
					if (!targets.includes(target)) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("logSkill", event.name)
				.set("preTargets", trigger.targets);
			const result = await next.forResult();
			if (!result?.bool) {
				return;
			}
			const evts = player.getHistory("useCard", evt => evt.getParent() === next);
			if (evts.length && evts[0]?.targets?.length) {
				const evt = evts[0];
				for (const target of evt.targets) {
					if (!target.hasHistory("damage", evtx => evtx.card === evt.card)) {
						await player.discardPlayerCard(target, "he", true);
					}
				}
			}
		},
	},
	zj_guluo: {
		trigger: {
			player: "dying",
		},
		filter(event, player) {
			return !player.countCards("h");
		},
		forced: true,
		async content(event, trigger, player) {
			await player.loseMaxHp();
			await player.recoverTo(1);
		},
	},
};

export const translate = {
	zj_zhugexu: "诸葛绪",
	zj_tuizhi: "退制",
	zj_tuizhi_info: "你可以展示并弃置一种颜色的所有手牌，然后视为使用一张基本牌；若此牌造成了伤害，你摸一张牌。",
	zj_qianjun: "牵军",
	zj_qianjun_info: "其他角色使用【杀】结算结束后，你可对其中一个目标使用一张【杀】；若其未因此受到伤害，你弃置其一张牌。",
	zj_guluo: "孤落",
	zj_guluo_info: "锁定技，你进入濒死时，若没有手牌，减少1点体力上限并回复体力至1点。",
};

export const characterTitle = {
	zj_zhugexu: "疑途独落",
};

export const rank = "bp";

export const rarity = "rare";
