import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wanghun: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["clanfuxun", "clanchenya", "clanzhongliu"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//族王浑
	clanfuxun: {
		mod: {
			aiOrder(player, card, num) {
				if (player.isPhaseUsing() && get.type(card) == "equip" && get.equipValue(card, player) > 0) {
					return num + 3;
				}
			},
			cardUsable(card) {
				if (card.storage?.clanfuxun) {
					return Infinity;
				}
			},
		},
		locked: false,
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		selectCard() {
			var player = _status.event.player;
			if (ui.selected.targets.length && !ui.selected.targets[0].countGainableCards(player, "h")) {
				return 1;
			}
			return [0, 1];
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			if (!ui.selected.cards.length) {
				return target.countGainableCards(player, "h") > 0;
			}
			return true;
		},
		check(card) {
			var player = _status.event.player;
			var evtx = _status.event.getParent("phaseUse");
			var targets = game.filterPlayer(target => target != player && lib.skill.clanfuxun.ai.result.target(player, target) != 0);
			targets.sort((a, b) => Math.abs(lib.skill.clanfuxun.ai.result.target(player, b)) - Math.abs(lib.skill.clanfuxun.ai.result.target(player, a)));
			if (evtx && targets.length) {
				var target = targets[0];
				if (
					!target.hasHistory("lose", evt => {
						return evt.getParent(3).name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards2.length;
					}) &&
					!target.hasHistory("gain", evt => {
						return evt.getParent().name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards.length;
					}) &&
					Math.abs(player.countCards("h") - target.countCards("h")) == 2
				) {
					if (player.countCards("h") > target.countCards("h")) {
						return 1 / (get.value(card) || 0.5);
					}
					return -1;
				}
				if (card.name == "du") {
					return 20;
				}
				return -1;
			}
			if (card.name == "du") {
				return 20;
			}
			return -1;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			let result;

			if (cards.length) {
				await player.give(cards, target);
			} else {
				await player.gainPlayerCard(target, "h", true);
			}

			const evtx = event.getParent("phaseUse");
			if (
				player.countCards("h") == target.countCards("h") &&
				evtx &&
				!target.hasHistory("lose", evt => {
					return evt.getParent(3).name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards2.length;
				}) &&
				!target.hasHistory("gain", evt => {
					return evt.getParent().name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards.length;
				}) &&
				player.countCards("he")
			) {
				const list = [];
				for (const name of lib.inpile) {
					if (get.type(name) != "basic") {
						continue;
					}
					if (player.hasUseTarget({ name: name })) {
						list.push(["基本", "", name]);
					}
					if (name == "sha") {
						for (const nature of lib.inpile_nature) {
							if (
								player.hasUseTarget({
									name: name,
									nature: nature,
								})
							) {
								list.push(["基本", "", name, nature]);
							}
						}
					}
				}
				if (!list.length) {
					return;
				}
				result = await player
					.chooseButton(["是否将一张牌当做一种基本牌使用？", [list, "vcard"]])
					.set("ai", button => {
						return _status.event.player.getUseValue({
							name: button.link[2],
							nature: button.link[3],
						});
					})
					.forResult();
			} else {
				return;
			}

			if (result.bool) {
				const card = {
					name: result.links[0][2],
					nature: result.links[0][3],
					storage: { clanfuxun: true },
				};
				game.broadcastAll(function (card) {
					lib.skill.clanfuxun_backup.viewAs = card;
				}, card);
				const next = player.chooseToUse();
				next.set("openskilldialog", "将一张牌当做" + get.translation(card) + "使用");
				next.set("norestore", true);
				next.set("addCount", false);
				next.set("_backupevent", "clanfuxun_backup");
				next.set("custom", {
					add: {},
					replace: { window() {} },
				});
				next.backup("clanfuxun_backup");
				await next;
			}
		},
		ai: {
			order(item, player) {
				var evtx = _status.event.getParent("phaseUse");
				if (
					game.hasPlayer(current => {
						if (current == player || !evtx || get.attitude(player, current) == 0) {
							return false;
						}
						return (
							!current.hasHistory("lose", evt => {
								return evt.getParent(3).name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards2.length;
							}) &&
							!current.hasHistory("gain", evt => {
								return evt.getParent().name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards.length;
							}) &&
							Math.abs(player.countCards("h") - current.countCards("h")) == 2
						);
					})
				) {
					return 5;
				}
				return 1;
			},
			result: {
				target(player, target) {
					var evtx = _status.event.getParent("phaseUse");
					var num = get.sgn(get.attitude(player, target));
					var targets = game.filterPlayer(current => {
						if (current == player || !evtx || get.attitude(player, current) == 0) {
							return false;
						}
						return (
							!current.hasHistory("lose", evt => {
								return evt.getParent(3).name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards2.length;
							}) &&
							!current.hasHistory("gain", evt => {
								return evt.getParent().name != "clanfuxun" && evt.getParent("phaseUse") == evtx && evt.cards.length;
							}) &&
							Math.abs(player.countCards("h") - current.countCards("h")) == 2
						);
					});
					if (targets.includes(target)) {
						if (player.countCards("h") < target.countCards("h")) {
							return get.sgn(num + 0.5) * Math.sqrt(2 - num);
						} else {
							return num * (2 + num);
						}
					}
					return get.sgn(num + 0.5) * (1 - num) * 0.25;
				},
			},
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hes",
				filterTarget: lib.filter.filterTarget,
				selectCard: 1,
				check(card) {
					var player = _status.event.player;
					if (player.hasSkill("clanzhongliu") && get.position(card) != "h") {
						return 10 - get.value(card);
					}
					return 5 - get.value(card);
				},
				log: false,
			},
		},
	},
	clanchenya: {
		audio: 2,
		trigger: {
			global: ["useSkillAfter", "logSkill"],
		},
		filter(event, player) {
			if (event.type != "player") {
				return false;
			}
			var skill = get.sourceSkillFor(event);
			var info = get.info(skill);
			if (info.charlotte) {
				return false;
			}
			var translation = get.skillInfoTranslation(skill, event.player);
			if (!translation) {
				return false;
			}
			var match = get.plainText(translation).match(/“?出牌阶段限一次/g);
			if (!match || match.every(value => value != "出牌阶段限一次")) {
				return false;
			}
			return event.player.countCards("h") > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const num = trigger.player.countCards("h");
			const result = await trigger.player
				.chooseCard("是否重铸任意张牌名字数为" + num + "的牌？", [1, Infinity], "he", (card, player) => _status.event.cards.includes(card) && player.canRecast(card), "allowChooseAll")
				.set("ai", card => {
					const val = get.value(card);
					return 6 - val;
				})
				.set(
					"cards",
					trigger.player.getCards("he", card => {
						return get.cardNameLength(card) == num;
					})
				)
				.forResult();
			if (result.bool) {
				await trigger.player.recast(result.cards);
			}
		},
	},
};

