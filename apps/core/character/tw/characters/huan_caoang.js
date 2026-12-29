import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_caoang: {
		sex: "male",
		group: "wei",
		hp: 2,
		maxHp: 3,
		skills: ["twchihui", "twfuxi"],
	},
};

export const skill = {
	//幻曹昂
	twchihui: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return event.player != player && player.hasEnabledSlot();
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger,
				equips = Array.from({ length: 5 })
					.map((_, i) => [i + 1, get.translation(`equip${i + 1}`)])
					.filter(i => player.hasEnabledSlot(`equip${i[0]}`));
			const { bool, links } = await player
				.chooseButton(2, [
					"炽灰：请选择你要废除的装备栏和相应操作",
					'<div class="text center">即将废除的装备栏</div>',
					[equips, "tdnodes"],
					`<div class="text center">对${get.translation(target)}执行的操作</div>`,
					[
						[
							["discard", `弃置其牌`],
							["equip", `置入装备牌`],
						],
						"tdnodes",
					],
				])
				.set("filterButton", button => {
					const { link } = button,
						{ player, target } = get.event();
					if (Boolean(ui.selected.buttons.length) == (typeof link == "number")) {
						return false;
					}
					if (ui.selected.buttons.length) {
						return link == "equip" || target.countDiscardableCards(player, "hej");
					}
					return true;
				})
				.set("ai", button => {
					const { link } = button,
						{ player, target, list } = get.event();
					let att = get.attitude(player, target);
					if (att < 0) {
						att = -Math.sqrt(-att);
					} else {
						att = Math.sqrt(att);
					}
					const eff = att * lib.card.guohe.ai.result.target(player, target);
					if (!ui.selected.buttons.length) {
						const bool = player.hasSkill("twfuxi");
						const getVal = num => {
							const card = player.getEquip(`equip${num}`);
							if (card) {
								const val = get.value(card);
								if (val > 0) {
									return 0;
								}
								return 5 - val;
							}
							switch (num) {
								case "3":
									return 4.5;
								case "4":
									return 4.4;
								case "5":
									return 4.3;
								case "2":
									return (3 - player.hp) * 1.5;
								case "1": {
									if (game.hasPlayer(current => (get.realAttitude || get.attitude)(player, current) < 0 && get.distance(player, current) > 1) && !bool) {
										return 0;
									}
									return bool ? 4.9 : 3.2;
								}
							}
						};
						list.sort((a, b) => getVal(b) - getVal(a));
						if (link == list[0]) {
							return 1;
						}
						return 0;
					}
					if (link == "discard" && eff < 0) {
						return 0;
					}
					if ((att < 0 || target.isMaxEquip()) && link == "equip") {
						return 0;
					}
					return 1;
				})
				.set("target", target)
				.set(
					"list",
					equips.map(i => i[0])
				)
				.forResult();
			event.result = {
				bool: bool,
				cost_data: links,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger,
				{ cost_data: links } = event;
			await player.disableEquip(`equip${links[0]}`);
			if (links[1] == "discard") {
				if (target.countDiscardableCards(player, "hej")) {
					await player.discardPlayerCard(target, "hej", true);
				}
			} else {
				const equip = get.cardPile2(card => get.subtype(card) == `equip${links[0]}`);
				if (equip) {
					await target.equip(equip);
					await game.delayx();
				}
			}
			await player.loseHp();
			const num = player.getDamagedHp();
			if (num) {
				await player.draw(Math.min(2, num));
			}
		},
	},
	twfuxi: {
		audio: 2,
		persevereSkill: true,
		trigger: { player: ["dying", "disableEquipAfter"] },
		filter(event, player) {
			return event.name == "dying" || !player.hasEnabledSlot();
		},
		async cost(event, trigger, player) {
			const { bool, links } = await player
				.chooseButton([
					get.prompt(event.name.slice(0, -5)),
					[
						[
							//["phase", "当前回合结束后执行一个额外的回合"],
							["twchihui", `保留〖炽灰〗直到下次退幻`],
							["draw", `摸牌至体力上限`],
							["enable", `恢复所有装备栏`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					const { link } = button,
						player = get.player();
					if (link == "draw" && player.countCards("h") >= player.maxHp) {
						return false;
					}
					if (link == "enable" && player.hasEnabledSlot()) {
						return false;
					}
					return true;
				})
				.set("ai", button => {
					const { link } = button,
						player = get.player();
					const num = player.getAllHistory("useSkill", evt => evt.skill == "twfuxi")?.lastItem?.twfuxi_num;
					if (num == 2 && player.maxHp <= 2 && ui.selected.buttons.length) {
						return 0;
					}
					if (link == "enable") {
						return 5;
					}
					if (link == "draw") {
						return 5 - player.countCards("h");
					}
					return 1;
				})
				.set("selectButton", [1, 2])
				.forResult();
			event.result = {
				bool: bool,
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const { cost_data: choices } = event,
				num = choices.length,
				history = player.getAllHistory("useSkill", evt => evt.skill == event.name);
			const skills = ["twchihui", "twfuxi"];
			if (history.length) {
				history[history.length - 1][event.name + "_num"] = num;
			}
			if (choices.includes("twchihui")) {
				game.log(player, "选择了", "#y选项一");
				skills.remove("twchihui");
			}
			if (choices.includes("draw")) {
				game.log(player, "选择了", "#y选项二");
				await player.drawTo(Math.min(player.maxHp, 5));
			}
			if (choices.includes("enable")) {
				game.log(player, "选择了", "#y选项三");
				const list = Array.from({ length: 5 })
					.map((_, i) => `equip${i + 1}`)
					.filter(i => player.hasDisabledSlot(i));
				await player.enableEquip(list);
			}
			await player.recoverTo(player.maxHp);
			player.changeSkin({ characterName: "huan_caoang" }, "huan_caoang_shadow");
			await player.changeSkills(["twhuangzhu", "twliyuan", "twjifa"], skills);
		},
		derivation: ["twhuangzhu", "twliyuan", "twjifa"],
	},
	twhuangzhu: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		trigger: { player: ["phaseZhunbeiBegin", "phaseUseBegin"] },
		filter(event, player) {
			if (event.name == "phaseZhunbei") {
				return player.hasDisabledSlot();
			}
			return player.getStorage("twhuangzhu_effect").length && player.hasDisabledSlot();
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				const list = Array.from({ length: 5 })
					.map((_, i) => `equip${i + 1}`)
					.filter(i => player.hasDisabledSlot(i))
					.concat(["cancel2"]);
				const { control } = await player
					.chooseControl(list)
					.set("prompt", "煌烛：选择一个已废除装备栏的类别")
					.set("prompt2", "从牌堆或弃牌堆中随机获得一张对应副类别的装备牌，并记录其牌名")
					.set("ai", () => {
						return get
							.event()
							.controls.filter(i => i !== "cancel2")
							.randomGet();
					})
					.forResult();
				event.result = {
					bool: control != "cancel2",
					cost_data: control,
				};
			} else {
				const storage = player.getStorage("twhuangzhu_effect");
				const storage2 = player
					.getStorage("twhuangzhu_equip")
					.slice()
					.map(equip => equip[2]);
				let virtualList = {};
				let disabled = [1, 2, 3, 4, 5].filter(num => player.countDisabledSlot(num)).map(num => "equip" + num);
				for (let i of disabled) {
					virtualList[i] = [];
				}
				if (storage2?.length) {
					for (let i of storage2) {
						if (disabled.includes(get.subtype(i))) {
							virtualList[get.subtype(i)].add(i);
						}
					}
				}
				let chooseList = [];
				chooseList.push('###煌烛###<div class="text center">为至多两个已废除的装备栏选择或替换牌名</div>');
				for (let i of disabled) {
					let str = get.translation(i) + "栏：";
					if (virtualList[i]?.length) {
						str += "已视为装备" + get.translation(virtualList[i]);
					} else {
						str += "未视为装备任何牌";
					}
					chooseList.push(str);
					let equips = storage.slice().filter(name => get.subtypes(name).includes(i));
					let list = [equips, "vcard"];
					if (equips.length) {
						chooseList.push(list);
					}
				}
				const { bool, links } = await player
					.chooseButton(chooseList, [1, 2])
					.set("filterButton", button => {
						let storage2 = get.event().storage2;
						if (storage2.includes(button.link[2])) {
							return false;
						}
						if (ui.selected.buttons.length) {
							if (get.subtype(ui.selected.buttons[0].link[2]) == get.subtype(button.link[2])) {
								return false;
							}
						}
						return true;
					})
					.set("storage2", storage2)
					.set("ai", button => get.equipValue({ name: button.link[2] }, get.player()))
					.forResult();
				event.result = {
					bool: bool,
					cost_data: links,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data } = event;
			if (trigger.name == "phaseZhunbei") {
				const equip = get.cardPile(card => get.subtype(card) == cost_data);
				if (equip) {
					await player.gain(equip, "gain2");
					await game.delayx();
					player.addSkill(event.name + "_effect");
					player.markAuto(event.name + "_effect", [get.name(equip)]);
				}
			} else {
				const equip = event.name + "_equip";
				const subtypes = cost_data.map(name => get.subtypes(name[2])).flat();
				player.unmarkAuto(
					equip,
					player.getStorage(equip).filter(name => subtypes.some(t => get.subtypes(name[2]).includes(t)))
				);
				player.addSkill(equip);
				player.markAuto(equip, cost_data);
				player.addAdditionalSkill(
					equip,
					player
						.getStorage(equip)
						.map(name => lib.card[name[2]]?.skills || [])
						.flat()
				);
				player.addExtraEquip(
					equip,
					player.getStorage(equip).map(name => name[2]),
					true
				);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "已记录牌名：$" },
			},
			equip: {
				charlotte: true,
				mod: {
					globalFrom(from, to, distance) {
						return distance + from.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.globalFrom || 0), 0);
					},
					globalTo(from, to, distance) {
						return distance + to.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.globalTo || 0), 0);
					},
					attackRange(from, distance) {
						return distance - from.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.attackFrom || 0), 0);
					},
					attackTo(from, to, distance) {
						return distance + to.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.attackTo || 0), 0);
					},
				},
				onremove(player, skill) {
					player.removeAdditionalSkill(skill);
				},
				intro: {
					markcount: "expansion",
					mark(dialog, storage = []) {
						if (!storage.length) {
							return "当前未视为装备任意牌";
						}
						dialog.addText("当前视为装备");
						dialog.addSmall([storage, "vcard"]);
					},
				},
				trigger: { player: "enableEquipEnd" },
				filter(event, player) {
					if (!event.slots?.length) {
						return false;
					}
					return player.getStorage("twhuangzhu_equip").some(name => event.slots.some(t => get.subtypes(name[2]).includes(t)));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const skill = event.name;
					player.unmarkAuto(
						skill,
						player.getStorage(skill).filter(name => trigger.slots.some(t => get.subtypes(name[2]).includes(t)))
					);
					const storage = player.getStorage(skill);
					if (!storage.length) {
						player.removeExtraEquip(skill);
						player.removeSkill(skill);
					} else {
						player.addExtraEquip(
							skill,
							storage.map(name => name[2]),
							true
						);
						player.addAdditionalSkill(skill, storage.map(name => lib.card[name[2]]?.skills || []).flat());
					}
				},
			},
		},
	},
	twliyuan: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		mod: {
			targetInRange(card) {
				if (card.storage?.twliyuan) {
					return true;
				}
			},
			cardUsable(card, player, num) {
				if (card.storage?.twliyuan) {
					return Infinity;
				}
			},
		},
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard(card, player) {
			return get.subtypes(card).some(i => player.hasDisabledSlot(i));
		},
		locked: false,
		viewAs: {
			name: "sha",
			storage: { twliyuan: true },
		},
		filter(event, player) {
			return player.countCards("hes", card => get.subtypes(card).some(i => player.hasDisabledSlot(i)));
		},
		position: "hes",
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
		},
		prompt: "将一张与你已废除的装备栏对应副类别的装备牌当【杀】使用或打出",
		check(card) {
			const val = get.value(card);
			if (_status.event.name == "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 6 - val;
		},
		group: "twliyuan_effect",
		subSkill: {
			effect: {
				audio: "twliyuan",
				audioname: ["huan_caoang_shadow"],
				trigger: { player: ["useCard", "respond"] },
				filter: evt => evt.skill == "twliyuan",
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.draw();
				},
			},
		},
	},
	twjifa: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		async content(event, trigger, player) {
			const num = player.getAllHistory("useSkill", evt => evt.skill == "twfuxi")?.lastItem?.twfuxi_num;
			if (num > 0) {
				await player.loseMaxHp(num);
			}
			const { control } = await player
				.chooseControl(["twhuangzhu", "twliyuan"])
				.set("prompt", "选择保留的技能")
				.set("ai", () => {
					return get.event().controls.randomGet();
				})
				.forResult();
			await player.recoverTo(player.maxHp);
			player.changeSkin({ characterName: "huan_caoang" }, "huan_caoang");
			await player.changeSkills(["twchihui", "twfuxi"], ["twhuangzhu", "twliyuan", "twjifa"].remove(control));
		},
	},
};

