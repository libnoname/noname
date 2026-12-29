import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongguiren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["dclianzhi", "dclingfang", "dcfengying"],
		names: "董|null",
	},
};

export const skill = {
	//董贵人
	dclianzhi: {
		audio: 2,
		trigger: { player: "dying" },
		usable: 1,
		forced: true,
		locked: false,
		derivation: "dcshouze",
		group: ["dclianzhi_connect", "dclianzhi_reproach"],
		filter(event, player) {
			return player.getStorage("dclianzhi").some(i => i?.isIn());
		},
		async content(event, trigger, player) {
			player.recover();
			game.asyncDraw([player].concat(player.getStorage("dclianzhi").filter(i => i && i.isIn())).sortBySeat());
		},
		ai: {
			threaten: 0.6,
		},
		subSkill: {
			connect: {
				audio: "dclianzhi",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				forced: true,
				direct: true,
				filter(event, player) {
					return game.hasPlayer(current => current !== player) && (event.name !== "phase" || game.phaseNumber === 0);
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: "连枝：请选择一名其他角色",
							prompt2: lib.translate.dclianzhi_info,
							forced: true,
							filterTarget: (card, player, target) => target !== player && !player.getStorage("dclianzhi").includes(target),
							ai: target => {
								const att = get.attitude(player, target);
								if (att > 0) {
									return att + 1;
								}
								if (att === 0) {
									return Math.random();
								}
								return att;
							},
						})
						.set("animate", false)
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("dclianzhi");
					player.markAuto("dclianzhi", [target]);
				},
			},
			reproach: {
				audio: "dclianzhi",
				trigger: { global: "dieAfter" },
				filter(event, player) {
					return player.getStorage("dclianzhi").includes(event.player);
				},
				direct: true,
				async content(event, trigger, player) {
					const num = Math.max(1, player.countMark("dclingfang"));
					const result = await player
						.chooseTarget({
							prompt: get.prompt("dclianzhi"),
							prompt2: `选择一名其他角色，你与其各获得〖受责〗，且其获得${num}枚“绞”标记`,
							filterTarget: lib.filter.notMe,
							ai: target => -get.attitude(player, target),
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.logSkill("dclianzhi_reproach", target);
					player.addSkills("dcshouze");
					target.addSkills("dcshouze");
					target.addMark("dclingfang", num);
				},
			},
		},
	},
	dclingfang: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "useCardAfter",
		},
		forced: true,
		filter(event, player) {
			if (event.name !== "useCard") {
				return true;
			}
			if (get.color(event.card) !== "black") {
				return false;
			}
			if (event.player === player) {
				return !event.targets || !event.targets.includes(player);
			}
			return event.targets && event.targets.includes(player);
		},
		async content(event, trigger, player) {
			player.addMark("dclingfang", 1);
		},
		ai: {
			combo: "dcfengying",
		},
		marktext: "绞",
		intro: {
			name: "绞",
			name2: "绞",
			content: "mark",
		},
	},
	dcfengying: {
		audio: 2,
		enable: "chooseToUse",
		group: "dcfengying_record",
		locked: false,
		filter(event, player) {
			const mark = player.countMark("dclingfang");
			if (mark <= 0 || !player.hasCard(card => get.number(card) <= mark, "hs")) {
				return false;
			}
			const storage = player.getStorage("dcfengying");
			if (!storage.length) {
				return false;
			}
			const storage2 = player.getStorage("dcfengying_used");
			return storage.some(name => {
				return !storage2.includes(name) && event.filterCard(get.autoViewAs({ name }, "unsure"), player, event);
			});
		},
		hiddenCard(player, name) {
			const list = player.getStorage("dcfengying");
			if (player.getStorage("dcfengying_used").includes(name)) {
				return false;
			}
			return list.includes(name) && player.hasCard(card => get.number(card) <= player.countMark("dclingfang"), "hs");
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of player.storage.dcfengying) {
					if (get.type(name) === "basic") {
						list.push(["基本", "", name]);
					}
					if (get.type(name) === "trick") {
						list.push(["锦囊", "", name]);
					}
				}
				return ui.create.dialog("风影", [list, "vcard"]);
			},
			filter(button, player) {
				const card = { name: button.link[2], storage: { dcfengying: true } };
				if (player.getStorage("dcfengying_used").includes(card.name)) {
					return false;
				}
				return _status.event.getParent().filterCard(get.autoViewAs(card, "unsure"), player, _status.event.getParent());
			},
			check(button) {
				const player = _status.event.player;
				if (player.countCards("hs", button.link[2]) > 0) {
					return 0;
				}
				if (button.link[2] === "wugu") {
					return;
				}
				const effect = player.getUseValue(button.link[2]);
				if (effect > 0) {
					return effect;
				}
				return 0;
			},
			backup(links, player) {
				return {
					filterCard(card, player, event) {
						return get.number(card) <= player.countMark("dclingfang");
					},
					audio: "dcfengying",
					selectCard: 1,
					popname: true,
					check(card) {
						return 6 - get.value(card) + get.number(card) / 15;
					},
					position: "hs",
					viewAs: {
						name: links[0][2],
						storage: { dcfengying: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("dcfengying");
						player.addTempSkill("dcfengying_used");
						player.markAuto("dcfengying_used", [event.result.card.name]);
						event.getParent().addCount = false;
					},
				};
			},
			prompt(links, player) {
				return `将一张点数不大于${get.strNumber(player.countMark("dclingfang"))}的手牌当做${get.translation(links[0][2])}使用（无距离和次数限制）`;
			},
		},
		mod: {
			targetInRange(card) {
				if (card.storage?.dcfengying) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (card.storage?.dcfengying) {
					return Infinity;
				}
			},
		},
		ai: {
			order: 4,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
			threaten: 2,
			combo: "dclingfang",
		},
		subSkill: {
			record: {
				trigger: { global: "phaseBegin" },
				filter(event, player) {
					return ui.discardPile.childNodes.length > 0;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.storage.dcfengying = [];
					for (let i = 0; i < ui.discardPile.childNodes.length; i++) {
						const card = ui.discardPile.childNodes[i];
						if (get.color(card, false) !== "black") {
							continue;
						}
						if (!["basic", "trick"].includes(get.type(card))) {
							continue;
						}
						player.storage.dcfengying.add(card.name);
					}
					player.storage.dcfengying.sort((a, b) => {
						return lib.inpile.indexOf(a) - lib.inpile.indexOf(b);
					});
				},
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "已使用过$" },
			},
		},
	},
	dcshouze: {
		audio: true,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return player.countMark("dclingfang") > 0;
		},
		async content(event, trigger, player) {
			player.removeMark("dclingfang", 1);
			const card = get.discardPile(card => get.color(card, false) === "black", "random");
			if (card) {
				player.gain({
					cards: [card],
					animate: "gain2",
				});
			}
			player.loseHp();
		},
		ai: {
			combo: "dclingfang",
			neg: true,
		},
	},
};