export const translate = {
	clan_wanghun_prefix: "族",
	clan_wanghun: "族王浑",
	clanfuxun: "抚循",
	clanfuxun_info: "出牌阶段限一次。你可以获得或交给一名其他角色一张手牌，然后若其手牌数与你相等且于此阶段仅以此法获得或失去过牌，你可以将一张牌当任意基本牌使用。",
	clanchenya: "沉雅",
	clanchenya_info: "当一名角色发动“出牌阶段限一次”的技能后，你可以令其重铸任意张牌名字数为X的牌（X为其手牌数）。",
	"#clanfuxun1": "东吴遗民惶惶，宜抚而不宜罚。",
	"#clanfuxun2": "江东新附，不可以严法度之。",
	"#clanchenya1": "喜怒不现于形，此为执中之道。",
	"#clanchenya2": "胸有万丈之海，故而波澜不惊。",
	"#clan_wanghun:die": "灭国之功本属我，奈何枉作他人衣……",
	"#clanzhongliu_clan_wanghun1": "国潮汹涌，当为中流之砥柱。",
	"#clanzhongliu_clan_wanghun2": "执剑斩巨浪，息风波者出我辈。",
};

export const characterTitle = {
	clan_wanghun: "献捷横江",
};

export const rank = "bm";

export const rarity = "rare";
