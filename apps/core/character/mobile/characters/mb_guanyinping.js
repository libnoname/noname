import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_guanyinping: {
		sex: "female",
		group: "shu",
		hp: 3,
		maxHp: 4,
		skills: ["mbxuehen", "mbhuxiao", "mbwuji"],
		dieAudios: ["guanyinping"],
	},
};

export const skill = {
	//手杀关银屏
	mbxuehen: {
		audio: "xueji",
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player, name) {
			if (!player.isDamaged() || !player.countCards("h")) {
				return false;
			}
			if (name == "damageSource") {
				return player.getHistory("sourceDamage", evt => evt.num > 0).indexOf(event) == 0;
			}
			if (name == "damageEnd") {
				return player.getHistory("damage", evt => evt.num > 0).indexOf(event) == 0;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const str = `###${get.prompt(event.skill)}###${lib.dynamicTranslate[event.skill](player)}`;
			event.result = await player
				.chooseCard(str, [1, player.getDamagedHp()])
				.set("ai", card => (card.hasGaintag("mbxuehen_sha") ? 0 : 7 - get.value(card)))
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.showCards(cards, `${get.translation(player)}发动了〖雪恨〗`);
			player.addGaintag(cards, "mbxuehen_sha");
		},
		group: ["mbxuehen_sha"],
		subSkill: {
			rewrite: { nopop: true },
			sha: {
				mod: {
					cardname(card) {
						const evt = get.event();
						if (!["chooseToUse", "chooseToRespond"].includes(evt.name)) {
							return;
						}
						if (get.itemtype(card) == "card" && card.hasGaintag("mbxuehen_sha")) {
							return "sha";
						}
					},
					cardnature(card) {
						const evt = get.event();
						if (!["chooseToUse", "chooseToRespond"].includes(evt.name)) {
							return;
						}
						if (get.itemtype(card) == "card" && card.hasGaintag("mbxuehen_sha")) {
							return false;
						}
					},
					cardUsable(card, player, num) {
						if (!card.cards || card.cards.length != 1) {
							return;
						}
						if (get.itemtype(card.cards[0]) === "card" && card.cards[0].hasGaintag("mbxuehen_sha")) {
							return Infinity;
						}
					},
				},
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				silent: true,
				trigger: {
					source: "damageSource",
					player: ["useCard1", "useCardAfter"],
				},
				filter(event, player, name) {
					if (event.name == "useCard") {
						if (name == "useCard1" && event.addCount === false) {
							return false;
						}
						if (name == "useCardAfter" && !player.storage.mbxuehen) {
							return false;
						}
						return player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx == event && Object.values(evt.gaintag_map).flat().includes("mbxuehen_sha");
						});
					}
					return (
						event.card &&
						player.hasHistory("lose", evt => {
							const evtx = evt.relatedEvent || evt.getParent();
							return evtx.card == event.card && Object.values(evt.gaintag_map).flat().includes("mbxuehen_sha");
						})
					);
				},
				async content(event, trigger, player) {
					if (trigger.name == "useCard") {
						const name = event.triggername;
						if (name == "useCard1") {
							trigger.addCount = false;
							const stat = player.getStat().card,
								name = trigger.card.name;
							if (typeof stat[name] === "number") {
								stat[name]--;
							}
						}
						if (name == "useCardAfter") {
							await player.draw();
						}
					} else {
						player.removeGaintag(event.name);
					}
				},
			},
		},
	},
	mbhuxiao: {
		audio: "huxiao",
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("虎啸：选择一项", "hidden");
				dialog.add([
					[
						["damage", "对一名体力值大于等于你的角色造成1点火焰伤害"],
						["nodistance", "本回合使用牌无距离限制"],
						["both", "背水！弃置一张红色牌，然后依次执行以上所有选项"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button) {
				const player = get.player();
				const { link } = button;
				return link !== "both" || player.countDiscardableCards(player, "h", (card, player) => get.color(card, player) == "red");
			},
			check(button) {
				switch (button.link) {
					case "damage":
						return 10;
					case "nodistance":
						return 5;
					case "both":
						return 15;
				}
			},
			backup(links) {
				return {
					audio: "huxiao",
					choice: links[0],
					async content(event, trigger, player) {
						const choice = lib.skill.mbhuxiao_backup.choice;
						if (choice != "nodistance" && game.hasPlayer(target => target.hp >= player.hp)) {
							const result = await player
								.chooseTarget(`虎啸：对一名体力值大于等于你的角色造成1点火焰伤害`, true, (card, player, target) => {
									return player.hp <= target.hp;
								})
								.set("ai", target => get.damageEffect(target, get.player(), get.player(), "fire"))
								.forResult();
							if (result?.targets) {
								const target = result.targets[0];
								player.line(target, "fire");
								await target.damage("fire");
							}
						}
						if (choice != "damage") {
							player.addTempSkill("mbhuxiao_effect");
						}
						if (choice == "both" && player.countDiscardableCards(player, "h", (card, player) => get.color(card, player) == "red")) {
							await player.chooseToDiscard(`虎啸：请弃置一张红色牌`, true, (card, player) => get.color(card, player) == "red");
						}
					},
				};
			},
			prompt(links) {
				switch (links[0]) {
					case "damage":
						return "对一名体力值大于等于你的角色造成1点火焰伤害";
					case "discard":
						return "本回合使用牌无距离限制";
					case "both":
						return "背水！对一名体力值大于等于你的角色造成1点火焰伤害且本回合使用牌无距离限制，然后弃置一张红色牌";
				}
			},
		},
		ai: {
			order: 9,
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				mod: { targetInRange: () => true },
				intro: { content: "本回合使用牌无距离限制" },
				mark: true,
			},
		},
	},
	mbwuji: {
		audio: "wuji",
		enable: "phaseUse",
		filter(event, player, name) {
			return player.hasSkill("mbhuxiao");
		},
		skillAnimation: true,
		animationColor: "orange",
		limited: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.hasSkill("mbxuehen")) {
				player.setStorage("mbxuehen", true, true);
				player
					.when({ player: "phaseUseEnd" })
					.filter(evt => event.getParent("phaseUse") == evt)
					.step(async () => {
						const num = player
							.getHistory("gain", evt => {
								return evt.getParent(2)?.name == "mbxuehen_sha" && evt.cards?.length;
							})
							.reduce((sum, evt) => sum + evt.cards.length, 0);
						if (num < 2) {
							player.removeStorage("mbxuehen", true);
						}
					});
			}
		},
		ai: {
			combo: "mbxuehen",
			order: 10,
			result: { player: 1 },
		},
		derivation: "mbxuehen_rewrite",
	},
};

