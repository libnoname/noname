import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_zhanghe: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wn_qiaobian"],
	},
};

export const skill = {
	//张郃
	wn_qiaobian: {
		audio: "sbqiaobian",
		trigger: {
			global: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("he") && event.player !== player;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill, trigger.player), "he")
				.set("ai", card => {
					const player = get.player();
					const event = get.event();
					if (get.attitude(player, event.getTrigger().player) > 0) {
						return 0;
					}
					return 7 - get.value(card);
				})
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			const next = player.addToExpansion(cards, "giveAuto", player);
			next.gaintag.add(event.name);
			await next;
			player.addTempSkill("wn_qiaobian_effect");
			player.markAuto("wn_qiaobian_effect", target);
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		marktext: "巧",
		intro: {
			name: "巧",
			mark(dialog, storage, player) {
				const cards = player.getExpansions("wn_qiaobian");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return `共有${get.cnNumber(cards.length)}张牌`;
				}
			},
			markcount: "expansion",
		},
		subSkill: {
			effect: {
				audio: "wn_qiaobian",
				onremove: true,
				charlotte: true,
				trigger: {
					global: "useCard",
				},
				filter(event, player) {
					if (!player.getExpansions("wn_qiaobian")?.length || event.player !== _status.currentPhase) {
						return false;
					}
					return event.player?.isIn() && player.getStorage("wn_qiaobian_effect").includes(event.player);
				},
				async cost(event, trigger, player) {
					const { bool, links } =
						player.getExpansions("wn_qiaobian").length > 1
							? await player
									.chooseCardButton(player.getExpansions("wn_qiaobian"), true, "巧变：展示一张“巧”")
									.set("ai", button => {
										const { cardType: type, player } = get.event();
										const trigger = get.event().getTrigger();
										const bool = get.type2(button.link) === type;
										const inphase = trigger.getParent("phaseUse", true)?.player === trigger.player;
										const att = get.attitude(player, trigger.player);
										if (att > 0) {
											return bool ? (inphase ? -1 : 1) : 2;
										}
										return bool ? (inphase ? trigger.player.countCards("h") : -1) : 2;
									})
									.set("cardType", get.type2(trigger.card))
									.forResult()
							: {
									bool: true,
									links: player.getExpansions("wn_qiaobian"),
								};
					event.result = {
						bool: bool,
						targets: [trigger.player],
						cost_data: links,
					};
				},
				async content(event, trigger, player) {
					const {
						cost_data: [card],
						targets: [target],
					} = event;
					await player.showCards(card);
					if (get.type2(card) === get.type2(trigger.card)) {
						await target.gain(card, "give", player);
						const evt = trigger.getParent("phaseUse", true);
						if (evt?.player === target) {
							game.log(player, "令", target, "结束了出牌阶段");
							evt.skipped = true;
						}
					} else {
						await player.draw();
						player
							.when({
								global: "phaseJieshuBegin",
							})
							.filter((evt, player) => evt.getParent("phase", true) === trigger.getParent("phase", true) && player.getExpansions("wn_qiaobian").length)
							.step(async (event, trigger, player) => {
								const cards = player.getExpansions("wn_qiaobian");
								await player.gain(cards, "draw");
							});
					}
				},
			},
		},
	},
};

export const translate = {
	wn_zhanghe: "渭南张郃",
	wn_zhanghe_prefix: "渭南",
	wn_qiaobian: "巧变",
	wn_qiaobian_info: "其他角色的准备阶段，你可以将一张牌置于武将牌上，称为“巧”。本回合其使用牌时，你展示一张“巧”，若这两张牌类型：相同，其获得“巧”，然后若此时在其出牌阶段内，结束此阶段；不同，你摸一张牌，其的结束阶段，你获得所有“巧”。",
};

export const characterTitle = {
	wn_zhanghe: "料敌机先",
};

export const rank = "bp";

export const rarity = "rare";
