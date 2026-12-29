import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		names: "皇甫|嵩",
		skills: ["jsrgguanhuo", "jsrg_new_juxia"],
	},
};

export const skill = {
	//皇甫嵩
	jsrgguanhuo: {
		audio: 2,
		enable: "phaseUse",
		viewAs: {
			name: "huogong",
			isCard: true,
			storage: { jsrgguanhuo: true },
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("jsrgguanhuo_effect");
		},
		filterCard: () => false,
		selectCard: -1,
		prompt: "视为使用一张【火攻】",
		ai: {
			order(item, player) {
				return get.order({ name: "huogong" }) + 0.01;
			},
			effect: {
				player(card, player) {
					if (
						_status.event.getParent().skill == "jsrgguanhuo" &&
						player.getHistory("useSkill", evt => {
							return evt.skill == "jsrgguanhuo" && evt.event.getParent("phaseUse") === _status.event.getParent("phaseUse");
						}).length == 1
					) {
						return "zeroplayertarget";
					}
					if (
						_status.event.type == "phase" &&
						_status.event.skill == "jsrgguanhuo" &&
						player.getHistory("useSkill", evt => {
							return evt.skill == "jsrgguanhuo" && evt.event.getParent("phaseUse") === _status.event.getParent("phaseUse");
						}).length > 1 &&
						player.countCards("h") <= 3
					) {
						return [0, 0];
					}
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.card?.storage?.jsrgguanhuo && !game.hasPlayer2(current => current.hasHistory("damage", evt => evt.card == event.card));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const count = player.getHistory("useSkill", evt => {
						return evt.skill == "jsrgguanhuo" && evt.event.getParent("phaseUse") === trigger.getParent("phaseUse");
					}).length;
					if (count == 1) {
						player.addTempSkill("jsrgguanhuo_ex", "phaseUseAfter");
						player.addMark("jsrgguanhuo_ex", 1, false);
						trigger.targets.forEach(i => i.removeSkill("huogong2"));
					} else {
						await player.removeSkills("jsrgguanhuo");
					}
				},
			},
			ex: {
				charlotte: true,
				onremove: true,
				intro: { content: "你使用【火攻】造成的伤害+#" },
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.card?.name == "huogong" && event.getParent().type == "card";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark("jsrgguanhuo_ex");
				},
			},
		},
	},
	jsrgjuxia: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		countSkill(player) {
			return player.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (!info || info.charlotte) {
					return false;
				}
				return true;
			}).length;
		},
		filter(event, player) {
			return event.player != player && lib.skill.jsrgjuxia.countSkill(event.player) > lib.skill.jsrgjuxia.countSkill(player);
		},
		async cost(event, trigger, player) {
			const goon = get.effect(player, trigger.card, trigger.player, trigger.player) < 2 * get.effect(player, { name: "draw" }, player, trigger.player);
			if (goon && !event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			event.result = await trigger.player
				.chooseBool(`是否对${get.translation(player)}发动【居下】？`, `令${get.translation(trigger.card)}对其无效，然后其摸两张牌`)
				.set("ai", () => {
					return _status.event.goon;
				})
				.set("goon", goon)
				.forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			trigger.player.logSkill(event.name, player);
			trigger.excluded.add(player);
			await player.draw(2);
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (lib.skill.jsrgjuxia.countSkill(target) >= lib.skill.jsrgjuxia.countSkill(player)) {
						return;
					}
					if (card && (card.cards || card.isCard) && get.attitude(target, player) > 0 && (!target.storage.counttrigger || !target.storage.counttrigger.jsrgjuxia)) {
						return [0, 0.5, 0, 0.5];
					}
				},
			},
		},
	},
	jsrg_new_juxia: {
		audio: "jsrgjuxia",
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return event.player != player && lib.skill.jsrgjuxia.countSkill(event.player) > lib.skill.jsrgjuxia.countSkill(player);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw(2);
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (lib.skill.jsrgjuxia.countSkill(target) >= lib.skill.jsrgjuxia.countSkill(player)) {
						return;
					}
					if (card && (card.cards || card.isCard) && (!target.storage.counttrigger || !target.storage.counttrigger.jsrg_new_juxia)) {
						return [1, 1];
					}
				},
			},
		},
	},
	//许劭
	jsrgyingmen: {
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseBegin"],
		},
		forced: true,
		filter(event, player, name) {
			if (player.getStorage("jsrgyingmen").length >= 4) {
				return false;
			}
			if (name == "phaseBefore") {
				return game.phaseNumber == 0;
			}
			return event.name != "phase" || event.player == player;
		},
		update(player) {
			let id = player.playerid;
			let characters = player.getStorage("jsrgyingmen");
			let skillName = "jsrgpingjian_" + id;
			let skillsx = [],
				skillsx2 = [];
			let map = {};
			let skillsy = lib.skill[skillName] ? lib.skill[skillName].group : [];
			for (let name of characters) {
				let skills = lib.character[name][3].slice();
				skills = skills.filter(skill => {
					let list = get.skillCategoriesOf(skill, player);
					list.removeArray(["锁定技", "Charlotte"]);
					if (list.length) {
						return false;
					}
					let info = get.info(skill);
					return info && (!info.unique || info.gainable);
				});
				game.expandSkills(skills);
				for (let i = 0; i < skills.length; i++) {
					let skill = skills[i];
					let info = get.info(skill);
					if (info.silent || info.charlotte) {
						continue;
					}
					if (!info.forced && !info.frequent && (!info.mod || (info.charlotte && info.mod))) {
						continue;
					}
					let infox = get.copy(info);
					let newname = skill + "_" + id;
					map[newname] = infox;
					if (info.audio) {
						infox.audio = typeof info.audio != "number" ? info.audio : skill;
					}
					// if(infox.group) delete infox.group;
					if (infox.frequent) {
						delete infox.frequent;
					}
					if (infox.forceDie) {
						delete infox.forceDie;
					}
					let popup = infox.popup;
					if (infox.forced && infox.direct) {
						delete infox.direct;
						infox.popup = false;
					}
					if (infox.forced && !infox.prompt2) {
						let skillx = skill;
						while (true) {
							let prompt2 = lib.translate[skillx + "_info"];
							if (prompt2 && prompt2.length) {
								infox.prompt2 = prompt2;
								break;
							}
							let ind = skillx.lastIndexOf("_");
							if (ind == -1) {
								break;
							}
							skillx = skillx.slice(0, ind);
						}
					}
					if (popup != false && !infox.silent) {
						infox.forced = false;
					}
					if (!infox.charlotte && infox.mod) {
						delete infox.mod;
					}
					skillsx2.add(skill);
					skills[i] = newname;
				}
				if (skills.length) {
					skillsx.addArray(skills);
				}
			}
			let skillsRemoving = skillsy.removeArray(skillsx);
			player.removeSkill(skillsRemoving);
			game.broadcastAll(
				function (name, skillsx, skillsx2, id, map) {
					for (let i in map) {
						lib.skill[i] = map[i];
					}
					lib.skill[name] = {
						unique: true,
						group: skillsx,
					};
					lib.translate[name] = "评鉴";
					for (let i of skillsx2) {
						lib.translate[i + "_" + id] = lib.translate[i];
						lib.translate[i + "_" + id + "_info"] = lib.translate[i + "_info"];
					}
				},
				skillName,
				skillsx,
				skillsx2,
				id,
				map
			);
			player.addSkill(skillName);
			player.addSkill("jsrgpingjian_blocker");
			player.addSkillTrigger(skillName);
		},
		bannedList: ["zishu", "weishu", "xinfu_zhanji", "kyouko_rongzhu"],
		async content(event, trigger, player) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			let num = player.getStorage("jsrgyingmen").length;
			let list = [];
			_status.characterlist.randomSort();
			for (let i = 0; i < _status.characterlist.length; i++) {
				let name = _status.characterlist[i];
				let skills = lib.character[name][3].slice();
				if (
					skills.some(skill => {
						return lib.skill.jsrgyingmen.bannedList.includes(skill);
					})
				) {
					continue;
				}
				list.push(name);
				_status.characterlist.remove(name);
				if (list.length >= 4 - num) {
					break;
				}
			}
			if (list.length) {
				player.markAuto("jsrgyingmen", list);
				if (player.hasSkill("jsrgpingjian", null, false, false)) {
					lib.skill.jsrgyingmen.update(player);
				}
				game.log(player, "将", "#g" + get.translation(list), "置为", "#y访客");
				game.broadcastAll(
					function (player, list) {
						let cards = [];
						for (let i = 0; i < list.length; i++) {
							let cardname = "huashen_card_" + list[i];
							lib.card[cardname] = {
								fullimage: true,
								image: "character:" + list[i],
							};
							lib.translate[cardname] = get.rawName2(list[i]);
							cards.push(game.createCard(cardname, "", ""));
						}
						player.$draw(cards, "nobroadcast");
					},
					player,
					list
				);
			}
		},
		ai: {
			combo: "jsrgpingjian",
		},
		marktext: "客",
		intro: {
			name: "访客(盈门/评鉴)",
			mark(dialog, storage, player) {
				dialog.addText("剩余“访客”");
				if (storage) {
					dialog.addSmall([storage, "character"]);
				} else {
					dialog.addText("无");
				}
			},
		},
	},
	jsrgpingjian: {
		trigger: { player: ["logSkill", "useSkillAfter"] },
		forced: true,
		locked: false,
		onremove(player) {
			player.removeSkill("jsrgpingjian_" + player.playerid);
		},
		filter(event, player) {
			let skill = event.skill,
				name = event.event ? event.event.name : "";
			let visitors = player.getStorage("jsrgyingmen");
			for (let visitor of visitors) {
				let skills = lib.character[visitor][3].slice();
				game.expandSkills(skills);
				let info = get.info(skill);
				if (info && (info.charlotte || info.silent)) {
					continue;
				}
				if (
					skills.some(skillx => {
						return skill.indexOf(skillx) == 0 || name.indexOf(skillx + "_" + player.playerid) == 0;
					})
				) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			let result;
			let current;
			let skill = trigger.skill,
				name = trigger.event ? trigger.event.name : "";
			let visitors = player.getStorage("jsrgyingmen");
			for (let visitor of visitors) {
				let skills = lib.character[visitor][3].slice();
				game.expandSkills(skills);
				let info = get.info(skill);
				if (info && info.charlotte) {
					continue;
				}
				if (
					skills.some(skillx => {
						return skill.indexOf(skillx) == 0 || name.indexOf(skillx + "_" + player.playerid) == 0;
					})
				) {
					current = visitor;
					break;
				}
			}
			event.current = current;
			result = await player
				.chooseButton(['###评鉴：移去一名访客###<div class="text center">若移去的访客为' + get.translation(current) + "，则你摸一张牌</div>", [player.getStorage("jsrgyingmen"), "character"]], true)
				.set("ai", button => {
					if (button.link == _status.event.toremove) {
						return 1;
					}
					return Math.random();
				})
				.set(
					"toremove",
					(function () {
						let list = player.getStorage("jsrgyingmen");
						let rand = Math.random();
						if (rand < 0.33) {
							return list[0];
						}
						if (rand < 0.66) {
							return current;
						}
						return list.randomGet();
					})()
				)
				.forResult();
			if (result.bool) {
				let visitor = result.links[0];
				game.log(player, "从", "#y访客", "中移去了", "#g" + get.translation(visitor));
				player.popup(visitor);
				player.unmarkAuto("jsrgyingmen", [visitor]);
				_status.characterlist.add(visitor);
				if (visitor == event.current) {
					await player.draw();
				}
				lib.skill.jsrgyingmen.update(player);
			}
		},
		subSkill: {
			blocker: {
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
				},
				charlotte: true,
				locked: true,
				skillBlocker(skill, player) {
					if (skill != "jsrgpingjian_" + player.playerid) {
						return false;
					}
					if (player._jsrgpingjian_blockerChecking) {
						return;
					}
					player._jsrgpingjian_blockerChecking = true;
					let own = player.hasSkill("jsrgpingjian");
					delete player._jsrgpingjian_blockerChecking;
					return !own;
				},
			},
		},
	},
};

