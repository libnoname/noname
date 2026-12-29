import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["sm_tuanlian", "sm_jingji", "sm_kuangchi"],
	},
};

export const skill = {
	//SM神马超
	sm_tuanlian: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "damageEnd"],
			source: "damageSource",
		},
		filter(event, player, name) {
			if (event.name === "damage") {
				const key = name === "damageSource" ? "sourceDamage" : "damage";
				return player.getHistory(key, evt => evt.num > 0).indexOf(event) === 0;
				/*return (
					game
						.getGlobalHistory("everything", evt => {
							if (evt.name !== "damage") {
								return false;
							}
							if (name === "damageEnd" && evt.player === evt.source) {
								return false;
							}
							return evt.player === player || evt.source === player;
						})
						.indexOf(event) === 0
				);*/
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const info = get.info(event.name);
			const characters = info.getCharacters(trigger.name === "damage" ? 1 : 5);
			info.addVisitors(characters, player);
			const next = game.createEvent("addPrettyDerby", false);
			next.player = player;
			next.characters = characters;
			next.setContent("emptyEvent");
			await next;
		},
		onremove(player, skill) {
			get.info(skill).removeVisitors(player.getStorage(skill), player);
		},
		getCharacters(num) {
			if (!_status.characterlist) {
				game.initCharacterList();
			}
			const list = _status.characterlist.filter(name => {
				const title = get.characterTitle(name);
				if (title.includes("马")) {
					return true;
				}
				const surnames = get.characterSurname(name).map(list => list.join(""));
				return surnames.length && surnames.some(surname => surname.includes("马"));
			});
			if (!list.length) {
				return [];
			}
			return list.randomGets(Math.min(list.length, num));
		},
		getSkills(characters, player) {
			if (!player.hasSkill("sm_jingji")) {
				return [];
			}
			const list = [];
			for (const name of characters) {
				const { skills } = get.character(name);
				if (Array.isArray(skills) && skills.length) {
					list.add(skills[0]);
				}
			}
			return list;
		},
		addVisitors(characters, player) {
			_status.characterlist.removeArray(characters);
			game.log(player, "将", `#y${get.translation(characters)}`, "加入了", "#g“赛马”");
			game.broadcastAll(
				(player, characters) => {
					player.tempname.addArray(characters);
					player.$draw(
						characters.map(name => {
							const cardname = `huashen_card_${name}`;
							lib.card[cardname] = {
								fullimage: true,
								image: `character:${name}`,
							};
							lib.translate[cardname] = get.rawName2(name);
							return game.createCard(cardname, " ", " ");
						}),
						"nobroadcast"
					);
				},
				player,
				characters
			);
			player.markAuto("sm_tuanlian", characters);
		},
		removeVisitors(characters, player) {
			if (Array.isArray(player.tempname)) {
				game.broadcastAll((player, characters) => player.tempname.removeArray(characters), player, characters);
			}
			player.unmarkAuto("sm_tuanlian", characters);
			_status.characterlist.addArray(characters);
		},
		marktext: "马",
		intro: {
			name: "赛马",
			mark(dialog, storage, player) {
				if (!storage || !storage.length) {
					return "当前没有“赛马”";
				}
				dialog.addSmall([storage, "character"]);
				const skills = lib.skill.sm_tuanlian.getSkills(storage, player);
				if (skills.length) {
					dialog.addText(`<li>当前可用技能：${get.translation(skills)}`, false);
				}
			},
		},
		ai: {
			combo: "sm_jingji",
		},
	},
	sm_jingji: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (!player.getStorage("sm_tuanlian").length) {
				return false;
			}
			const equip = get.autoViewAs({ name: "sm_prettyDerby", isCard: true });
			if (event.filterCard(equip, player, event)) {
				return true;
			}
			return get.inpileVCardList(info => {
				if (!["trick", "basic"].includes(info[0])) {
					return false;
				}
				const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
				return event.filterCard(card, player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["trick", "basic"].includes(info[0])) {
						return false;
					}
					const card = get.autoViewAs({ name: info[2], nature: info[3], isCard: true });
					return event.filterCard(card, player, event);
				});
				const equip = get.autoViewAs({ name: "sm_prettyDerby", isCard: true });
				if (event.filterCard(equip, player, event)) {
					list.add(["equip", "", "sm_prettyDerby"]);
				}
				const dialog = ui.create.dialog("竞激", [list, "vcard"], "hidden");
				return dialog;
			},
			check(button) {
				if (get.event().getParent().type !== "phase") {
					return 1;
				}
				const card = get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true });
				return get.player().getUseValue(card);
			},
			prompt(links, player) {
				return `移去一张“赛马”，然后视为使用${get.translation(links[0][3] || "")}${get.translation(links[0][2])}`;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					selectCard: -1,
					filterCard: () => false,
					popname: true,
					log: false,
					manualConfirm: true,
					async precontent(event, trigger, player) {
						const characters = player.getStorage("sm_tuanlian").slice(0);
						const result =
							characters.length > 1
								? await player.chooseButton(["竟激：移去一张“赛马”", [characters, "character"]], true).forResult()
								: {
										bool: true,
										links: characters,
									};
						if (result?.bool && result.links?.length) {
							player.logSkill("sm_jingji");
							get.info("sm_tuanlian").removeVisitors(result.links, player);
							game.log(player, "移去了", `#y${get.translation(result.links)}`);
							const next = game.createEvent("removePrettyDerby", false);
							next.player = player;
							next.characters = result.links;
							next.setContent("emptyEvent");
							await next;
						}
						const type = get.type(event.result.card);
						player
							.when({
								player: "useCard",
							})
							.filter(evt => evt.getParent() === event.getParent())
							.step(async (event, trigger, player) => {
								if (type === "basic") {
									trigger.baseDamage ??= 1;
									trigger.baseDamage++;
								}
								if (type === "trick") {
									await player.draw();
								}
							});
					},
				};
			},
		},
		hiddenCard(player, name) {
			if (!["trick", "basic"].includes(get.type(name))) {
				return false;
			}
			return player.getStorage("sm_tuanlian").length;
		},
		init(player, skill) {
			player.addSkill("sm_jingji_load");
		},
		onremove(player, skill) {
			const skills = get.info("sm_tuanlian").getSkills(player.getStorage("sm_tuanlian"), player);
			if (skills?.length) {
				player.removeInvisibleSkill(skills);
			}
			player.removeSkill("sm_jingji_load");
		},
		ai: {
			order: 2,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
				},
			},
			combo: "sm_tuanlian",
		},
		group: ["sm_jingji_remove", "sm_jingji_trigger"],
		subSkill: {
			remove: {
				audio: "sm_jingji",
				trigger: { player: ["useSkill", "logSkillBegin"] },
				forced: true,
				locked: false,
				filter(event, player) {
					const skill = get.sourceSkillFor(event);
					const name = "sm_tuanlian";
					if (!player.invisibleSkills.includes(skill)) {
						return false;
					}
					return get.info(name).getSkills(player.getStorage(name), player).includes(skill);
				},
				async content(event, trigger, player) {
					const name = "sm_tuanlian";
					const skill = get.sourceSkillFor(trigger);
					const info = get.info(name);
					const visitors = player.getStorage(name).filter(namex => get.character(namex).skills?.includes(skill));
					if (!visitors?.length) {
						return;
					}
					const result =
						visitors.length > 1
							? await player.chooseButton(["竟激：移去一张“赛马”", [visitors, "character"]], true).forResult()
							: {
									bool: true,
									links: visitors,
								};
					if (result?.bool && result.links?.length) {
						info.removeVisitors(result.links, player);
						game.log(player, "移去了", `#y${get.translation(result.links[0])}`);
						const next = game.createEvent("removePrettyDerby", false);
						next.player = player;
						next.characters = result.links;
						next.setContent("emptyEvent");
						await next;
					}
				},
			},
			trigger: {
				trigger: { player: "triggerInvisible" },
				forced: true,
				forceDie: true,
				popup: false,
				charlotte: true,
				priority: 10,
				filter(event, player, name, indexedData) {
					if (event.revealed) {
						return false;
					}
					const info = get.info(event.skill);
					if (info.charlotte) {
						return false;
					}
					const skills = lib.skill.sm_tuanlian.getSkills(player.getStorage("sm_tuanlian"), player);
					game.expandSkills(skills);
					if (!skills.includes(event.skill)) {
						return false;
					}
					return lib.filter.filterTrigger(event, player, name, event.skill, indexedData);
				},
				async content(evt, event, player) {
					const info = get.info(event.skill);
					if (info.slient) {
						return;
					}
					const trigger = evt._trigger;
					const check = info.check;
					let str;
					if (info.prompt) {
						str = info.prompt;
					} else {
						if (typeof info.logTarget === "string") {
							str = get.prompt(event.skill, trigger[info.logTarget], player);
						} else if (typeof info.logTarget === "function") {
							const logTarget = info.logTarget(trigger, player, trigger.triggername, trigger.indexedData);
							if (get.itemtype(logTarget)?.indexOf("player") === 0) {
								str = get.prompt(event.skill, logTarget, player);
							}
						} else {
							str = get.prompt(event.skill, null, player);
						}
					}
					if (typeof str === "function") {
						str = str(trigger, player, trigger.triggername, trigger.indexedData);
					}
					const next = player.chooseBool(`竟激：${str}`);
					next.set("yes", !info.check || info.check(trigger, player, trigger.triggername, trigger.indexedData));
					next.set("hsskill", event.skill);
					next.set("forceDie", true);
					next.set("ai", () => _status.event.yes);
					if (typeof info.prompt2 === "function") {
						next.set("prompt2", info.prompt2(trigger, player, trigger.triggername, trigger.indexedData));
					} else if (typeof info.prompt2 === "string") {
						next.set("prompt2", info.prompt2);
					} else if (info.prompt2 !== false) {
						if (lib.dynamicTranslate[event.skill]) {
							next.set("prompt2", lib.dynamicTranslate[event.skill](player, event.skill));
						} else if (lib.translate[`${event.skill}_info`]) {
							next.set("prompt2", lib.translate[`${event.skill}_info`]);
						}
					}
					if (trigger.skillwarn) {
						if (next.prompt2) {
							next.set("prompt2", `<span class="thundertext">${trigger.skillwarn}。</span>${next.prompt2}`);
						} else {
							next.set("prompt2", trigger.skillwarn);
						}
					}
					const result = await next.forResult();
					if (result?.bool) {
						if (!info.cost) {
							trigger.revealed = true;
						}
					} else {
						trigger.untrigger();
						trigger.cancelled = true;
					}
				},
			},
			load: {
				trigger: {
					player: ["addPrettyDerby", "removePrettyDerby"],
				},
				filter(event, player) {
					return event.characters?.length;
				},
				direct: true,
				firstDo: true,
				charlotte: true,
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
				},
				skillBlocker(skill, player) {
					if (!player.invisibleSkills.includes(skill) || skill === "sm_tuanlian" || skill === "sm_jingji") {
						return false;
					}
					return !player.hasSkill("sm_jingji");
				},
				async content(event, trigger, player) {
					const skills = get.info("sm_tuanlian").getSkills(trigger.characters, player);
					if (!skills?.length) {
						return;
					}
					if (trigger.name === "addPrettyDerby") {
						player.addInvisibleSkill(skills);
					} else {
						player.removeInvisibleSkill(skills);
					}
				},
			},
		},
	},
	sm_kuangchi: {
		audio: 2,
		trigger: {
			source: "dieAfter",
		},
		filter(event, player) {
			const target = event.player;
			if (event.reserveOut || target.maxHp <= 0) {
				return false;
			}
			return player.getStorage("sm_tuanlian").length;
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			const names = player.getStorage("sm_tuanlian");
			const target = trigger.player;
			const result = await player
				.chooseButton([get.prompt(event.skill, target), [names, "character"]])
				.set("ai", () => Math.random())
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const name = event.cost_data;
			trigger.cancel();
			const names = get.nameList(target);
			const result =
				names.length > 1
					? await player
							.chooseControl(names)
							.set("ai", () => {
								const { controls } = get.event();
								return controls.slice().sort((a, b) => get.rank(b, true) - get.rank(a, true))[0];
							})
							.set("prompt", "请选择替换的武将牌")
							.forResult()
					: { control: names[0] };
			if (result.control) {
				get.info("sm_tuanlian").removeVisitors([name], player);
				game.log(player, "移去了", `#y${get.translation(name)}`);
				const next = game.createEvent("removePrettyDerby", false);
				next.player = player;
				next.characters = [name];
				next.setContent("emptyEvent");
				await next;
				await target.reviveEvent(2);
				let doubleDraw = false;
				const num = (get.character(name).maxHp || get.character(name).hp) - (get.character(result.control).maxHp || get.character(result.control).hp);
				if (num !== 0) {
					if (typeof target.singleHp === "boolean") {
						if (num % 2 !== 0) {
							if (target.singleHp) {
								target.maxHp += (num + 1) / 2;
								target.singleHp = false;
							} else {
								target.maxHp += (num - 1) / 2;
								target.singleHp = true;
								doubleDraw = true;
							}
						} else {
							target.maxHp += num / 2;
						}
					} else {
						target.maxHp += num;
					}
					target.update();
				}
				await target.reinitCharacter(result.control, name);
				const owner = player["zombieshibian"] || player;
				game.broadcastAll(
					(player, target) => {
						target["zombieshibian"] = player;
						const identity = (target.identity = (identity => {
							switch (identity) {
								case "zhu":
								case "mingzhong":
									return "zhong";
								case "zhu_false":
									return "zhong_false";
								case "bZhu":
									return "bZhong";
								case "rZhu":
									return "rZhong";
								default:
									return identity;
							}
						})(player.identity));
						if (!lib.translate[identity]) {
							lib.translate[identity] = "马";
						}
						const goon = player !== game.me && target !== game.me && player.node.identity.classList.contains("guessing") && !player.identityShown;
						if (goon) {
							if (target.identityShown) {
								delete target.identityShown;
							}
							if (!target.node.identity.classList.contains("guessing")) {
								target.node.identity.classList.add("guessing");
							}
						}
						target.setIdentity(goon ? "cai" : undefined);
						if (target.node.dieidentity) {
							target.node.dieidentity.innerHTML = get.translation(target.identity + 2);
						}
						if (typeof player.ai?.shown === "number" && target.ai) {
							target.ai.shown = player.ai.shown;
						}
						if (typeof player.side === "boolean") {
							target.side = player.side;
							target.node.identity.firstChild.innerHTML = player.node.identity.firstChild.innerHTML;
							target.node.identity.dataset.color = player.node.identity.dataset.color;
						}
						if (_status._zombieshibian) {
							return;
						}
						_status.zombieshibian = true;
						//检测游戏胜负
						if (typeof game.checkResult === "function") {
							const origin_checkResult = game.checkResult;
							game.checkResult = function () {
								const player = game.me._trueMe || game.me;
								if (game.players.filter(i => i !== player).every(i => i["zombieshibian"] === (player["zombieshibian"] || player))) {
									game.over(true);
								}
								return origin_checkResult.apply(this, arguments);
							};
						}
						if (typeof game.checkOnlineResult === "function") {
							const origin_checkOnlineResult = game.checkOnlineResult;
							game.checkOnlineResult = function (player) {
								if (game.players.filter(i => i !== player).every(i => i["zombieshibian"] === (player["zombieshibian"] || player))) {
									return true;
								}
								return origin_checkOnlineResult.apply(this, arguments);
							};
						}
						//敌友判定
						if (typeof lib.element.player.getFriends === "function") {
							const origin_getFriends = lib.element.player.getFriends;
							const getFriends = function (func, includeDie) {
								const player = this;
								return [...origin_getFriends.apply(this, arguments), ...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => (target["zombieshibian"] || target) === (player["zombieshibian"] || player))]
									.filter(i => i !== player || func === true)
									.unique()
									.sortBySeat(player);
							};
							lib.element.player.getFriends = getFriends;
							[...game.players, ...game.dead].forEach(i => (i.getFriends = getFriends));
						}
						if (typeof lib.element.player.isFriendOf === "function") {
							const origin_isFriendOf = lib.element.player.isFriendOf;
							const isFriendOf = function (player) {
								if ((this["zombieshibian"] || this) === (player["zombieshibian"] || player)) {
									return true;
								}
								return origin_isFriendOf.apply(this, arguments);
							};
							lib.element.player.isFriendOf = isFriendOf;
							[...game.players, ...game.dead].forEach(i => (i.isFriendOf = isFriendOf));
						}
						if (typeof lib.element.player.getEnemies === "function") {
							const origin_getEnemies = lib.element.player.getEnemies;
							const getEnemies = function (func, includeDie) {
								if (this["zombieshibian"]) {
									return this["zombieshibian"].getEnemies(func, includeDie);
								}
								const player = this;
								return [...origin_getEnemies.apply(this, arguments), ...game[includeDie ? "filterPlayer2" : "filterPlayer"](target => origin_getEnemies.apply(this, arguments).includes(target["zombieshibian"] || target))]
									.filter(i => player !== (i["zombieshibian"] || i))
									.unique()
									.sortBySeat(player);
							};
							lib.element.player.getEnemies = getEnemies;
							[...game.players, ...game.dead].forEach(i => (i.getEnemies = getEnemies));
						}
					},
					owner,
					target
				);
				target.ai.modAttitudeFrom = (from, to) => {
					if (to === from["zombieshibian"]) {
						return 114514;
					}
					return get.attitude(from["zombieshibian"] || from, to["zombieshibian"] || to);
				};
				target.ai.modAttitudeTo = (from, to, att) => {
					if (from === to["zombieshibian"]) {
						return 7;
					}
					return get.attitude(from["zombieshibian"] || from, to["zombieshibian"] || to);
				};
				if (doubleDraw) {
					await target.doubleDraw();
				}
			}
		},
		ai: {
			combo: "sm_tuanlian",
		},
	},
};

export const translate = {
	sm_shen_machao: "赛马神马超",
	sm_shen_machao_prefix: "赛马|神",
	sm_tuanlian: "团练",
	sm_tuanlian_info: "锁定技，游戏开始时/你每回合首次造成或受到伤害后，你随机获得五/一张名字或称号包含“马”的武将牌，称为“赛马”。",
	sm_jingji: "竞激",
	sm_jingji_info: `①你可弃置一张“赛马”，发动其牌面上的第一个技能。②你可移去一张“赛马”，视为使用以下牌：${get.poptip("sm_prettyDerby")}；任意基本牌，数值+1；任意普通锦囊牌，摸一张牌。`,
	sm_kuangchi: "狂驰",
	sm_kuangchi_info: "你杀死一名角色后，可以交给其一张“赛马”代替其一张武将牌并令其复活，其胜利条件改为与你一致。",
};

export const characterTitle = {
	sm_shen_machao: "赛马娘",
};

export const rank = "ap";

export const rarity = "epic";
