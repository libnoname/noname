import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	friend_xushu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["friendxiaxing", "friendqihui", "friendxushugongli"],
	},
};

export const skill = {
	//牢又寄 —— 徐庶
	friendxiaxing: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			if (event.name === "phase") {
				return game.phaseNumber === 0;
			}
			return true;
		},
		forced: true,
		locked: true,
		async content(event, trigger, player) {
			const card = game.createCard2("xuanjian", "spade", 9);
			await player.gain(card, "gain2");
			if (player.hasUseTarget(card) && player.getCards("h").includes(card) && get.name(card, player) == "xuanjian") {
				await player.chooseUseTarget(card, true, false);
			}
		},
		group: "friendxiaxing_gain",
		subSkill: {
			gain: {
				audio: "friendxiaxing",
				trigger: { global: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"] },
				filter(event, player) {
					if (player.getStorage("friendqihui").length < 2) {
						return false;
					}
					return event.getd()?.some(i => i.name == "xuanjian");
				},
				async cost(event, trigger, player) {
					const storage = player
						.getStorage("friendqihui")
						.sort((a, b) => b.indexOf("c") - a.indexOf("c"))
						.map(i => `caoying_${i}`);
					const gains = trigger.getd().filter(i => i.name == "xuanjian");
					const { links, bool } = await player
						.chooseButton(["###" + get.prompt("friendxiaxing") + '###<div class="text center">移去2枚“启诲”标记，获得' + get.translation(gains) + "</div>", [storage, "vcard"]], 2)
						.set("ai", button => {
							const player = get.player(),
								type = button.link[2].slice(8);
							if (player.getVEquip("xuanjian")) {
								return 0;
							}
							return (
								1 +
								Math.random() +
								player.countCards("he", card => {
									return get.type2(card) === type && player.hasValueTarget(card);
								})
							);
						})
						.forResult();
					if (bool && links?.length) {
						event.result = {
							bool: bool,
							cost_data: links.map(i => i[2].slice(8)),
						};
					}
				},
				async content(event, trigger, player) {
					const skillName = "friendqihui";
					const storage = player.storage[skillName];
					player.unmarkAuto(skillName, event.cost_data);
					if (storage.length) {
						player.addTip(skillName, `${get.translation(skillName)} ${storage.map(i => get.translation(i)[0]).join("")}`);
					} else {
						player.removeTip(skillName);
					}
					await player.gain(
						trigger.getd().filter(i => i.name == "xuanjian"),
						"gain2"
					);
				},
			},
		},
	},
	friendqihui: {
		audio: 3,
		trigger: { player: "useCard" },
		filter(event, player) {
			const storage = player.getStorage("friendqihui");
			const type = get.type2(event.card);
			return get.numOf(storage, type) < (player.countMark("friendqihui_limit") || 1);
		},
		forced: true,
		async content(event, trigger, player) {
			const { name: skillName } = event;
			const type = get.type2(trigger.card);
			const storage = player.storage[skillName];
			storage.push(type);
			player.markSkill(skillName);
			player.addTip(skillName, `${get.translation(skillName)} ${storage.map(i => get.translation(i)[0]).join("")}`);
			if (storage.length >= 3) {
				const types = storage.sort((a, b) => b.indexOf("c") - a.indexOf("c")).map(i => `caoying_${i}`);
				const { links } = await player
					.chooseButton(["选择你要移去的“启诲”标记（移去3个标记上限+1）", [types, "vcard"]], [2, 3], true)
					.set("ai", button => {
						const player = get.player(),
							type = button.link[2].slice(8);
						return (
							1 +
							Math.random() +
							player.countCards("he", card => {
								return get.type2(card) === type && player.hasValueTarget(card);
							})
						);
					})
					.forResult();
				if (!links?.length) {
					return;
				}
				player.unmarkAuto(
					skillName,
					links.map(link => link[2].slice(8))
				);
				if (!storage.length) {
					player.removeTip(skillName);
				} else {
					player.addTip(skillName, `${get.translation(skillName)} ${storage.map(i => get.translation(i)[0]).join("")}`);
				}
				const result = await player
					.chooseButton(
						[
							"启诲：请执行一项",
							[
								[
									["recover", "回复1点体力"],
									["draw", "摸两张牌"],
									["use", "使用的下一张牌无任何次数限制"],
									["drawx", "令一名其他角色摸三张牌"],
								],
								"textbutton",
							],
						],
						true
					)
					.set("ai", button => {
						const player = get.player();
						if (button.link === "recover") {
							return get.recoverEffect(player, player, player);
						}
						if (button.link === "draw") {
							return get.effect(player, { name: "draw" }, player, player) * 2;
						}
						if (button.link === "drawx") {
							return Math.max(...game.filterPlayer(target => target != player).map(target => get.effect(target, { name: "draw" }, player, player) * 2));
						}
						return Math.max(
							...[0].concat(
								player
									.getCards("he", card => {
										return player.hasValueTarget(card, false);
									})
									.map(card => player.getUseValue(card, false))
							)
						);
					})
					.set("filterButton", button => {
						const player = get.player();
						if (button.link == "drawx") {
							return game.hasPlayer(target => target != player);
						}
						return button.link !== "recover" || player.isDamaged();
					})
					.forResult();
				if (result.bool) {
					switch (result.links[0]) {
						case "recover":
							await player.recover();
							break;
						case "draw":
							await player.draw(2);
							break;
						case "drawx": {
							const result = await player
								.chooseTarget(`启诲：令一名其他角色摸三张牌`, true, lib.filter.notMe)
								.set("ai", target => get.effect(target, { name: "draw" }, get.player(), get.player()))
								.forResult();
							const {
								targets: [target],
							} = result;
							if (target) {
								player.line(target);
								await target.draw(3);
							}
							break;
						}
						default:
							player.addSkill(skillName + "_unlimit");
					}
				}
				if (links.length == 3) {
					player.addMark(`${skillName}_limit`, 1, false);
				}
			}
		},
		init(player, skill) {
			if (!player.hasMark(`${skill}_limit`)) {
				player.addMark(`${skill}_limit`, 1, false);
			}
			player.setStorage(skill, [], true);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		intro: {
			content(storage, player, skill) {
				let str = `<li>标记上限：${player.countMark(`${skill}_limit`) || 1}`;
				str += `<br><li>标记：${get.translation(storage)}`;
				return str;
			},
		},
		subSkill: {
			unlimit: {
				charlotte: true,
				mod: { cardUsable: () => Infinity },
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] == "number") {
							stat[name]--;
						}
					}
				},
				mark: true,
				intro: { content: "使用的下一张牌无任何次数限制" },
			},
		},
	},
	friendxushugongli: {
		audio: 2,
		locked: true,
		ai: { combo: "friendxiaxing" },
	},
	xuanjian_skill: {
		equipSkill: true,
		enable: "chooseToUse",
		mod: {
			targetInRange(card, player) {
				const evt = get.event();
				if (player.hasSkill("friendxushugongli") && get.info("friendgongli").isFriendOf(player, "friend_pangtong") && evt.skill === "xuanjian_skill") {
					return true;
				}
			},
		},
		viewAs: {
			name: "sha",
		},
		filterCard(card) {
			if (ui.selected.cards.length) {
				return get.suit(card) === get.suit(ui.selected.cards[0]);
			}
			return true;
		},
		prompt() {
			return get.info({ name: "xuanjian" }).cardPrompt(null, get.player());
		},
		selectCard() {
			const player = get.player();
			if (ui.selected.cards.length) {
				if (!player.hasSkill("friendxushugongli") || !get.info("friendgongli").isFriendOf(player, "friend_zhugeliang")) {
					return -1;
				}
			}
			return 1;
		},
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				return arg !== "respond" && player.countCards("hs");
			},
		},
	},
};