export const translate = {
	jsrg_huangfusong: "起皇甫嵩",
	jsrg_huangfusong_prefix: "起",
	jsrgguanhuo: "观火",
	jsrgguanhuo_info: "出牌阶段，你可以视为使用一张【火攻】。你以此法使用的未造成过伤害的【火攻】结算结束后，若你此阶段发动此技能的次数：为1，则你于此阶段使用【火攻】造成的伤害+1；不为1，你失去此技能。",
	jsrgjuxia: "居下",
	jsrgjuxia_info: "每回合限一次。当其他角色使用牌指定你为目标后，若其技能数多于你，其可以令此牌对你无效，然后令你摸两张牌。",
	jsrg_new_juxia: "居下",
	jsrg_new_juxia_info: "每回合限一次。当其他角色使用牌指定你为目标后，若其技能数多于你，你可摸两张牌。",
	jsrgyingmen: "盈门",
	jsrgyingmen_info: "锁定技。①游戏开始时，你将武将牌堆中随机四张武将牌置于你的武将牌上，称为“访客”。②回合开始时，若你的“访客”数小于4，你随机从武将牌堆中将“访客”补至四张。",
	jsrgpingjian: "评鉴",
	jsrgpingjian_info: "你可以于满足你“访客”上的一个无技能标签或仅有锁定技标签的技能条件的时机发动此技能，然后你选择移去一张“访客”。若移去的是本次发动技能的“访客”，你摸一张牌。",
	"#jsrgguanhuo1": "四面合围，纵火惊之，此战必剿黄巾残党！",
	"#jsrgguanhuo2": "兵有奇变，不在众寡，当以计胜之！",
	"#jsrgjuxia1": "昔与明公俱为鸿鹄，不意明公今为凤皇耳！",
	"#jsrgjuxia2": "天下事在公，义真何敢多言。",
	"#jsrg_huangfusong:die": "一生为国纵横沙场，奈何宦海沉浮。",
};

export const characterTitle = {
	jsrg_huangfusong: "安危定倾",
};

export const rank = "d";

export const rarity = "junk";
