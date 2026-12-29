import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_le_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["oltuoquan", "olxianglv", "olanle", "oldianzan"],
	},
};

export const skill = {
	//乐刘禅 ————蜀十头
	oltuoquan: {
		audio: 2,
		init(player, skill) {
			player.setStorage(skill, get.info(skill).fuchens.slice(0), true);
		},
		onremove(player, skill) {
			player.setStorage(skill, null);
			player.setStorage(`${skill}_current`, null);
			game.broadcastAll(
				(player, names) => {
					if (Array.isArray(player.tempname)) {
						player.tempname.removeArray(names);
					}
				},
				player,
				player.getStorage(`${skill}_current2`)
			);
			player.setStorage(`${skill}_current2`, null);
		},
		mark: true,
		intro: {
			mark(dialog, storage, player) {
				dialog.addText(`剩余辅臣（蒋琬费祎${player._gainJiangFei ? "已" : "未"}出阵）`);
				dialog.addSmall([storage, "character"]);
				if (player.storage.oltuoquan_current2?.length && player.isIn()) {
					dialog.addText(`当前辅臣${player.getStorage("oltuoquan_current").length ? "" : "（已败阵）"}`);
					dialog.addSmall([player.storage.oltuoquan_current2, "character"]);
				}
			},
		},
		fuchens: ["guanyu", "zhangfei", "zhaoyun", "re_huangzhong", "jiangwei", "ol_weiyan", "ol_zhangyì", "xin_masu"],
		trigger: {
			player: ["enterGame", "phaseZhunbeiBegin"],
			global: "phaseBefore",
		},
		filter(event, player) {
			if (event.name == "phaseZhunbei") {
				return player.getStorage("oltuoquan").length || player.additionalSkills["oltuoquan"]?.length;
			}
			if (
				!game.hasPlayer(current => {
					if (get.mode() == "doudizhu") {
						return current.identity == "fan";
					}
					return current != player;
				})
			) {
				return false;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = { bool: true };
			if (trigger.name != "phaseZhunbei") {
				event.result.targets = game
					.filterPlayer(current => {
						if (get.mode() == "doudizhu") {
							return current.identity == "fan";
						}
						return current != player;
					})
					.sortBySeat();
			} else if (player.getStorage(event.skill).length == 1) {
				event.result.cost_data = true;
			}
		},
		logAudio(_1, _2, _3, _4, costResult) {
			if (costResult.cost_data === true) {
				return "shoucheng1.mp3";
			}
			return 2;
		},
		async content(event, trigger, player) {
			if (trigger.name != "phaseZhunbei") {
				const func = async target => {
					if (!target.hasSkill("oldianzan", null, null, false)) {
						await target.addSkills("oldianzan");
					}
					target.markAuto("oldianzan", player);
				};
				await game.doAsyncInOrder(event.targets, func);
				return;
			}
			const nows = player.getStorage(`${event.name}_current2`);
			if (nows.length) {
				player.setStorage(`${event.name}_current2`, null);
				await player.addAdditionalSkills(event.name, []);
				game.broadcastAll(
					(player, names) => {
						player.tempname.removeArray(names);
					},
					player,
					nows
				);
			}
			if (!player.getStorage(event.name).length && !player._gainJiangFei) {
				player._gainJiangFei = true;
				const jiangfei = Math.random() > 0.99 ? ["jiangfei"] : ["ol_jiangwan", "ol_feiyi"];
				player.markAuto(event.name, jiangfei);
			}
			const names = player.getStorage(event.name).randomGets(4);
			if (!names.length) {
				player.unmarkSkill(event.name);
				return;
			}
			const result = await player
				.chooseButton(["托权", [names, "character"]], Math.min(2, names.length), true)
				.set("ai", () => Math.random())
				.forResult();
			if (result?.bool && result.links?.length) {
				const fuchens = result.links;
				const skills = fuchens.reduce((arr, name) => {
					const skills = get.character(name, 3).filter(skill => {
						const info = get.info(skill);
						return info && !info.charlotte && !info.limited && !info.juexingji;
					});
					arr.addArray(skills);
					return arr;
				}, []);
				await player.addAdditionalSkills(event.name, skills);
				game.broadcastAll(
					(player, names) => {
						player.tempname.addArray(names);
					},
					player,
					fuchens
				);
				player.setStorage(`${event.name}_current`, [...fuchens]);
				player.setStorage(`${event.name}_current2`, [...fuchens]);
				const next = game.createEvent("gainFuchen", false);
				next.player = player;
				next.fuchens = fuchens;
				next.setContent("emptyEvent");
				await next;
			}
		},
	},
	oldianzan: {
		clickableFilter(player) {
			const targets = player.getStorage("oldianzan");
			return targets.some(target => target?.isIn());
		},
		init(player, skill) {
			if (get.nameList(player).some(name => get.character(name)?.skills?.includes(skill))) {
				player.markAuto(skill, player);
			}
			if (!_status._click_throwFlower) {
				game.broadcastAll(() => {
					_status._click_throwFlower = function () {
						const target = this,
							player = game.me;
						if (!player?._click_throwFlower?.includes(target)) {
							return;
						}
						player._click_throwFlower = [];
						if (game.online) {
							game.requestSkillData("oldianzan", "throwEmotion", 5000, target);
						} else {
							player.throwEmotion(target, ["flower", "wine", "egg", "shoe"].randomGet());
						}
					};
					game.countPlayer2(current => {
						current.addEventListener("click", _status._click_throwFlower);
					}, true);
				});
			}
		},
		sync: {
			throwEmotion(player, target) {
				player.throwEmotion(target, ["flower", "wine", "egg", "shoe"].randomGet());
				return;
			},
		},
		clickable(player) {
			if (player.isUnderControl(true)) {
				const targets = player.getStorage("oldianzan").filter(current => current?.isIn());
				if (targets.length === 1) {
					player.throwEmotion(targets[0], ["flower", "wine", "egg", "shoe"].randomGet());
				} else {
					player._click_throwFlower = targets;
				}
			}
		},
		onremove: true,
	},
	olxianglv: {
		audio: 2,
		trigger: {
			player: ["enterGame", "gainFuchen"],
			global: "phaseBefore",
		},
		filter(event, player) {
			if (event.name == "gainFuchen") {
				return event.fuchens?.length && player.hasExpansions("olxianglv");
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "gainFuchen") {
				const cards = player.getExpansions(event.name).randomGets(trigger.fuchens.length);
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
				return;
			}
			const cards = [];
			while (true) {
				const card = get.cardPile2(card => get.type(card) == "basic" && cards.every(cardx => cardx.name != card.name));
				if (card) {
					cards.add(card);
				} else {
					break;
				}
			}
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add(event.name);
			await next;
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: { combo: "oltuoquan" },
	},
	olanle: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.getStorage("oltuoquan_current").length > 0;
		},
		init(player, skill) {
			if (!player.getStorage("oltuoquan_current").length) {
				player.addAdditionalSkill(skill, "xiangle");
			}
			player.addSkill("olanle_viewas");
		},
		onremove(player, skill) {
			player.removeAdditionalSkill(skill);
			player.removeSkill("olanle_viewas");
		},
		forced: true,
		async content(event, trigger, player) {
			const removes = [...player.getStorage("oltuoquan_current")];
			player.unmarkAuto("oltuoquan", removes);
			player.unmarkAuto("oltuoquan_current", removes);
			const next = game.createEvent("removeFuchen", false);
			next.player = player;
			next.fuchens = removes;
			next.setContent("emptyEvent");
			await next;
			const targets = [player];
			if (_status.currentPhase?.isIn()) {
				targets.push(_status.currentPhase);
			}
			await game.asyncDraw(targets);
		},
		derivation: "xiangle",
		subSkill: {
			viewas: {
				trigger: { player: ["gainFuchen", "removeFuchen"] },
				charlotte: true,
				firstDo: true,
				async cost(event, trigger, player) {
					const bool = player.getStorage("oltuoquan_current").length === 0;
					if (bool) {
						player.addAdditionalSkill("olanle", "xiangle");
					} else {
						player.removeAdditionalSkill("olanle");
					}
				},
			},
		},
	},
};

