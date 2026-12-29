import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhongyan: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["bolan", "yifa"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	bolan: {
		audio: 2,
		banned: ["kotomi_chuanxiang"],
		global: "bolan_g",
		initList(player) {
			let list;
			const skills = [];
			if (get.mode() === "guozhan") {
				list = [];
				for (const characterName in lib.characterPack.mode_guozhan) {
					if (lib.character[characterName]) {
						list.push(characterName);
					}
				}
			} else if (_status.connectMode) {
				list = get.charactersOL();
			} else {
				list = [];
				for (const characterName in lib.character) {
					if (lib.filter.characterDisabled2(characterName) || lib.filter.characterDisabled(characterName)) {
						continue;
					}
					list.push(characterName);
				}
			}
			for (const characterName of list) {
				if (characterName.indexOf("gz_jun") === 0) {
					continue;
				}
				for (const skillName of lib.character[characterName][3]) {
					if (skillName === "bolan") {
						continue;
					}
					const skill = lib.skill[skillName];
					if (!skill || skill.juexingji || skill.hiddenSkill || skill.zhuSkill || skill.dutySkill || skill.chargeSkill || lib.skill.bolan.banned.includes(skillName)) {
						continue;
					}
					if (skill.init || (skill.ai && (skill.ai.combo || skill.ai.notemp || skill.ai.neg))) {
						continue;
					}
					const info = lib.translate[`${skillName}_info`];
					if (info && get.plainText(info).indexOf("出牌阶段限一次") !== -1) {
						skills.add(skillName);
					}
				}
			}
			player.storage.bolan = skills;
		},
		check(event, player) {
			return true;
		},
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			if (!player.isIn()) {
				return;
			}
			if (!player.storage.bolan) {
				lib.skill.bolan.initList(player);
			}
			const list = player.storage.bolan.filter(skill => !player.hasSkill(skill, null, false, false)).randomGets(3);
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseControl(list)
				.set(
					"choiceList",
					list.map(skillName => {
						return `<div class="skill">【${get.translation(lib.translate[`${skillName}_ab`] || get.translation(skillName).slice(0, 2))}】</div><div>${get.skillInfoTranslation(skillName, player, false)}</div>`;
					})
				)
				.set("displayIndex", false)
				.set("prompt", "博览：请选择你要获得的技能")
				.set("ai", () => {
					const controls = _status.event.controls.slice();
					return controls.sort((a, b) => {
						return get.skillRank(b, "in") - get.skillRank(a, "in");
					})[0];
				})
				.forResult();
			if (!result.control) {
				return;
			}
			player.addTempSkills(result.control, "phaseUseEnd");
			player.popup(result.control);
			// game.log(player,'获得了','#g【'+get.translation(result.control)+'】');
		},
		ai: { threaten: 0.9 },
		subSkill: {
			g: {
				audio: "bolan",
				forceaudio: true,
				enable: "phaseUse",
				usable: 1,
				prompt: "出牌阶段限一次。你可以令一名有〖博览〗的角色从三个描述中包含“出牌阶段限一次”的技能中选择一个，你获得此技能直到此阶段结束。",
				chessForceAll: true,
				filter(event, player) {
					return game.hasPlayer(current => current !== player && current.hasSkill("bolan"));
				},
				filterTarget(card, player, target) {
					return player !== target && target.hasSkill("bolan");
				},
				selectTarget() {
					if (game.countPlayer(current => lib.skill.bolan_g.filterTarget(null, _status.event.player, current)) === 1) {
						return -1;
					}
					return 1;
				},
				async content(event, trigger, player) {
					await player.loseHp();
					const target = event.targets[0];
					if (!target.isIn() || !player.isIn()) {
						return;
					}
					if (!target.storage.bolan) {
						lib.skill.bolan.initList(target);
					}
					const list = target.storage.bolan.filter(skill => !player.hasSkill(skill, null, false, false)).randomGets(3);
					if (!list.length) {
						return;
					}
					const result = await target
						.chooseControl(list)
						.set(
							"choiceList",
							list.map(skillName => {
								return `<div class="skill">【${get.translation(lib.translate[`${skillName}_ab`] || get.translation(skillName).slice(0, 2))}】</div><div>${get.skillInfoTranslation(skillName, player, false)}</div>`;
							})
						)
						.set("displayIndex", false)
						.set("prompt", `博览：请选择令${get.translation(player)}获得的技能`)
						.set("ai", () => {
							const controls = _status.event.controls.slice();
							return controls.sort((a, b) => {
								return (get.skillRank(b, "in") - get.skillRank(a, "in")) * get.attitude(_status.event.player, _status.event.getParent().player);
							})[0];
						})
						.forResult();
					if (!result.control) {
						return;
					}
					target.line(player);
					player.addTempSkills(result.control, "phaseUseEnd");
				},
				ai: {
					order(item, player) {
						if (player.hp >= 5 || player.countCards("h") >= 10) {
							return 10;
						}
						const list = game.filterPlayer(current => lib.skill.bolan_g.filterTarget(null, player, current));
						for (const target of list) {
							if (get.attitude(target, player) > 0) {
								return 10;
							}
						}
						return 4;
					},
					result: {
						player(player, target) {
							if (player.hasUnknown()) {
								return player.hp + player.countCards("h") / 4 - 5 > 0 ? 1 : 0;
							}
							const tao = player.countCards("h", "tao");
							if (player.hp + tao > 4) {
								return 4 + get.attitude(player, target);
							}
							if (player.hp + tao > 3) {
								return get.attitude(player, target) - 2;
							}
							return 0;
						},
					},
				},
			},
		},
	},
	yifa: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return player != event.player && (event.card.name == "sha" || (get.color(event.card) == "black" && get.type(event.card) == "trick"));
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			target.addTempSkill("yifa2", { player: "phaseEnd" });
			target.addMark("yifa2", 1, false);
		},
		ai: { threaten: 0.8 },
	},
	yifa2: {
		charlotte: true,
		onremove: true,
		intro: { content: "手牌上限-#" },
		mod: {
			maxHandcard(player, num) {
				return num - player.countMark("yifa2");
			},
		},
	},
};

export const translate = {
	zhongyan: "钟琰",
	bolan: "博览",
	bolan_info: "①出牌阶段开始时，你可从三个描述中带有“出牌阶段限一次”的技能中选择一个，令当前回合角色获得直至此阶段结束。②其他角色出牌阶段限一次，其可以失去1点体力，令你发动一次〖博览①〗。",
	yifa: "仪法",
	yifa2: "仪法",
	yifa_info: "锁定技，其他角色使用【杀】或黑色普通锦囊牌指定你为目标后，其手牌上限-1直到其回合结束。",
	"#bolan1": "博览群书，融会贯通。",
	"#bolan2": "博览于文，约之以礼。",
	"#yifa1": "仪法不明，则实不称名。",
	"#yifa2": "仪法明晰，则长治久安。",
	"#zhongyan:die": "嗟尔姜任，邈不我留……",
};

export const characterTitle = {
	zhongyan: "聪慧弘雅",
};

export const characterIntro = {
	zhongyan: " 钟琰 (？—？年）颍川人，王浑之妻。生卒年不详，约魏末晋初间前后在世。王浑的妻子钟琰，是颍川人，为魏太傅钟繇的曾孙女，父亲钟徽，为黄门郎。她平时广泛阅读各种书籍，因此几岁的时候就能撰写文章。她聪慧弘雅，善于啸咏，她的礼仪法度，为中表所推崇，她写有文集五卷。",
};

export const rank = "am";

export const rarity = "epic";
