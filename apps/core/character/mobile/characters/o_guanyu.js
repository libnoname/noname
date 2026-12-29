import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mbwusheng", "mbyijue"],
	},
};

export const skill = {
	// OP关羽
	mbwusheng: {
		locked: false,
		mod: {
			targetInRange(card) {
				if (card.storage?.mbwusheng) {
					return true;
				}
			},
		},
		audio: 4,
		hiddenCard(player, name) {
			return name == "sha" && player.countCards("hes");
		},
		enable: ["chooseToRespond", "chooseToUse"],
		filter(event, player) {
			if (!player.countCards("hes")) {
				return false;
			}
			return (
				get.inpileVCardList(info => {
					if (info[2] != "sha") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = get.inpileVCardList(info => {
					if (info[2] != "sha") {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				const dialog = ui.create.dialog("武圣", [vcards, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				const player = get.player();
				const card = { name: button.link[2], nature: button.link[3] };
				if (_status.event.getParent().type == "phase" && game.hasPlayer(current => player.canUse(card, current) && get.effect(current, card, player, player) > 0)) {
					switch (button.link[2]) {
						case "sha":
							if (button.link[3] == "fire") {
								return 2.95;
							} else if (button.link[3] == "thunder" || button.link[3] == "ice") {
								return 2.92;
							} else {
								return 2.9;
							}
					}
				}
				return 1 + Math.random();
			},
			backup(links, player) {
				return {
					audio: "mbwusheng",
					filterCard: true,
					selectCard: [1, Infinity],
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3], storage: { mbwusheng: true } },
					popname: true,
					ai1(card) {
						const player = get.player();
						const storage = player.getStorage("mbwusheng_effect");
						const index = [1, 2, 3, 4].find(num => !storage.map(i => i?.[1]).includes(num));
						if (index) {
							if (ui.selected.cards.length > index - 1) {
								return 0;
							}
							return 7.5 - get.value(card);
						}
						if (ui.selected.cards.length) {
							return 0;
						}
						return 6 - get.value(card);
					},
					async precontent(event, trigger, player) {
						const effect = "mbwusheng_effect";
						player.addTempSkill(effect);
						player.markAuto(effect, [[event, event.result.cards.length]]);
						player.addTip(effect, [get.translation(effect), ...player.storage[effect].map(i => i[1]).toUniqued()].join(" "));
					},
				};
			},
			prompt(links, player) {
				return "将任意张牌当作" + get.translation(links[0][3] || "") + "【" + get.translation(links[0][2]) + "】" + (_status.event.name == "chooseToUse" ? "使用" : "打出");
			},
		},
		ai: {
			respondSha: true,
			fireAttack: true,
			skillTagFilter(player, tag) {
				if (!player.countCards("hes")) {
					return false;
				}
			},
			order(item, player) {
				if (player && _status.event.type == "phase") {
					let max = 0;
					if (lib.inpile_nature.some(nature => player.getUseValue({ name: "sha", nature }) > 0)) {
						var temp = get.order({ name: "sha" });
						if (temp > max) {
							max = temp;
						}
					}
					if (max > 0) {
						max += 4;
					}
					return max;
				}
				return 4;
			},
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: { content: (storage = []) => `本回合因【武圣】已经转化牌数：${storage.map(i => i[1]).join("、")}` },
				trigger: { player: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					const storage = player.getStorage("mbwusheng_effect");
					if (event.skill !== "mbwusheng_backup" || !storage.length) {
						return false;
					}
					const index = storage.findIndex(i => i[0].getParent() === event.getParent());
					if (index == -1) {
						return false;
					}
					const nums = storage.map(i => i[1]);
					return !nums.some((item, i) => item == event.cards.length && i != index);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					await player.draw(2);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = trigger.player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
			},
		},
	},
	mbyijue: {
		audio: 4,
		trigger: { source: "damageBegin4" },
		filter(event, player) {
			return event.num >= event.player.hp;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.countCards("he")) {
				return;
			}
			let result = !target.countCards("he")
				? { bool: false }
				: await target
						.chooseToGive("he", player, get.translation(player) + "对你发动了【义绝】", "是否交给其任意张牌", [1, Infinity], true)
						.set("ai", card => {
							const { player, target } = get.event();
							const att = get.attitude(player, target);
							if (att > 0) {
								return 6 - get.value(card, target);
							}
							if (ui.selected.cards.some(cardx => get.suit(cardx) == get.suit(card)) || ui.selected.cards.length > 1) {
								return 0;
							}
							return -get.value(card);
						})
						.forResult();
			const cards = result?.cards || [];
			const suits = cards.map(card => get.suit(card)).toUniqued();
			result = await player
				.chooseControl()
				.set("choiceList", [`本回合${get.translation(target)}不能使用或打出牌${cards.length ? `，你弃置所有花色为${get.translation(suits)}的手牌` : ""}`, `防止此伤害，本轮你与${get.translation(target)}使用牌指定对方为目标时，取消之`])
				.set("ai", () => {
					const player = get.event().player,
						target = get.event().getTrigger().player;
					const att = get.attitude(player, target);
					return att <= 0 ? 0 : 1;
				})
				.forResult();
			if (result?.index === 0) {
				const effect = event.name + "_ban";
				target.addTempSkill(effect);
				const cards = player.getCards("h", card => suits.includes(get.suit(card, player)));
				await player.modedDiscard(cards);
			} else if (result?.index === 1) {
				trigger.cancel();
				const effect = event.name + "_effect";
				player.addTempSkill(effect, "roundStart");
				player.markAuto(effect, [target]);
			}
		},
		subSkill: {
			ban: {
				charlotte: true,
				mod: {
					cardEnabled2(card) {
						return false;
					},
				},
				mark: true,
				marktext: "绝",
				intro: { content: "本回合不能使用或打出牌" },
			},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					if (player == event.player) return player.getStorage("mbyijue_effect").includes(event.target);
					return player == event.target && player.getStorage("mbyijue_effect").includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.getParent().excluded.add(player == trigger.player ? trigger.target : player);
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (player.getStorage("mbyijue_effect").includes(target)) {
								if (typeof card == "object" && card.name == "sha" && player.hasSkill("mbwusheng")) {
									const storage = player.getStorage("mbwusheng_effect");
									const index = [1, 2, 3].find(num => !storage.map(i => i?.[1]).includes(num));
									if (index) {
										return;
									}
								}
								return "zeroplayertarget";
							}
						},
						target(card, player, target) {
							if (target.getStorage("mbyijue_effect").includes(player)) {
								return "zeroplayertarget";
							}
						},
					},
				},
				marktext: "义",
				intro: { content: "本轮与$互放一马" },
			},
		},
	},
};