export const translate = {
	friend_xushu: "友徐庶",
	friend_xushu_prefix: "友",
	friendxiaxing: "侠行",
	friendxiaxing_info: `游戏开始时，你获得并使用${get.poptip("xuanjian")}；当${get.poptip("xuanjian")}进入弃牌堆时，你可以移除2个“启诲”标记并获得之。`,
	friendqihui: "启诲",
	friendqihui_info: "锁定技，当你使用牌时，你获得1个此牌对应类别的“启诲”标记（每个类别标记上限为1），然后若你至少拥有3个“启诲”标记，你移去2或3个“启诲”标记并选择一项执行：①回复1点体力；②摸两张牌；③使用的下一张牌无任何次数限制；④令一名其他角色摸三张牌。若选择移除3个则每个类别的标记上限+1。",
	friendqihui_append: `<span style="font-family:yuanli">该启诲为海外版本，覆盖了手杀版本</span>`,
	friendxushugongli: "共砺",
	friendxushugongli_info: `锁定技，若友诸葛亮在场且确认与你阵营一致，你发动${get.poptip("xuanjian_skill")}改为将一张手牌当【杀】使用；若友庞统在场且确认与你阵营一致、你发动${get.poptip("xuanjian_skill")}使用的【杀】无距离限制。`,
	xuanjian_skill: "玄剑",
	xuanjian_skill_info: "你可以将一种花色的所有手牌当作【杀】使用。",
	"#friendxiaxing1": "大丈夫当行侠重义，仗剑天下。",
	"#friendxiaxing2": "路见不平，拔刀相助，乃侠者之义也。",
	"#friendqihui1": "天乃高且远，安可事事自下。",
	"#friendqihui2": "吾等当上体天心，下济黎民。",
	"#friendqihui3": "若除贪官恶吏，天下自为之一清。",
	"#friendxushugongli1": "吾等并力同心相通，大事何不可成哉。",
	"#friendxushugongli2": "以吾等之才，何不同辅一主，共成王霸之业。",
	"#friend_xushu:die": "百姓陷于苦海，而吾却难以济之。",
};

export const characterTitle = {
	friend_xushu: "潜悟诲人",
};

export const rank = "b";

export const rarity = "epic";
