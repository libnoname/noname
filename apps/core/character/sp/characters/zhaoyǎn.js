import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaoyǎn: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["tongxie"],
	},
};

export const skill = {
	//赵俨
	tongxie: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("tongxie"), "选择至多两名其他角色作为“同协角色”", lib.filter.notMe, [0, 2])
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.forResult();
			if (result.bool) {
				const targets = result.targets;
				targets.add(player);
				player.logSkill("tongxie", targets);
				player.addTempSkill("tongxie_effect", { player: "phaseBegin" });
				player.markAuto("tongxie_effect", targets);
				let min = player.countCards("h"),
					min_player = player;
				for (const i of targets) {
					if (i == player) {
						continue;
					}
					const num = i.countCards("h");
					if (num < min) {
						min = num;
						min_player = i;
					} else if (num == min) {
						min_player = false;
					}
				}
				if (min_player) {
					await min_player.draw();
				} else {
					await game.delayx();
				}
			}
		},
		subSkill: {
			effect: {
				intro: {
					mark(dialog, storage, player, evt, skill) {
						storage ??= player.getStorage(skill, []);
						if (storage?.length) {
							dialog.addText("同协角色");
							dialog.add(storage);
						}
					},
				},
				audio: "tongxie",
				charlotte: true,
				trigger: { global: "useCardAfter" },
				onremove: true,
				forced: true,
				popup: false,
				filter(event, player) {
					if (event.card.name != "sha" || event.targets.length != 1 || !event.targets[0].isIn()) {
						return false;
					}
					if (event.getParent(2).name == "tongxie_effect") {
						return false;
					}
					var list = player.getStorage("tongxie_effect"),
						target = event.targets[0];
					if (!list.includes(event.player)) {
						return false;
					}
					for (var i of list) {
						if (i == event.player || !i.isIn()) {
							continue;
						}
						if (!i.canUse("sha", target, false)) {
							continue;
						}
						if (_status.connectMode && i.countCards("hs") > 0) {
							return true;
						}
						if (i.hasSha()) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					event.targets = player
						.getStorage("tongxie_effect")
						.filter(function (i) {
							return i !== trigger.player;
						})
						.sortBySeat();
					event.target = trigger.targets[0];
					const { targets, target } = event;
					while (true) {
						const current = targets.shift();
						if (current.isIn() && target.isIn() && current.canUse("sha", target, false) && (_status.connectMode || current.hasSha())) {
							await current
								.chooseToUse(
									function (card, player, event) {
										if (get.name(card) != "sha") {
											return false;
										}
										return lib.filter.filterCard.apply(this, arguments);
									},
									"同协：是否对" + get.translation(target) + "使用一张杀？"
								)
								.set("targetRequired", true)
								.set("complexTarget", true)
								.set("complexSelect", true)
								.set("filterTarget", function (card, player, target) {
									if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
										return false;
									}
									return lib.filter.targetEnabled.apply(this, arguments);
								})
								.set("sourcex", target)
								.set("logSkill", "tongxie_effect")
								.set("addCount", false);
							if (targets.length <= 0) {
								break;
							}
						} else {
							break;
						}
					}
				},
				group: ["tongxie_damage", "tongxie_count"],
			},
			damage: {
				audio: "tongxie",
				charlotte: true,
				trigger: { global: "damageBegin4" },
				filter(event, player) {
					var list = player.getStorage("tongxie_effect");
					if (!list.includes(event.player)) {
						return false;
					}
					for (var i of list) {
						if (i != event.player && i.isIn() && !i.hasSkill("tongxie_count2", null, null, false)) {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					event.targets = player
						.getStorage("tongxie_effect")
						.filter(function (i) {
							return i != trigger.player && i.isIn() && !i.hasSkill("tongxie_count2", null, null, false);
						})
						.sortBySeat();
					event.num = 0;
					const { targets } = event;

					const targetsx = targets.slice().sort((a, b) => b.hp - a.hp);
					const boolTarget = targetsx.find(target => {
						let eff1 = get.damageEffect(trigger.player, trigger.source, target, trigger.nature),
							eff2 = get.effect(target, { name: "losehp" }, target, target);
						if (trigger.num > 1) {
							eff1 = Math.min(-1, eff1) * trigger.num;
						}
						return eff2 > eff1;
					});

					while (true) {
						const target = targets[event.num];
						event.num++;
						event.target = target;
						const result = await target
							.chooseBool("同协：是否为" + get.translation(trigger.player) + "阻挡伤害？", "失去1点体力，防止" + get.translation(trigger.player) + "即将受到的" + get.cnNumber(trigger.num) + "点伤害")
							.set("choice", target === boolTarget)
							.forResult();
						if (result.bool) {
							target.logSkill("tongxie_damage", trigger.player);
							trigger.cancel();
							await target.loseHp();
							break;
						} else if (event.num < targets.length) {
							continue;
						} else {
							break;
						}
					}
				},
			},
			count: {
				trigger: { global: "loseHpEnd" },
				charlotte: true,
				forced: true,
				firstDo: true,
				popup: false,
				silent: true,
				filter(event, player) {
					return player.getStorage("tongxie_effect").includes(event.player);
				},
				async content(event, trigger, player) {
					trigger.player.addTempSkill("tongxie_count2");
				},
			},
			count2: { charlotte: true },
		},
	},
};

export const translate = {
	zhaoyǎn: "OL赵俨",
	zhaoyǎn_prefix: "OL",
	tongxie: "同协",
	tongxie_info: "出牌阶段开始时，你可以选择包括你在内的至多三名角色（你与这些角色均称为“同协角色”）。这些角色中手牌数唯一最少的角色摸一张牌，且你获得如下效果直到你下回合开始：①当有“同协角色”对唯一目标角色使用的【杀】结算结束后，其他“同协角色”可以依次对目标角色使用一张【杀】（无距离和次数限制，且不能再触发此效果）。②当有“同协角色”受到伤害时，其他“同协角色”（本回合内失去过体力的角色除外）可以防止此伤害，失去1点体力。",
	"#tongxie1": "分则必败，合则可胜！",
	"#tongxie2": "唯同心协力，方可破敌。",
	"#zhaoyǎn:die": "援军不至，樊城之围难解……",
};

export const characterTitle = {
	zhaoyǎn: "扬历干功",
};

export const characterIntro = {
	zhaoyǎn: "赵俨（171~245年），字伯然，颍川阳翟（今河南禹州市）。东汉末年颍川“四大名士”之一，三国时期魏国名臣。熟读经史，精明强干。建安二年，投靠大将军曹操之后，起家朗陵县令，历任司空府掾、司空主薄、都督护军、扶风太守等职。魏文帝曹丕继位后，历任魏国侍中、驸马都尉、河东太守、典农中郎将、度支尚书，封宜土亭侯。魏明帝曹睿时期，历任大司农、骠骑将军、大司空等职。正始六年，去世，时年七十五，谥号为穆。",
};

export const rank = "am";

export const rarity = "epic";