export const translate = {
	huan_caoang: "幻曹昂",
	huan_caoang_prefix: "幻",
	twchihui: "炽灰",
	twchihui_info: "其他角色的回合开始时，你可废除一个装备栏并选择一项:1.弃置其区域内的一张牌；2.將牌堆中的一张与此次废除的装备栏相同副类别的装备牌置入其装备区。若如此做，你失去1点体力，然后摸X张牌（X为你已损失的体力值且至多为2）。",
	twfuxi: "赴曦",
	twfuxi_info: `${get.poptip("rule_chihengji")}。当你进入濒死状态时或装备栏均废除后，你可选择依次执行一至两项:1. 保留${get.poptip("twchihui")}直到下次退幻；2.将手牌数摸至体力上限（至多摸至五张）；3.若你的装备栏均废除，恢复所有装备栏。然后你入幻：将体力值回复至体力上限。`,
	twhuangzhu: "煌烛",
	twhuangzhu_info: "准备阶段，你可选择一个废除的装备栏， 从牌堆或弃牌堆中随机获得一张对应副类别的装备牌，并记录其牌名。出牌阶段开始时，你可选择或变更至多两个已记录且与已废除的装备栏相同副类别的装备牌牌名（每种副类别限一个）。你视为拥有选择的牌名的效果直到此装备栏恢复。",
	twliyuan: "离渊",
	twliyuan_info: "你可将一张与你已废除的装备栏对应副类别的装备牌当【杀】使用或打出（无距离和任何次数限制）。你以此法使用或打出牌时，摸一张牌。",
	twjifa: "冀筏",
	twjifa_info: `锁定技，当你进入濒死状态时，你减X点体力上限（X为你上次发动${get.poptip("twfuxi")}选择的项数），保留${get.poptip("twhuangzhu")}或${get.poptip("twliyuan")}直到下次入幻， 然后退幻：将体力值回复至体力上限。`,
	"#twjifa1": "往昔如水旧新事，身赴黄夕又经年。",
	"#twjifa2": "淯水川流如斯，难尽昔日扰攘。",
	"#twchihui1": "愿舍身以照长夜，助父亲突破重围！",
	"#twchihui2": "冷夜孤光，亦怀炽焰于心。",
	"#twfuxi1": "身为残叶之灰，此心亦向光明。",
	"#twfuxi2": "煌煌昔日，吾可复见之。",
	"#twhuangzhu1": "既见明日煌煌，何惧长夜漫漫！",
	"#twhuangzhu2": "九天之光，终破长空！",
	"#twliyuan1": "虽九死之地，亦当搏一线生机！",
	"#twliyuan2": "吾志在天下万方，岂能困亡于此！",
	"#huan_caoang:die": "漫漫长夜，何时可见光明……",
	"#twchihui_huan_caoang_shadow1": "欲成王业，蜡炬成灰终无悔！",
	"#twchihui_huan_caoang_shadow2": "但为大魏社稷，又何顾此身！",
	"#twhuangzhu_huan_caoang_shadow1": "赤心所念，只愿天下清明！",
	"#twhuangzhu_huan_caoang_shadow2": "魏室初兴，长夜终尽。",
	"#twliyuan_huan_caoang_shadow1": "退临深意，幡然腾空！",
	"#twliyuan_huan_caoang_shadow2": "爪甲碎尽，引灵显辉！",
	"#huan_caoang_shadow:die": "纵天予再造之恩，然恨吾亦未能成业……",
};

