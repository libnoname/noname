import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_zhangliang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["rejijun", "refangtong"],
	},
};

export const skill = {
	//界张梁
	rejijun: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return event.targets && event.targets.includes(player);
		},
		frequent: true,
		async content(event, trigger, player) {
			const judgeEvent = player.judge({
				judge(card) {
					return 1;
				},
			});
			judgeEvent.callback = lib.skill.rejijun.callback;
			await judgeEvent;
		},
		async callback(event, trigger, player) {
			const { card } = event;
			if (typeof card?.number == "number") {
				const next = player.addToExpansion(card, "gain2");
				next.gaintag.add("rejijun");
				await next;
			}
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({
					cards,
				});
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		marktext: "方",
		ai: { combo: "refangtong" },
	},
	refangtong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt2("refangtong"),
					filterCard(card) {
						return typeof card.number === "number";
					},
				})
				.set("ai", card => {
					var player = _status.event.player;
					if (!game.hasPlayer(target => target != player && get.damageEffect(target, player, player, "thunder") > 0)) {
						return 0;
					}
					if (
						player.getExpansions("rejijun").reduce(function (num, card) {
							const number = get.number(card, false);
							return num + (typeof number === "number" ? number : 0);
						}, 0) > 36
					) {
						return 1 / (get.value(card) || 0.5);
					} else {
						if (lib.skill.refangtong.thunderEffect(card, player)) {
							return 10 - get.value(card);
						}
						return 5 - get.value(card);
					}
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.addToExpansion({
				cards,
				source: player,
				animate: "give",
				gaintag: ["rejijun"],
			});
			const result = await player
				.chooseButton({
					selectButton: [1, player.getExpansions("rejijun").length],
					createDialog: ["###是否移去任意张“方”，对一名其他角色造成1点雷属性伤害？###若你移去的“方”的点数和大于36，则改为造成3点雷属性伤害", player.getExpansions("rejijun")],
					allowChooseAll: true,
					ai(button) {
						var player = _status.event.player;
						var cards = player.getExpansions("rejijun");
						if (
							cards.reduce((num, card) => {
								const number = get.number(card, false);
								return num + (typeof number === "number" ? number : 0);
							}, 0) <= 36
						) {
							if (!ui.selected.buttons.length) {
								const number = get.number(button.link, false);
								if (typeof number !== "number") {
									return 0;
								}
								return 1 / number;
							}
							return 0;
						} else {
							var num = 0,
								list = [];
							cards.sort((a, b) => {
								const numberA = get.number(a, false);
								const numberB = get.number(b, false);

								if (typeof numberA !== "number") {
									return 1;
								}
								if (typeof numberB !== "number") {
									return -1;
								}
								return numberB - numberA;
							});
							for (const card of cards) {
								list.push(card);
								const number = get.number(card, false);
								if (typeof number !== "number") {
									continue;
								}
								num += number;
								if (num > 36) {
									break;
								}
							}
							return list.includes(button.link) ? 1 : 0;
						}
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				const bool =
					result.links.reduce((num, card) => {
						const number = get.number(card, false);
						return num + (typeof number === "number" ? number : 0);
					}, 0) > 36;
				await player.loseToDiscardpile({ cards: result.links });
				const result2 = await player
					.chooseTarget({
						prompt: "请选择一名其他角色",
						prompt2: `对其造成${bool ? 3 : 1}点雷属性伤害`,
						filterTarget: lib.filter.notMe,
						ai(target) {
							return get.damageEffect(target, _status.event.player, _status.event.player, "thunder");
						},
					})
					.forResult();
				if (result2?.bool && result2.targets?.length) {
					const target = result2.targets[0];
					player.line(target, "thunder");
					await target.damage({
						num: bool ? 3 : 1,
						nature: "thunder",
					});
				}
			}
		},
		thunderEffect(card, player) {
			let cards = player.getExpansions("rejijun"),
				num = 0;
			cards.push(card);
			if (
				cards.reduce(function (num, card) {
					return num + get.number(card, false);
				}, 0) <= 36
			) {
				return false;
			}
			// @ts-ignore
			cards.sort((a, b) => get.number(b, false) - get.number(a, false));
			let bool = false;
			for (let i = 0; i < cards.length; i++) {
				if (cards[i] == card) {
					bool = true;
				}
				// @ts-ignore
				num += get.number(cards[i], false);
				if (num > 36) {
					break;
				}
			}
			return bool;
		},
	},
};

export const translate = {
	xin_zhangliang: "界张梁",
	xin_zhangliang_prefix: "界",
	rejijun: "集军",
	rejijun_info: "当你使用目标角色含有自己的牌结算完毕后，你可以进行一次判定并将判定牌置于武将牌上，称为“方”。",
	refangtong: "方统",
	refangtong_info: "结束阶段，你可以将一张手牌置于武将牌上，称为“方”。若如此做，你可以移去任意张“方”并对一名其他角色造成1点雷属性伤害（若你移去的“方”的点数和大于36，则改为造成3点雷属性伤害）。",
};

export const characterTitle = {
	xin_zhangliang: "人公将军",
};

export const rank = "bp";

export const rarity = "rare";