export const translate = {
	o_guanyu: "缘关羽",
	o_guanyu_prefix: "缘",
	mbwusheng: "武圣",
	mbwusheng_info: "你可以将任意张牌当无距离限制的任意【杀】使用或打出。此【杀】结算结束后，若你本回合首次以此数量转化牌，则你摸两张牌且此【杀】不计入次数限制。",
	mbyijue: "义绝",
	mbyijue_info: "锁定技，当你对一名角色造成到大于等于其体力值的伤害时，其选择交给你任意张牌，然后你选择一项：1.本回合其不能使用或打出牌，且你弃置所有与这些牌花色相同的手牌；2.你防止此伤害，且本轮你与其使用牌指定对方为目标时，取消之。",
	"#mbwusheng1": "斩奸除贼，誓卫汉祚！",
	"#mbwusheng2": "非某好杀，实诛不义！",
	"#mbwusheng3": "纵有百万贼兵，难挡关某一骑！",
	"#mbwusheng4": "身陷重围？正合吾杀敌之志！",
	"#mbyijue1": "财帛不足以动吾心，爵禄不足以移吾志！",
	"#mbyijue2": "身外之物，岂及兄弟手足之情？",
	"#mbyijue3": "今日放公一命，以报昔日之恩。",
	"#mbyijue4": "吾读春秋，岂不知大义所在？",
	"#o_guanyu:die": "非关某无情，实各为其主。",
};

export const rank = "am";

export const rarity = "epic";
