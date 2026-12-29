import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_wangjing: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbzujin", "mbjiejian"],
	},
};

export const skill = {
	//王经
	mbzujin: {
		audio: 3,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (!player.countCards("hse", card => get.type(card) == "basic")) {
				return false;
			}
			if (player.isDamaged()) {
				if (event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event) && !player.getStorage("mbzujin").includes("shan")) {
					return true;
				}
				if (event.filterCard(get.autoViewAs({ name: "wuxie" }, "unsure"), player, event) && !player.getStorage("mbzujin").includes("wuxie")) {
					return true;
				}
			}
			if (!player.isDamaged() || !player.isMinHp()) {
				if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event) && !player.getStorage("mbzujin").includes("sha")) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				if (player.isDamaged()) {
					if (event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event) && !player.getStorage("mbzujin").includes("shan")) {
						list.push(["基本", "", "shan"]);
					}
					if (event.filterCard(get.autoViewAs({ name: "wuxie" }, "unsure"), player, event) && !player.getStorage("mbzujin").includes("wuxie")) {
						list.push(["锦囊", "", "wuxie"]);
					}
				}
				if (!player.isDamaged() || (!player.isMinHp() && !player.getStorage("mbzujin").includes("sha"))) {
					if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) {
						list.push(["基本", "", "sha"]);
					}
				}
				return ui.create.dialog("阻进", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				var player = _status.event.player;
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "mbzujin",
					filterCard: card => get.type(card) == "basic",
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					logAudio(event, player) {
						return "mbzujin" + (["sha", "shan", "wuxie"].indexOf(event.card.name) + 1) + ".mp3";
					},
					position: "hse",
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event, trigger, player) {
						if (!player.getStorage("mbzujin").length) {
							player.when({ global: "phaseEnd" }).step(async () => {
								player.removeStorage("mbzujin", true);
							});
						}
						player.markAuto("mbzujin", [event.result.card.name]);
					},
				};
			},
			prompt(links, player) {
				return "将一张基本牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			if (!player.countCards("she", card => get.type(card) == "basic")) {
				return false;
			}
			if (player.getStorage("mbzujin").includes(name)) {
				return false;
			}
			if (["shan", "wuxie"].includes(name)) {
				return player.isDamaged();
			}
			if (name == "sha") {
				return !player.isDamaged() || !player.isMinHp();
			}
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				if (!player.countCards("hse", card => get.type(card) == "basic")) {
					return false;
				}
				if (tag == "respondSha") {
					return (!player.isDamaged() || !player.isMinHp()) && !player.getStorage("mbzujin").includes("sha");
				}
				return player.isDamaged() && !player.getStorage("mbzujin").includes("shan");
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: { backup: {} },
	},
	mbjiejian: {
		audio: 3,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("h");
		},
		async cost(event, trigger, player) {
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			const give_map = {};
			let used = [];
			do {
				const result = await player
					.chooseCardTarget({
						filterCard(card) {
							return get.itemtype(card) == "card" && !card.hasGaintag("mbjiejian_tag");
						},
						filterTarget: lib.filter.notMe,
						selectCard: [1, Infinity],
						prompt: used.length ? "是否继续分配手牌？" : get.prompt(event.skill),
						prompt2: "将任意张手牌交给一名其他角色",
						allowChooseAll: true,
						ai1(card) {
							if (!ui.selected.cards.length) {
								return 8 - get.value(card);
							}
							return 0;
						},
						ai2(target) {
							let player = _status.event.player,
								card = ui.selected.cards[0];
							let val = get.value(card),
								att = get.attitude(player, target);
							if (val <= 4) {
								if (get.event().used.includes(target)) {
									return 0;
								}
								return 1 / target.getUseValue(card);
							}
							return att * (target.getUseValue(card) + 4);
						},
					})
					.set("used", used)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const id = result.targets[0].playerid,
						map = give_map;
					if (!map[id]) {
						map[id] = [];
					}
					map[id].addArray(result.cards);
					player.addGaintag(result.cards, "mbjiejian_tag");
					used.addArray(result.targets);
				}
				break;
			} while (player.countCards("h"));
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			const list = [],
				targets = [];
			for (const i in give_map) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
				player.line(source, "green");
				if (player !== source && (get.mode() !== "identity" || player.identity !== "nei")) {
					player.addExpose(0.2);
				}
				targets.push(source);
				list.push([source, give_map[i]]);
			}
			event.result = {
				bool: list.length > 0,
				targets: targets,
				cost_data: list,
			};
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			const list = event.cost_data;
			await game
				.loseAsync({
					gain_list: list,
					player: player,
					cards: list.map(i => i[1]).flat(),
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
			for (let target of event.targets) {
				let num = target.hp - target.countMark("mbjiejian_mark");
				target.addMark("mbjiejian_mark", num, false);
			}
		},
		group: ["mbjiejian_liuli", "mbjiejian_remove"],
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			liuli: {
				audio: "mbjiejian2.mp3",
				trigger: { global: "useCardToTarget" },
				filter(event, player) {
					if (event.player == player || get.type(event.card) == "equip") {
						return false;
					}
					if (!event.targets || event.targets.length != 1) {
						return false;
					}
					if (!event.targets[0].hasMark("mbjiejian_mark")) {
						return false;
					}
					return !player.getStorage("mbjiejian_used").includes(event.target);
				},
				prompt2(event, player) {
					return `将${get.translation(event.card)}转移给自己`;
				},
				check(event, player) {
					const target = event.targets[0];
					const card = event.card;
					const source = event.player;
					const eff1 = get.effect(target, card, source, player);
					if (eff1 > 0) {
						return false;
					}
					const eff2 = get.effect(player, card, source, player) + get.effect(player, { name: "draw" }, player, player);
					if (eff2 >= eff1) {
						return true;
					}
					// 照搬【镇卫】
					let save = false;
					if (get.attitude(player, target) > 2) {
						if (card.name == "sha") {
							if (player.hasShan() || player.getEquip(2) || target.hp == 1 || player.hp > target.hp + 1) {
								if (!target.hasShan() || target.countCards("h") < player.countCards("h")) {
									save = true;
								}
							}
						} else if (card.name == "juedou" && target.hp == 1) {
							save = true;
						} else if (card.name == "shunshou" && get.attitude(player, source) < 0 && get.attitude(source, target) < 0) {
							save = true;
						}
					}
					return save;
				},
				logTarget: "target",
				async content(event, trigger, player) {
					player.addTempSkill("mbjiejian_used");
					player.markAuto("mbjiejian_used", event.targets);
					const evt = trigger.getParent();
					evt.triggeredTargets2.removeArray(event.targets);
					evt.targets.removeArray(event.targets);
					if (lib.filter.targetEnabled2(trigger.card, trigger.player, player)) {
						evt.targets.push(player);
					}
					await player.draw();
				},
			},
			remove: {
				audio: "mbjiejian3.mp3",
				trigger: { global: "phaseEnd" },
				forced: true,
				filter(event, player) {
					return event.player.hasMark("mbjiejian_mark");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0],
						num = target.countMark("mbjiejian_mark");
					target.removeMark("mbjiejian_mark", num, false);
					if (target.hp >= num) {
						await player.draw(2);
					}
				},
			},
			mark: { intro: { content: "获得“节谏”时的体力值：$" } },
		},
	},
};

