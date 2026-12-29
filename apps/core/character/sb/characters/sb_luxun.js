import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["sbqianxun", "sblianying"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆逊
	sbqianxun: {
		audio: 2,
		trigger: {
			target: "useCardToBegin",
			player: "judgeBefore",
		},
		filter(event, player) {
			if (!event.card || player.getStorage("sbqianxun").includes(event.card.viewAs || event.card.name)) {
				return false;
			}
			if (event.getParent().name === "phaseJudge") {
				return true;
			}
			if (event.name === "judge") {
				return false;
			}
			if (get.type(event.card) === "trick" && event.player !== player) {
				return true;
			}
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.markAuto("sbqianxun", [trigger.card.viewAs || trigger.card.name]);
			if (player.countCards("he")) {
				const num = Math.min(5, player.getStorage("sbqianxun").length);
				const result = await player
					.chooseCard({ prompt: get.prompt(event.name), prompt2: `将至多${get.cnNumber(num)}张牌置于武将牌上`, position: "he", selectCard: [1, num] })
					.set("ai", card => {
						return 4 - get.value(card);
					})
					.forResult();
				if (result.bool) {
					player.addToExpansion({
						cards: result.cards,
						source: player,
						animate: "giveAuto",
						gaintag: ["sbqianxun_gain"],
					});
					player.addSkill("sbqianxun_gain");
				}
			}
		},
		onremove: true,
		intro: {
			content: "已记录牌名：$",
		},
		group: "sbqianxun_use",
		subSkill: {
			use: {
				audio: "sbqianxun",
				trigger: {
					player: "phaseUseBegin",
				},
				filter(event, player) {
					return player.getStorage("sbqianxun").some(name => {
						if (get.type(name) !== "trick") {
							return false;
						}
						return player.hasUseTarget(name);
					});
				},
				async cost(event, trigger, player) {
					const list = player.getStorage("sbqianxun").map(name => ["锦囊", "", name]);
					const result = await player
						.chooseButton({ createDialog: [get.prompt(event.skill), "移去一个记录的牌名，若为普通锦囊牌则可以视为使用之", [list, "vcard"]] })
						.set("ai", button => {
							const player = get.player();
							const card = { name: button.link[2], isCard: true };
							return player.getUseValue(card);
						})
						.set("filterButton", button => {
							return true;
						})
						.forResult();
					event.result = {
						bool: result.bool,
						cost_data: result.bool ? result.links[0][2] : [],
					};
				},
				async content(event, trigger, player) {
					const name = event.cost_data;
					player.unmarkAuto("sbqianxun", [name]);
					const card = { name: name, isCard: true };
					if (get.type(card) === "trick" && player.hasUseTarget(card)) {
						await player.chooseUseTarget({ card, prompt: `是否视为使用【${get.translation(name)}】？` });
					}
				},
			},
			gain: {
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions("sbqianxun_gain");
					if (cards.length) {
						await player.gain({ cards, animate: "draw" });
					}
					player.removeSkill("sbqianxun_gain");
				},
				intro: {
					mark(dialog, storage, player) {
						const cards = player.getExpansions("sbqianxun_gain");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return `共有${get.cnNumber(cards.length)}张牌`;
						}
					},
					markcount: "expansion",
				},
			},
		},
	},
	sblianying: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return event.player !== player;
		},
		frequent: true,
		async content(event, trigger, player) {
			let num = 1;
			player.getHistory("lose", evt => {
				if (evt.cards2) {
					num += evt.cards2.length;
				}
			});
			num = Math.min(5, num);
			const cards = get.cards(num);
			await game.cardsGotoOrdering(cards);
			if (!cards.length) {
				return;
			}
			do {
				const result =
					cards.length > 1
						? await player
								.chooseButtonTarget({
									createDialog: [`连营：请选择要分配的牌和目标`, cards],
									forced: true,
									allowChooseAll: true,
									selectButton: [1, Infinity],
									cardsx: cards,
									ai1(button) {
										return get.value(button.link);
									},
									ai2(target) {
										const player = get.player();
										const card = ui.selected.buttons[0].link;
										if (card) {
											return get.value(card, target) * get.attitude(player, target);
										}
										return 1;
									},
								})
								.forResult()
						: await player
								.chooseTarget({ prompt: `选择一名角色获得${get.translation(cards)}`, forced: true })
								.set("ai", target => {
									const att = get.attitude(_status.event.player, target);
									if (_status.event.enemy) {
										return -att;
									} else if (att > 0) {
										return att / (1 + target.countCards("h"));
									} else {
										return att / 100;
									}
								})
								.set("enemy", get.value(cards[0], player, "raw") < 0)
								.forResult();
				if (result?.bool) {
					if (!result.links?.length) {
						result.links = cards.slice(0);
					}
					cards.removeArray(result.links);
					player.line(result.targets, "green");
					const gainEvent = result.targets[0].gain({ cards: result.links, animate: "draw" });
					gainEvent.giver = player;
					await gainEvent;
				}
			} while (cards.length > 0);
		},
	},
};

export const translate = {
	sb_luxun_prefix: "谋",
	sb_luxun: "谋陆逊",
	sbqianxun: "谦逊",
	sbqianxun_info: "当一张锦囊牌对你生效时，若此牌名未记录且你不是使用者，则你记录之，然后可将至多X张牌置于你的武将牌上，此回合结束时获得（X为“谦逊”记录的牌名数且至多为5）。出牌阶段开始时，你可以移去一个记录的牌名，若为普通锦囊牌则可以视为使用此牌。",
	sblianying: "连营",
	sblianying_info: "其他角色的回合结束时，你可以观看牌堆顶的X张牌，然后将这些牌交给任意角色（X为你本回合失去的牌数+1，至多为5）。",
	"#sbqianxun1": "虽有戈矛之刺，不如恭俭之利也。",
	"#sbqianxun2": "贤者任重而行恭，知者功大而辞顺。",
	"#sblianying1": "蜀营连绵百里，正待吾燎原一炬！",
	"#sblianying2": "蜀军虚实已知，吾等不日便破也。",
	"#sb_luxun:die": "心淤岂容有污，今唯以死自证……",
};

export const characterTitle = {
	sb_luxun: "儒生雄才",
};

export const rank = "d";

export const rarity = "junk";
