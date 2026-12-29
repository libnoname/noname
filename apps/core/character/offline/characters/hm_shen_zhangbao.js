import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_shen_zhangbao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["hm_zhouyuan", "hm_zhaobing", "hm_sanshou"],
	},
};

export const skill = {
	//神张宝
	hm_zhouyuan: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0 || game.hasPlayer(current => get.info("hm_zhouyuan").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (player === target) {
				return false;
			}
			return target.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const target = targets[0];
			if (!target.countCards("h", card => ["red", "black"].includes(get.color(card, false)))) {
				return;
			}
			const dialog = [
				"请选择一项",
				[
					[
						["black", "将所有黑色手牌扣置于武将牌上"],
						["red", "将所有红色手牌扣置于武将牌上"],
					],
					"textbutton",
				],
			];
			const next = target.chooseButton(dialog, true);
			next.set("filterButton", button => {
				const evt = get.event();
				if (button.link === "black") {
					return evt.player.countCards("h", { color: "black" });
				}
				return evt.player.countCards("h", { color: "red" });
			});
			const result = await next.forResult();
			if (result?.links) {
				const color1 = result.links[0];
				const cards1 = target.getCards("h", { color: color1 });
				const cards2 = player.getCards("h", { color: color1 === "black" ? "red" : "black" });
				game.log(target, "选择了", color1);
				if (cards1.length) {
					await target.addToExpansion(cards1, "draw").set("gaintag", ["hm_zhouyuan_expansion"]);
					target.addTempSkill("hm_zhouyuan_expansion", ["phaseChange", "phaseAfter", "phaseBeforeStart"]);
				}
				if (cards2.length) {
					await player.addToExpansion(cards2, "draw").set("gaintag", ["hm_zhouyuan_expansion"]);
					player.addTempSkill("hm_zhouyuan_expansion", ["phaseChange", "phaseAfter", "phaseBeforeStart"]);
				}
			}
		},
		subSkill: {
			expansion: {
				trigger: {
					global: "phaseUseEnd",
				},
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return player.countExpansions("hm_zhouyuan_expansion");
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("hm_zhouyuan_expansion");
					game.log(player, `收回了${get.cnNumber(cards.length)}张“咒兵”牌`);
					await player.gain(cards, "draw");
				},
				onremove: true,
				intro: {
					markcount: "expansion",
					mark(dialog, storage, player) {
						const cards = player.getExpansions("hm_zhouyuan_expansion");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return `共有${get.cnNumber(cards.length)}张牌`;
						}
					},
				},
			},
		},
		ai: {
			order: 7,
			result: {
				target: -1,
			},
			threaten: 1.5,
		},
	},
	hm_zhaobing: {
		trigger: {
			player: ["loseEnd", "dying", "phaseBefore", "phaseAfter", "dyingAfter", "die"],
			global: ["equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
		},
		filter(event, player) {
			return (game.hasPlayer(target => target.countExpansions("hm_zhouyuan_expansion")) && event.name !== "die") !== player.hasSkill("hm_zhaobing_in");
		},
		forced: true,
		firstDo: true,
		silent: true,
		forceDie: true,
		async content(event, trigger, player) {
			if (game.hasPlayer(target => target.countExpansions("hm_zhouyuan_expansion")) && trigger.name !== "die") {
				const cards = game
					.filterPlayer()
					.map(target => target.getExpansions("hm_zhouyuan_expansion"))
					.flat();
				const cardsx = cards.map(card => {
					const cardx = ui.create.card();
					cardx.init(get.cardInfo(card));
					cardx._cardid = card.cardid;
					return cardx;
				});
				player.directgains(cardsx, null, "hm_zhaobing_tag");
				player.addSkill("hm_zhaobing_in");
			} else {
				player.removeSkill("hm_zhaobing_in");
			}
		},
		ai: {
			combo: "hm_zhouyuan",
		},
		subSkill: {
			tag: {},
			in: {
				charlotte: true,
				trigger: {
					global: ["addToExpansionEnd", "gainEnd", "loseEnd", "equipEnd", "addJudgeEnd", "loseAsyncEnd"],
				},
				filter(event, player) {
					return (
						event.gaintag?.includes("hm_zhouyuan_expansion") ||
						Object.values(event.gaintag_map || {})
							?.flat()
							.includes("hm_zhouyuan_expansion")
					);
				},
				forced: true,
				locked: false,
				silent: true,
				async content(event, trigger, player) {
					const cards2 = player.getCards("s", card => card.hasGaintag("hm_zhaobing_tag"));
					if (player.isOnline2()) {
						player.send(
							(cards, player) => {
								cards.forEach(i => i.delete());
								if (player === game.me) {
									ui.updatehl();
								}
							},
							cards2,
							player
						);
					}
					cards2.forEach(i => i.delete());
					if (player === game.me) {
						ui.updatehl();
					}
					const cards = game
						.filterPlayer()
						.map(target => target.getExpansions("hm_zhouyuan_expansion"))
						.flat();
					const cardsx = cards.map(card => {
						const cardx = ui.create.card();
						cardx.init(get.cardInfo(card));
						cardx._cardid = card.cardid;
						return cardx;
					});
					player.directgains(cardsx, null, "hm_zhaobing_tag");
				},
				onremove(player) {
					const cards2 = player.getCards("s", card => card.hasGaintag("hm_zhaobing_tag"));
					if (player.isOnline2()) {
						player.send(
							(cards, player) => {
								cards.forEach(i => i.delete());
								if (player === game.me) {
									ui.updatehl();
								}
							},
							cards2,
							player
						);
					}
					cards2.forEach(i => i.delete());
					if (player === game.me) {
						ui.updatehl();
					}
				},
				group: "hm_zhaobing_use",
			},
			use: {
				charlotte: true,
				trigger: {
					player: ["useCardBefore", "respondBefore"],
				},
				filter(event, player) {
					const cards = player.getCards("s", card => card.hasGaintag("hm_zhaobing_tag") && card._cardid);
					return event.cards && event.cards.some(card => cards.includes(card));
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const idList = player.getCards("s", card => card.hasGaintag("hm_zhaobing_tag")).map(i => i._cardid);
					const cards = game
						.filterPlayer()
						.map(target => target.getExpansions("hm_zhouyuan_expansion"))
						.flat();
					const cards2 = [];
					for (const card of trigger.cards) {
						const cardx = cards.find(cardx => cardx.cardid === card._cardid);
						if (cardx) {
							cards2.push(cardx);
						}
					}
					const cards3 = trigger.cards.slice();
					trigger.cards = cards2;
					trigger.card.cards = cards2;
					if (player.isOnline2()) {
						player.send(
							(cards, player) => {
								cards.forEach(i => i.delete());
								if (player === game.me) {
									ui.updatehl();
								}
							},
							cards3,
							player
						);
					}
					cards3.forEach(i => i.delete());
					if (player === game.me) {
						ui.updatehl();
					}
				},
			},
		},
	},
};

export const translate = {
	hm_shen_zhangbao: "汉末神张宝",
	hm_shen_zhangbao_prefix: "汉末神",
	hm_zhouyuan: "咒怨",
	hm_zhouyuan_info: "出牌阶段限一次，你可以选择一名其他角色，然后其将所有黑色/红色手牌扣置于其武将牌上，你将所有红色/黑色手牌置于武将牌上，这些牌称为“咒兵”，出牌阶段结束时，你与其收回“咒兵”。",
	hm_zhaobing: "诏兵",
	hm_zhaobing_info: "当需要使用或打出手牌时，你可以将“咒兵”如手牌般使用或打出。",
};

export const characterTitle = {
	hm_shen_zhangbao: "庇佑万千",
};

export const rank = "a";

export const rarity = "legend";
