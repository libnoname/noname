import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbwusheng", "sbyijue"],
	},
};

export const skill = {
	//关羽
	//矢
	sbwusheng: {
		audio: 3,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target !== player && !target.isZhu2());
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: get.prompt("sbwusheng"),
					prompt2: `选择一名非主公的其他角色，本阶段对其使用【杀】无距离和次数限制，使用【杀】指定其为目标后摸${get.mode() === "identity" ? "两" : "一"}张牌，对其使用三张【杀】后不能对其使用【杀】`,
					filterTarget: (card, player, target) => target !== player && !target.isZhu2(),
				})
				.set("ai", target => {
					const player = _status.event.player;
					return get.effect(target, { name: "sha" }, player, player);
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("sbwusheng", target);
				if (get.mode() !== "identity" || player.identity !== "nei") {
					player.addExpose(0.25);
				}
				player.addTempSkill("sbwusheng_effect", { player: "phaseUseAfter" });
				player.storage.sbwusheng_effect[target.playerid] = 0;
			}
		},
		group: "sbwusheng_wusheng",
		subSkill: {
			wusheng: {
				audio: "sbwusheng",
				enable: ["chooseToUse", "chooseToRespond"],
				hiddenCard(player, name) {
					return name === "sha" && player.countCards("hs");
				},
				filter(event, player) {
					return event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) || lib.inpile_nature.some(nature => event.filterCard(get.autoViewAs({ name: "sha", nature }, "unsure"), player, event));
				},
				chooseButton: {
					dialog(event, player) {
						const list = [];
						if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) {
							list.push(["基本", "", "sha"]);
						}
						for (const j of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name: "sha", nature: j }, "unsure"), player, event)) {
								list.push(["基本", "", "sha", j]);
							}
						}
						const dialog = ui.create.dialog("武圣", [list, "vcard"], "hidden");
						dialog.direct = true;
						return dialog;
					},
					check(button) {
						const player = _status.event.player;
						const card = { name: button.link[2], nature: button.link[3] };
						if (
							_status.event.getParent().type === "phase" &&
							game.hasPlayer(current => {
								return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
							})
						) {
							switch (button.link[2]) {
								case "sha":
									if (button.link[3] === "fire") {
										return 2.95;
									} else if (button.link[3] === "thunder" || button.link[3] === "ice") {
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
							audio: "sbwusheng",
							filterCard: true,
							check(card) {
								return 6 - get.value(card);
							},
							viewAs: { name: links[0][2], nature: links[0][3] },
							position: "hs",
							popname: true,
						};
					},
					prompt(links, player) {
						return `将一张手牌当作${get.translation(links[0][3] || "")}【${get.translation(links[0][2])}】${_status.event.name === "chooseToUse" ? "使用" : "打出"}`;
					},
				},
				ai: {
					respondSha: true,
					fireAttack: true,
					skillTagFilter(player, tag) {
						if (!player.countCards("hs")) {
							return false;
						}
					},
					order(item, player) {
						if (player && _status.event.type === "phase") {
							let max = 0;
							if (lib.inpile_nature.some(i => player.getUseValue({ name: "sha", nature: i }) > 0)) {
								const temp = get.order({ name: "sha" });
								if (temp > max) {
									max = temp;
								}
							}
							if (max > 0) {
								max += 0.3;
							}
							return max;
						}
						return 4;
					},
					result: { player: 1 },
				},
			},
			effect: {
				charlotte: true,
				onremove: true,
				init(player) {
					if (!player.storage.sbwusheng_effect) {
						player.storage.sbwusheng_effect = {};
					}
				},
				mod: {
					targetInRange(card, player, target) {
						if (card.name === "sha" && typeof player.storage.sbwusheng_effect[target.playerid] === "number") {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (card.name !== "sha" || typeof player.storage.sbwusheng_effect[target.playerid] !== "number") {
							return;
						}
						return player.storage.sbwusheng_effect[target.playerid] < 3;
					},
					playerEnabled(card, player, target) {
						if (card.name !== "sha" || typeof player.storage.sbwusheng_effect[target.playerid] !== "number") {
							return;
						}
						if (player.storage.sbwusheng_effect[target.playerid] >= 3) {
							return false;
						}
					},
				},
				audio: "sbwusheng",
				trigger: { player: ["useCardToPlayered", "useCardAfter"] },
				filter(event, player) {
					if (event.card.name !== "sha") {
						return false;
					}
					if (event.name === "useCard") {
						return event.targets.some(target => typeof player.storage.sbwusheng_effect[target.playerid] === "number");
					}
					return typeof player.storage.sbwusheng_effect[event.target.playerid] === "number";
				},
				direct: true,
				async content(event, trigger, player) {
					if (trigger.name === "useCard") {
						const targets = trigger.targets.filter(target => typeof player.storage.sbwusheng_effect[target.playerid] === "number");
						targets.forEach(target => player.storage.sbwusheng_effect[target.playerid]++);
					} else {
						player.logSkill("sbwusheng_effect", trigger.target);
						await player.draw(get.mode() === "identity" ? 2 : 1);
					}
				},
			},
		},
		ai: { threaten: 114514 },
	},
	sbyijue: {
		audio: 2,
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			if (!event.source || event.source !== player || event.player === player) {
				return false;
			}
			return event.num >= event.player.hp && !player.getStorage("sbyijue").includes(event.player);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.cancel();
			player.addTempSkill("sbyijue_effect");
			player.markAuto("sbyijue", [trigger.player]);
			player.markAuto("sbyijue_effect", [trigger.player]);
		},
		ai: {
			neg: true,
		},
		marktext: "绝",
		intro: { content: "已放$一马" },
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				audio: "sbyijue",
				trigger: { player: "useCardToPlayer" },
				filter(event, player) {
					return player.getStorage("sbyijue_effect").includes(event.target);
				},
				forced: true,
				logTarget: "target",
				async content(event, trigger, player) {
					trigger.getParent().excluded.add(trigger.target);
				},
				ai: {
					effect: {
						player(card, player, target) {
							if (player.getStorage("sbyijue_effect").includes(target)) {
								return "zeroplayertarget";
							}
						},
					},
				},
				marktext: "义",
				intro: { content: "本回合放$一马" },
			},
		},
	},
};

