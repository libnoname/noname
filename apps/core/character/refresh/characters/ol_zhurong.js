import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhurong: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["juxiang", "lieren", "changbiao"],
		doubleGroup: ["shu", "qun"],
		names: "null|null",
	},
};

export const skill = {
	//长标
	changbiao: {
		audio: 2,
		mod: {
			targetInRange(card, player, target) {
				if (card.changbiao) {
					return true;
				}
			},
		},
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "sha",
			changbiao: true,
		},
		locked: false,
		filter(event, player) {
			return player.countCards("hs") > 0;
		},
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		position: "hs",
		check(card) {
			let player = _status.event.player;
			if (ui.selected.cards.length) {
				let list = game
					.filterPlayer(function (current) {
						return current !== player && player.canUse("sha", current, false) && get.effect(current, { name: "sha" }, player, player) > 0;
					})
					.sort(function (a, b) {
						return get.effect(b, { name: "sha" }, player, player) - get.effect(a, { name: "sha" }, player, player);
					});
				if (!list.length) {
					return 0;
				}
				let target = list[0],
					cards = ui.selected.cards.concat([card]),
					color = [];
				for (let i of cards) {
					if (!color.includes(get.color(i, player))) {
						color.add(get.color(i, player));
					}
				}
				if (color.length !== 1) {
					color[0] = "none";
				}
				if (
					player.hasSkillTag(
						"directHit_ai",
						true,
						{
							target: target,
							card: {
								name: "sha",
								suit: "none",
								color: color[0],
								cards: cards,
								isCard: true,
							},
						},
						true
					)
				) {
					return 6.5 - get.value(card, player);
				}
				if (
					Math.random() * target.countCards("hs") < 1 ||
					player.needsToDiscard(0, (i, player) => {
						return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
					})
				) {
					return 6 - get.value(card, player);
				}
				return 0;
			}
			return 6.3 - get.value(card);
		},
		onuse(result, player) {
			player.addTempSkill("changbiao_draw");
		},
		subSkill: {
			draw: {
				audio: "changbiao",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.hasHistory("sourceDamage", function (evxt) {
						var evt = evxt.getParent();
						return evt && evt.name == "sha" && evt.skill == "changbiao" && evt.getParent("phaseUse") == event;
					});
				},
				async content(event, trigger, player) {
					const cards = [];
					for (const evxt of player.getHistory("sourceDamage")) {
						const evt = evxt.getParent();
						if (evt && evt.name === "sha" && evt.skill === "changbiao" && evt.getParent("phaseUse") === trigger) {
							cards.addArray(evt.cards);
						}
					}
					if (cards.length) {
						await player.draw(cards.length);
					}
				},
			},
		},
		ai: {
			order(item, player) {
				return (
					get.order({ name: "sha" }, player) +
					0.3 *
						(Math.min(
							player.getCardUsable("sha"),
							player.countCards("hs", "sha") +
								player.hasCard(function (card) {
									return card.name != "sha" && get.value(card, player) < 6.3;
								}, "hs")
								? 1
								: 0
						) > 1
							? -1
							: 1)
				);
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					let num = 0;
					if (arg && (!arg.card || get.name(arg.card) !== "tao")) {
						return false;
					}
					player.getHistory("sourceDamage", function (evxt) {
						let evt = evxt.getParent();
						if (evt && evt.name == "sha" && evt.skill == "changbiao") {
							num += evt.cards.length;
						}
					});
					return player.needsToDiscard(num) > 0;
				}
			},
		},
	},
	//国钟会
	gzquanji: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		frequent: true,
		preHidden: true,
		filter(event, player, name) {
			if (player.getStorage("gzquanji_used").includes(name)) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			player.addTempSkill("gzquanji_used");
			player.markAuto("gzquanji_used", event.triggername);
			player.draw();
			const hs = player.getCards("he");
			if (hs.length > 0) {
				let result;
				if (hs.length == 1) {
					result = { bool: true, cards: hs };
				} else {
					result = await player.chooseCard("he", true, "选择一张牌作为“权”").forResult();
				}
				if (result.bool) {
					const cs = result.cards;
					player.addToExpansion(cs, player, "give").gaintag.add("gzquanji");
				}
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		locked: false,
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("gzquanji").length;
			},
		},
		ai: {
			notemp: true,
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
	gzpaiyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getExpansions("gzquanji").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("排异", player.getExpansions("gzquanji"), "hidden");
			},
			backup(links, player) {
				return {
					audio: "gzpaiyi",
					filterTarget: true,
					filterCard() {
						return false;
					},
					selectCard: -1,
					card: links[0],
					delay: false,
					content: lib.skill.gzpaiyi.contentx,
					ai: {
						order: 10,
						result: {
							target(player, target) {
								if (target != player) {
									return 0;
								}
								if (player.getExpansions("gzquanji").length <= 1 || (player.needsToDiscard() && !player.getEquip("zhuge") && !player.hasSkill("new_paoxiao"))) {
									return 0;
								}
								return 1;
							},
						},
					},
				};
			},
			prompt() {
				return "请选择【排异】的目标";
			},
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			const card = lib.skill.gzpaiyi_backup.card;
			await player.loseToDiscardpile(card);
			const num = player.getExpansions("gzquanji").length;
			if (num > 0) {
				await target.draw(Math.min(7, num));
			}
			if (target.countCards("h") > player.countCards("h")) {
				await target.damage();
			}
		},
		ai: {
			order(item, player) {
				var num = player.getExpansions("gzquanji").length;
				if (num == 1) {
					return 8;
				}
				return 1;
			},
			result: {
				player: 1,
			},
			combo: "gzquanji",
		},
	},
	gzquanji2: { charlotte: true },
};

export const translate = {
	gzquanji: "权计",
	gzquanji_info: "每回合每项各限一次。当你受到伤害后或造成伤害后，你可以摸一张牌，然后你将一张牌置于武将牌上，称为“权”；你的手牌上限+X（X为“权”的数量）。",
	gzpaiyi: "排异",
	gzpaiyi_backup: "排异",
	gzpaiyi_info: "出牌阶段限一次。你可以移去一张“权”并选择一名角色。令其摸X张牌（X为你的“权”数且至多为7）。然后若其手牌数大于你，则你对其造成1点伤害。",
	ol_zhurong: "界祝融",
	ol_zhurong_prefix: "界",
	changbiao: "长标",
	changbiao_info: "出牌阶段限一次，你可以将任意张手牌当做【杀】使用（无距离限制）。若你因此【杀】对目标角色造成过伤害，则你于出牌阶段结束时摸X张牌（X为此【杀】对应的实体牌数量）。",
	"#changbiao1": "长标如虹，以伐蜀汉！",
	"#changbiao2": "长标在此，谁敢拦我？",
	"#ol_zhurong:die": "这汉人，竟……如此厉害……",
	"#gzquanji2": "晦养厚积，乘势而起！",
	"#juxiang1_ol_zhurong1": "巨象冲锋，踏平敌阵！",
	"#juxiang1_ol_zhurong2": "南兵象阵，刀枪不入！",
	"#lieren_ol_zhurong1": "烈火飞刃，例无虚发！",
	"#lieren_ol_zhurong2": "烈刃一出，谁与争锋？",
};

export const characterTitle = {
	ol_zhurong: "火神血裔",
};

export const rank = "b";

export const rarity = "rare";