export const characterTitle = {
	huan_caoang: "穿时寻冀",
};

export const characterIntro = {
	huan_caoang: "197年，张绣投降，曹操同张绣置酒高会前，郭嘉提醒当年何进之死一事，曹操领会，除去近侍外又命于禁率百余骑驻于城外。席后，张绣果然率军围杀，一番拼杀， 曹安民为曹操断后时战死，曹昂头部受创陷入昏迷，典韦则在濒死之际被姗姗来迟的于禁救走。回到许都后，曹操以为长子已死，为其操办后事。宛城之战曹昂死里逃生后失去记忆，凭借自身武艺多在江湖上护送商队讨生活。多年后的某一日，在市集上偶遇被曹操放逐的养母丁夫人，二人相认，在丁夫人的引导下通过信物玉佩逐渐开始回忆起自己的过往。曹昂彻底恢复记忆后，决定返回曹操身边.重建与父亲的关系，同时也为了能让三人团聚。209年，赤壁之战统领前锋船队，见黄盖携几十艘艨艟前来投降，想起前日程昱于席间所嘱要注意敌人乘风放火，于是招呼手下张弓搭火箭，射向敌船，果被瞬间点燃，黄盖眼见诈降之计已被识破，当即下令着火船只拼死与曹军前锋船队同归于尽，漫天大火乘风而来，曹昂被迫弃船入水，曹军前锋还是因此被烧死大半。219年，随曹操出征汉中，进驻阳平关，时逢刘备兵至，派刘封于关前叫阵，曹昂自告奋勇上前一战，大败刘封，气大振，率骑兵一鼓作气反攻定军山，取得地势后不久，攻占汉中，刘备只得退守巴中。曹昂此战立功被拜为勇孝中郎将。同年十月，曹丕听闻大哥又立战功，便去同司马懿商议对策，曹丕决定派出刺客,准备待曹昂返程时将其截杀。但曹昂在典韦的帮助下化险为夷。事后曹昂将此事禀报给曹操，曹丕因此被放逐，司马懿被下入大狱，最终被掠杀在狱中。220年，曹操去世后，曹昂继魏王。次年，刘协迫于政治压力选择退位，禅位于曹昂。三月曹昂下诏赦免曹丕，令其即刻返回洛阳候命。",
};

export const rank = "bm";

export const rarity = "legend";