export const translate = {
	mb_wangjing: "王经",
	mbzujin: "阻进",
	mbzujin_info: "每回合每种牌名限一次，若你未受伤或体力值不为最低，你可将一张基本牌当作【杀】使用或打出；若你已受伤，你可将一张基本牌当作【闪】或【无懈可击】使用或打出。",
	mbjiejian: "节谏",
	mbjiejian_info: "准备阶段，你可将任意张手牌交给一名其他角色，并令这些角色获得“节谏”标记。每回合每名角色限一次，“节谏”角色成为一张非你使用的非装备牌的唯一目标时，你可将此牌转移给你，然后摸一张牌。“节谏”角色的回合结束时，移去其“节谏”标记，若其体力值不小于X（X为你交给其牌时其的体力值），你摸两张牌。",
	mbjiejian_tag: "已分配",
	"#mbzujin1": "蜀军远来必疲，今当先发以制。",
	"#mbzujin2": "错估军情，今唯退守敌道矣。",
	"#mbzujin3": "静守待援，不可中诱敌之计。",
	"#mbjiejian1": "昔鲁昭公败走失国，陛下因而更宜深虑。",
	"#mbjiejian2": "今权在其门，为日已久，陛下何以违抗。",
	"#mbjiejian3": "陛下何急一时，今当忍而待机啊。",
	"#mb_wangjing:die": "有母此言，今死之无悔……",
};

export const characterTitle = {
	mb_wangjing: "青云孤竹",
};

export const characterIntro = {
	mb_wangjing: "王经（？—260年），字彦纬，冀州清河郡人，三国时代曹魏大臣。《三国志》无传。王经为农民出身，因得到同乡崔林的赏识，被提拔任官。其母说他太快出头会不吉利，但他平步青云，历任江夏太守、雍州刺史。正元二年（255年），蜀将姜维攻入陇西郡时，他率军出狄道城迎击蜀军，却被击败。被包围在城中，陷入穷途末路的境况。幸亏得到大将陈泰和邓艾的援助，合力击破姜维，才脱险。此后，他被朝廷召回。不久迁司隶校尉、尚书。甘露五年（260年），魏帝曹髦召见王沈、王经、王业，提出进讨司马昭的计划。王经进谏，但曹髦不听；王沈、王业向司马昭告密，王经不从。司马昭弑君后，王经因未向司马昭告急，而和其母一同被逮捕并被处死。",
};

export const rank = "bp";

export const rarity = "rare";