export const translate = {
	dongguiren: "董贵人",
	dclianzhi: "连枝",
	dclianzhi_info: `①游戏开始时，你选择一名其他角色（仅你可见）。②每回合限一次。当你进入濒死状态时，若〖连枝①〗角色存活，你回复1点体力并与其各摸一张牌。③当〖连枝①〗角色死亡后，你可以与一名其他角色各获得${get.poptip("dcshouze")}，且其获得与你拥有的等量枚“绞”标记（至少获得1枚）。`,
	dclingfang: "凌芳",
	dclingfang_info: "锁定技，准备阶段，或当其他角色使用黑色牌结算结束后，若你是此牌的目标，或你使用黑色牌结算结束后，若你不是此牌目标，你获得1枚“绞”。",
	dcfengying: "风影",
	dcfengying_info: "①一名角色的回合开始时，你记录弃牌堆中所有黑色基本牌或黑色普通锦囊牌的牌名。②每回合每种牌名各限一次。你可以将一张点数不大于“绞”数的手牌当做任意一张〖风影①〗记录中的牌使用（无距离和次数限制）。",
	dcshouze: "受责",
	dcshouze_info: "锁定技，结束阶段，若你有“绞”，你弃1枚“绞”，随机获得弃牌堆中的一张黑色牌，失去1点体力。",
	"#dclianzhi1": "刘董同气连枝，一损则俱损。",
	"#dclianzhi2": "妾虽女流，然亦有忠侍陛下之心。",
	"#dclingfang1": "曹贼欲加之罪，何患无据可言。",
	"#dclingfang2": "花落水自流，何须怨东风。",
	"#dcfengying1": "可怜东篱寒累树，孤影落秋风。",
	"#dcfengying2": "西风落，西风落，宫墙不堪破。",
	"#dongguiren:die": "陛下乃大汉皇帝，不可言乞……",
	"#dcshouze": "白绫加之我颈，其罪何患无辞。",
};

export const characterTitle = {
	dongguiren: "衣雪宫柳",
};

export const characterIntro = {
	dongguiren: "董贵人（？—200年），父董承，汉献帝刘协妃嫔之一。董贵人父亲被曹操所杀，自己也受牵连。董贵人虽有身孕，汉献帝数次为她向曹操求情，仍被杀。",
};

export const rank = "c";

export const rarity = "rare";