export const translate = {
	mb_guanyinping: "手杀关银屏",
	mb_guanyinping_prefix: "手杀",
	mbxuehen: "雪恨",
	mbxuehen_info: "当你每回合首次造成或受到伤害后，你可展示至多X张手牌（X为你已损失体力值），这些牌只能当不计入次数且无次数限制的【杀】使用或打出，直到你使用这些牌造成伤害。",
	mbxuehen_rewrite: "雪恨·改",
	mbxuehen_rewrite_info: "当你每回合首次造成或受到伤害后，你可展示至多X张手牌（X为你已损失体力值），这些牌只能当不计入次数且无次数限制的【杀】使用或打出，直到你使用这些牌造成伤害，且你使用以此法转化的【杀】结算结束后摸一张牌。",
	mbhuxiao: "虎啸",
	mbhuxiao_info: `出牌阶段限一次，你可选择一项：1.对一名体力值大于等于你的角色造成1点火焰伤害：2.本回合使用牌无距离限制；3.${get.poptip("rule_beishui")}：弃置一张红色牌。`,
	mbwuji: "武继",
	mbwuji_info: `限定技，出牌阶段，你可修改${get.poptip("mbxuehen")}直到本阶段结束。此阶段结束时，若你因${get.poptip("mbxuehen")}获得大于等于两张牌，你改为永久修改${get.poptip("mbxuehen")}。`,
};

export const dynamicTranslate = {
	mbxuehen(player) {
		const storage = player.storage.mbxuehen;
		let str = "当你每回合首次造成或受到伤害后，你可展示至多X张手牌（X为你已损失体力值），这些牌只能当不计入次数且无次数限制的【杀】使用或打出，直到你使用这些牌造成伤害";
		if (storage) {
			str += "，且你使用以此法转化的【杀】结算结束后摸一张牌";
		}
		str += "。";
		return str;
	},
};

export const characterTitle = {
	mb_guanyinping: "武姬",
};

export const rank = "bm";

export const rarity = "rare";