export const translate = {
	ol_le_liushan: "OL乐刘禅",
	ol_le_liushan_prefix: "OL乐",
	oltuoquan: "托权",
	oltuoquan_info: `锁定技，游戏开始时，你令所有其他角色获得${get.poptip("oldianzan")}。准备阶段，你沉迷享乐，失去因此技能获得的技能，然后从“${get.poptip({
		id: "tuoquan_fuchen",
		name: "季汉辅臣",
		type: "character",
		info: "初始为关羽、张飞、赵云、黄忠、姜维、魏延、马谡、张翼。全部移去后获得蒋琬、费祎。",
	})}”中选择两位上阵，获得这些武将牌上的所有技能（觉醒技、限定技除外）。`,
	oltuoquan_info_doudizhu: `锁定技，游戏开始时，你令所有农民获得${get.poptip("oldianzan")}。准备阶段，你沉迷享乐，失去因此技能获得的技能，然后从“${get.poptip({
		id: "tuoquan_fuchen",
		name: "季汉辅臣",
		type: "character",
		info: "初始为关羽、张飞、赵云、黄忠、姜维、魏延、马谡、张翼。全部移去后获得蒋琬、费祎。",
	})}”中选择两位上阵，获得这些武将牌上的所有技能（觉醒技、限定技除外）。`,
	oldianzan: "点赞",
	oldianzan_info: "点击此技能为刘禅助力。",
	olxianglv: "相旅",
	olxianglv_info: `锁定技，游戏开始时，你将牌堆中不同牌名的基本牌各一张置于武将牌上。你每上阵一名“${get.poptip("tuoquan_fuchen")}”，随机获得其中一张基本牌。`,
	olanle: "安乐",
	olanle_info: `锁定技，你受到伤害后，移去上阵的“${get.poptip("tuoquan_fuchen")}”，然后与当前回合角色各摸一张牌。若你没有上阵的“${get.poptip("tuoquan_fuchen")}”，你视为拥有${get.poptip("xiangle")}。`,
	"#oltuoquan1": "卿等既尽进忠言，自行斟酌损益便是。",
	"#oltuoquan2": "相父羽扇纶巾在侧，朕如磐石高枕无忧。",
	"#olxianglv1": "相父北伐时植柏于此，今枝繁叶茂恰可蔽日。",
	"#olxianglv2": "朕问垂拱而治，诸卿自决便可。",
	"#olanle1": "耳有丝竹之乐，心无案牍之劳，此真乐事。",
	"#olanle2": "烦恼皆自忧，心宽体自胖，朕深谙此道。",
	"#ol_le_liushan:die": "此间乐，不…思蜀……",
};

export const dynamicTranslate = {
	oldianzan(player) {
		const targets = player.getStorage("oldianzan").filter(target => target?.isIn());
		let str = "刘禅";
		if (targets?.length) {
			str = targets.map(target => get.rawName(target.name)).join("、");
			if (targets.length > 1) {
				str += "中的一人";
			}
		}
		return `点击此技能为${str}助力。`;
	},
};

export const rank = "am";

export const rarity = "epic";
