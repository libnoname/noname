import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	linglie: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dcshouhu", "dcningzhun"],
	},
};

export const skill = {
	//凌烈
	dcshouhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "sha",
			storage: {
				dcshouhu: true,
			},
			isCard: true,
		},
		selectTarget: 1,
		filterCard: () => false,
		selectCard: -1,
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
			const target = event.result.targets[0];
			player
				.when("useCardAfter")
				.filter(evt => evt.getParent() === event.getParent())
				.step(async (event, trigger, player) => {
					if (target?.isIn()) {
						player.addTempSkill("dcshouhu_distance");
						const map = player.getStorage("dcshouhu_distance", new Map());
						const num = (map.has(target) ? map.get(target) : 0) + 1;
						map.set(target, num);
						player.setStorage("dcshouhu_distance", map, true);
					}
					if (
						game.hasGlobalHistory("everything", evt => {
							if (evt.name !== "dying" || evt.player !== target || !evt.reason) {
								return false;
							}
							return evt.reason.getParent(evtx => evtx === trigger, true);
						})
					) {
						player.addSkill("dcshouhu_nocount");
						await player.draw({ num: player.maxHp, gaintag: ["dcshouhu_nocount"] });
					}
				});
		},
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card?.storage?.dcshouhu) {
					return Infinity;
				}
			},
		},
		group: "dcshouhu_reset",
		subSkill: {
			nocount: {
				inherit: "nocount",
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							return (evt.relatedEvent || evt.getParent()) === event && evt.hs.length && Object.values(evt.gaintag_map).flat().includes("dcshouhu_nocount");
						})
					);
				},
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcshouhu_nocount"))) {
							return Infinity;
						}
					},
				},
			},
			reset: {
				updateDistanceMap() {
					const map = {};
					game.countPlayer(current => {
						map[current.playerid] ??= {};
						game.countPlayer(current2 => {
							map[current.playerid][current2.playerid] = current.inRange(current2);
						});
					});
					game.broadcastAll(map => {
						_status.shouhuDistanceMap = map;
					}, map);
					return _status.shouhuDistanceMap;
				},
				hasDistanceChanged(player) {
					if (!_status.shouhuDistanceMap) {
						get.info("dcshouhu_reset").updateDistanceMap();
					}
					const map = _status.shouhuDistanceMap[player.playerid];
					const bool = game.findPlayer(current => {
						return map[current.playerid] === false && player.inRange(current);
					});
					get.info("dcshouhu_reset").updateDistanceMap();
					return bool;
				},
				init(player, skill) {
					get.info(skill).updateDistanceMap();
				},
				trigger: {
					player: "chooseToUseBegin",
					global: ["logSkill", "useSkillAfter", "dieAfter", "changeHp", "equipAfter", "changeSkillsAfter"],
				},
				filter(event, player) {
					if (event.name === "chooseToUse" && event.type !== "phase") {
						return false;
					}
					const stat = player.getStat("skill");
					const skill = "dcshouhu";
					if (typeof stat[skill] !== "number" || stat[skill] <= 0) {
						return false;
					}
					return get.info("dcshouhu_reset").hasDistanceChanged(player);
				},
				async cost(event, trigger, player) {
					delete player.getStat("skill")["dcshouhu"];
					game.log(player, "重置了", "#g【狩虎】");
				},
			},
			distance: {
				charlotte: true,
				onremove: true,
				intro: {
					markcount: () => null,
					content(storage, player) {
						const map = player.getStorage("dcshouhu_distance", new Map());
						if (!map.size) {
							return "无效果";
						}
						return Array.from(map.keys())
							.map(current => `计算与${get.translation(current)}的距离+${map.get(current)}`)
							.join("<br>");
					},
				},
				mod: {
					globalFrom(from, to, num) {
						const map = from.getStorage("dcshouhu_distance", new Map());
						if (map.has(to)) {
							return num + map.get(to);
						}
					},
				},
			},
		},
	},
	dcningzhun: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			if (player.getStorage("dcningzhun_used").length > 2) {
				return false;
			}
			return player.countMark("dcningzhun_mark2") >= 2;
		},
		//新杀结算
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
			player.removeSkill(`${skill}_mark2`);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt(event.skill),
					[
						[
							["decrease", "攻击范围-1"],
							["increase", "攻击范围+1"],
							["moveCard", "移动场上一张牌"],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const player = get.player();
					const list = player.getStorage("dcningzhun_used");
					if (button.link === "moveCard" && !player.canMoveCard()) {
						return false;
					}
					return !list.includes(button.link);
				})
				.set("ai", button => {
					switch (button.link) {
						case "decrease": {
							if (player.getStorage("dcningzhun", 0) > 0) {
								return 1.5;
							}
							return 0;
						}
						case "increase": {
							if (game.hasPlayer(current => !player.inRange(current))) {
								return 2;
							}
							return 1;
						}
						default: {
							if (player.canMoveCard(true)) {
								return 3;
							}
							return 0.5;
						}
					}
				})
				.forResult();
			if (result?.bool) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const name = "dcningzhun_used";
			player.addTempSkill(name);
			player.markAuto(name, event.cost_data);
			player.removeSkill(`${event.name}_mark2`);
			switch (event.cost_data) {
				case "decrease": {
					const count = player.getStorage(event.name, 0) - 1;
					player.setStorage(event.name, count, true);
					game.log(player, "令攻击范围-1");
					break;
				}
				case "increase": {
					const count = player.getStorage(event.name, 0) + 1;
					player.setStorage(event.name, count, true);
					game.log(player, "令攻击范围+1");
					break;
				}
				default: {
					if (player.canMoveCard()) {
						await player.moveCard();
					}
					break;
				}
			}
			if (player.getStorage(name).length > 1) {
				player.removeSkill(name);
				game.log(player, "重置了", "#g【凝准】");
			}
		},
		intro: {
			content(storage, player) {
				return `攻击范围${storage >= 0 ? "+" : ""}${storage}`;
			},
		},
		locked: false,
		mod: {
			attackRange(player, num) {
				return num + player.getStorage("dcningzhun", 0);
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				trigger: { player: "useCardAfter" },
				async content(event, trigger, player) {
					player.addTempSkill(`${event.name}2`);
					player.addMark(`${event.name}2`, 1, false);
				},
			},
			mark2: { charlotte: true, onremove: true },
		},
	},
};