export const translate = {
	sb_guanyu: "谋关羽",
	sb_guanyu_prefix: "谋",
	sbwusheng: "武圣",
	sbwusheng_wusheng_backup: "武圣",
	sbwusheng_info: "你可以将一张手牌当作任意【杀】使用或打出。出牌阶段开始时，你可以选择一名非主公的其他角色，本阶段对其使用【杀】无距离和次数限制，使用【杀】指定其为目标后摸一张牌，对其使用三张【杀】后不能对其使用【杀】。",
	sbwusheng_info_identity: "你可以将一张手牌当作任意【杀】使用或打出。出牌阶段开始时，你可以选择一名非主公的其他角色，本阶段对其使用【杀】无距离和次数限制，使用【杀】指定其为目标后摸两张牌，对其使用三张【杀】后不能对其使用【杀】。",
	sbyijue: "义绝",
	sbyijue_info: "锁定技，每名角色每局游戏限一次，一名其他角色受到你对其造成的大于等于其体力值的伤害时，你防止此伤害，且本回合你使用牌指定其为目标时，此牌对其无效。",
	"#sbwusheng1": "千军斩将而回，于某又有何难？",
	"#sbwusheng2": "关某既出，敌将定皆披靡。",
	"#sbwusheng3": "对敌岂遵一招一式！",
	"#sbyijue1": "承君之恩，今日尽报。",
	"#sbyijue2": "下次沙场相见，关某定不留情。",
	"#sb_guanyu:die": "大哥，翼德，来生再于桃园，论豪情壮志……",
};

export const characterTitle = {
	sb_guanyu: "关圣帝君",
};

export const rank = "am";

export const rarity = "epic";