export const translate = {
	linglie: "凌烈",
	dcshouhu: "狩虎",
	dcshouhu_info: "出牌阶段限一次，你视为对一名其他角色使用【杀】，结算后本回合你与其计算距离+1；若其因此濒死，你摸体力上限张牌且以此法获得的牌无次数限制。本阶段有角色进入你的攻击范围时，此技能视为未发动过。",
	dcshouhu_append: `<span style="font-family: yuanli"><li><span style="text-decoration: line-through;">补丁×</span>注意事项：<br>真正意义上的距离变化后时机在无名杀现有框架无法实现，请不要反馈在某些情况距离变化后此技能不重置的问题。</span>`,
	dcningzhun: "凝准",
	dcningzhun_info: "每回合每项限一次，本回合你每使用两张牌结算后，你可选择一项：1.攻击范围-1；2.攻击范围+1；3.移动场上一张牌。若本回合你执行了其中两个选项，此技能视为未发动过。",
	"#dcshouhu1": "白驹踏云奔，蹄下虎骨碎千钧！",
	"#dcshouhu2": "虓儿负勇力，狩虎何必看君王！",
	"#dcningzhun1": "枪削虎王冠，百步之外必取尔首级。",
	"#dcningzhun2": "壮士不动则已，动则袭如雷霆！",
	"#linglie:die": "烈有罪，请速死。",
};

export const characterTitle = {
	linglie: "烈虎千狩",
};

export const characterIntro = {
	linglie: "凌烈，三国时期人物，吴国名将凌统之子。封爵亭侯。孙权追念凌统功勋，封凌烈为亭侯，把凌统的兵也交给凌烈管。后凌烈有罪免官，改由凌封袭爵领兵。",
};

export const rank = "a";

export const rarity = "epic";
