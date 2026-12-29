import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sunjun: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["dcbeizhu"],
	},
};

export const skill = {
	// 新杀孙峻
	dcbeizhu: {
		getInfo(player) {
			if (!player.storage.dcbeizhu) {
				player.storage.dcbeizhu = ["damage", "discard", "draw"];
			}
			return player.storage.dcbeizhu;
		},
		getList(player) {
			const list = get.info("dcbeizhu").getInfo(player);
			const result = [];
			for (const [index, type] of list.entries()) {
				const num = index + 1;
				let count = 0;
				if (type === "discard") {
					count = player.getHistory("lose", evt => evt.type === "discard").reduce((num, evt) => num + evt.cards.length, 0);
				} else if (type === "damage") {
					count = player.getHistory("damage").reduce((num, evt) => num + evt.num, 0);
				} else if (type === "draw") {
					count = player.getHistory("gain", evt => evt.getParent().name == "draw").reduce((num, evt) => num + evt.cards.length, 0);
				}
				if (count < num) {
					continue;
				}
				const choice = [];
				if (index == 0) {
					choice.push(list[1]);
				}
				if (index == 1) {
					choice.addArray([list[0], list[2]]);
				}
				if (index == 2) {
					choice.push(list[1]);
				}
				result.push({ type, choice });
			}
			return result;
		},
		init(player, skill) {
			player.addTip(
				skill,
				`${get.translation(skill)} ${get
					.info(skill)
					.getInfo(player)
					.map(i => get.info(skill).choices[i].intro)
					.join("/")}`
			);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const list = get.info("dcbeizhu").getList(player);
			return list.flatMap(item => item.choice).some(item => item !== "discard" || player.countCards("he") >= player.getStorage("dcbeizhu").indexOf("discard") + 1);
		},
		async cost(event, trigger, player) {
			const list = get.info("dcbeizhu").getList(player);
			const storage = player.getStorage("dcbeizhu");
			const enable = list.flatMap(item => item.choice).filter(item => item !== "discard" || player.countCards("he") >= storage.indexOf("discard") + 1);
			const choiceList = [],
				controls = [];
			const map = {
				damage: "受到X点无来源伤害",
				discard: "弃置X张牌",
				draw: "摸X张牌",
			};
			const choiceMap = new Map([]);
			for (const [index, type] of storage.entries()) {
				const num = index + 1;
				const func = (type, num) => map[type].replace(/X/g, type == "damage" ? num : get.cnNumber(num));
				let str = func(type, num);
				if (enable.includes(type)) {
					const control = `选项${get.cnNumber(num, true)}`;
					if (index == 0) {
						choiceMap.set(control, [[storage[2], 3]]);
						str += `，然后令一名角色${func(storage[2], 3)}`;
					}
					if (index == 1) {
						const achieved = list.map(item => item.type);
						const choice = [];
						if (achieved.includes(storage[2])) {
							choice.push([storage[0], 1]);
						}
						if (achieved.includes(storage[0])) {
							choice.push([storage[2], 3]);
						}
						choiceMap.set(control, choice);
						if (choice.length === 1) {
							const [item, index] = choice[0];
							str += `，然后令一名角色${func(item, index)}`;
						} else if (choice.length > 1) {
							const names = choice.map(choice => {
								const [item, index] = choice;
								return func(item, index);
							});
							str += `，然后令一名角色${names.join("或")}`;
						}
					}
					if (index == 2) {
						choiceMap.set(control, [[storage[0], 1]]);
						str += `，然后令一名角色${func(storage[0], 1)}`;
					}
					controls.push(control);
					choiceList[index] = str;
				} else {
					choiceList[index] = `<span style="opacity:0.5; ">${str}</span>`;
				}
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					choiceList,
					prompt: `备诛：你可以…`,
					choiceMap,
					ai() {
						const { player, choiceMap } = get.event();
						const storage = player.getStorage("dcbeizhu");
						let list = _status.event.controls.slice(0);
						const map = {
							draw: (target, player) => get.effect(target, { name: "draw" }, player, player),
							damage: (target, player) => get.damageEffect(target, player, player),
							discard: (target, player) => get.effect(target, { name: "guohe_copy2" }, player, player),
						};
						const gett = choice => {
							if (choice == "cancel2") {
								return 0.1;
							}
							let max = 0,
								func = {
									选项一: target => {
										max = map[storage[0]](player, player) + map[storage[1]](target, player) * 3;
									},
									选项二: target => {
										max = map[storage[1]](player, player) * 2 + Math.max(...choiceMap.get("选项二").map(item => map[item[0]](target, player) * item[1]));
									},
									选项三: target => {
										max = map[storage[2]](player, player) * 3 + map[storage[1]](target, player);
									},
								}[choice];
							game.countPlayer(func);
							return max;
						};
						return list.sort((a, b) => gett(b) - gett(a))[0];
					},
				})
				.forResult();
			if (result?.control !== "cancel2") {
				const index = ["选项一", "选项二", "选项三"].indexOf(result.control);
				event.result = {
					bool: true,
					cost_data: [index, storage[index], choiceMap.get(result.control), result.control],
				};
			}
		},
		async content(event, trigger, player) {
			let [num, control, lasts] = event.cost_data;
			await lib.skill.dcbeizhu.choices[control].content(player, num + 1);
			lasts = lasts.filter(([item, index]) => item !== "discard" || game.hasPlayer(current => current.countCards("he") >= index));
			if (!lasts?.length) {
				return;
			}
			const map = {
				damage: "受到X点无来源伤害",
				discard: "弃置X张牌",
				draw: "摸X张牌",
			};
			const func = (type, num) => map[type].replace(/X/g, type == "damage" ? num : get.cnNumber(num));
			let result, item, index;
			if (lasts.length > 1) {
				const choices = lasts.map(([item, index]) => [item, `令其${func(item, index)}`]);
				result = await player
					.chooseButtonTarget({
						createDialog: [`备诛：请选择一名角色`, [choices, "textbutton"]],
						forced: true,
						filterTarget(card, player, target) {
							if (ui.selected.buttons[0].link === "discard") {
								return target.countCards("he");
							}
							return true;
						},
						canHidden: true,
						lasts,
						ai1(button) {
							const link = button.link;
							const { player, lasts } = get.event();
							let max = -Infinity,
								best;
							for (const [item, index] of lasts) {
								const targets = game.filterPlayer(target => item !== "discard" || target.hasCards("he"));
								const num = Math.max(...targets.map(target => lib.skill.dcbeizhu.choices[item].ai_effect(target, player, index)));
								if (num > max) {
									max = num;
									best = item;
								}
							}
							return link == best ? 2 : 1;
						},
						ai2(target) {
							const { player, lasts } = get.event();
							const [item, index] = lasts.find(([item]) => item === ui.selected.buttons[0].link);
							return lib.skill.dcbeizhu.choices[item].ai_effect(target, player, index);
						},
					})
					.forResult();
			} else {
				[item, index] = lasts[0];
				result = await player
					.chooseTarget({
						prompt: `备诛：请选择一名角色`,
						prompt2: `令其${func(item, index)}`,
						forced: true,
						filterTarget(card, player, target) {
							if (get.event().item === "discard") {
								return target.countCards("he");
							}
							return true;
						},
						item,
						index,
						ai(target) {
							const { player, item, index } = get.event();
							return lib.skill.dcbeizhu.choices[item].ai_effect(target, player, index);
						},
					})
					.forResult();
			}
			if (result?.bool) {
				if (result.links?.length) {
					item = result.links[0];
					index = lasts.find(i => i[0] == item)[1];
				}
				const [target] = result.targets;
				await lib.skill.dcbeizhu.choices[item].content(target, index);
			}
		},
		mark: true,
		intro: {
			content(storage, player) {
				const info = lib.skill.dcbeizhu.getInfo(player);
				const map = {
					damage: "受到X点伤害",
					discard: "弃置X张牌",
					draw: "摸X张牌",
				};
				const lines = info.map((type, index) => {
					const num = index + 1;
					const func = (type, num) => map[type].replace(/X/g, type == "damage" ? num : get.cnNumber(num));
					return `${num}.${func(type, num)}`;
				});
				return `当前备诛条件：<br><li>${lines.join("<li>")}`;
			},
		},
		choices: {
			damage: {
				intro: "受伤",
				ai_effect(target, player, num) {
					return get.damageEffect(target, player, player) * num;
				},
				async content(player, num = 1) {
					await player.damage(num, "nosource");
				},
			},
			discard: {
				intro: "弃牌",
				ai_effect(target, player, num) {
					return get.effect(target, { name: "guohe_copy2" }, player, player) * num;
				},
				async content(player, num) {
					await player.chooseToDiscard(num, "he", true, "allowChooseAll");
				},
			},
			draw: {
				intro: "摸牌",
				ai_effect(target, player, num) {
					return get.effect(target, { name: "draw" }, player, player) * num;
				},
				async content(player, num = 1) {
					await player.draw(num);
				},
			},
		},
		group: "dcbeizhu_switch",
		subSkill: {
			switch: {
				audio: "dcbeizhu",
				trigger: { player: "phaseBegin" },
				async cost(event, trigger, player) {
					const storage = player.getStorage("dcbeizhu", ["damage", "discard", "draw"]);
					const choiceList = [];
					const map = {
						damage: "受到X点伤害",
						discard: "弃置X张牌",
						draw: "摸X张牌",
					};
					for (const [index, type] of storage.entries()) {
						const num = index + 1;
						const func = (type, num) => map[type].replace(/X/g, type == "damage" ? num : get.cnNumber(num));
						let str = func(type, num);
						choiceList.push(`第${get.cnNumber(num, true)}项：${str}`);
					}
					const result = await player
						.chooseControl({
							choiceList,
							prompt: `备诛：你可以交换相邻的两项`,
							controls: ["交换前两项", "交换后两项", "cancel2"],
							storage,
							displayIndex: false,
							ai() {
								const storage = get.event().storage;
								if (storage.indexOf("damage") === 0) {
									return "交换前两项";
								} else if (storage.indexOf("damage") === 1) {
									return "交换后两项";
								} else if (storage[0] !== "discard") {
									return "交换前两项";
								}
								return "cancel2";
							},
						})
						.forResult();
					if (!result?.control || result.control === "cancel2") {
						return false;
					}
					event.result = {
						bool: true,
						cost_data: result.control,
					};
				},
				async content(event, trigger, player) {
					const skill = "dcbeizhu";
					const control = event.cost_data;
					const map = player.getStorage(skill, ["damage", "discard", "draw"]);
					if (control === "交换前两项") {
						player.setStorage(skill, [map[1], map[0], map[2]]);
					} else {
						player.setStorage(skill, [map[0], map[2], map[1]]);
					}
					player.addTip(
						skill,
						`${get.translation(skill)} ${get
							.info(skill)
							.getInfo(player)
							.map(i => get.info(skill).choices[i].intro)
							.join("/")}`
					);
				},
			},
		},
	},
};

export const translate = {
	dc_sunjun: "新杀孙峻",
	dc_sunjun_prefix: "新杀",
	dcbeizhu: "备诛",
	dcbeizhu_info: `每回合结束时，若你本回合累计满足过以下一项，你可以执行与之相邻的一项，然后令一名角色执行剩余的一项：1.至少受到序号数点伤害；2.至少弃置序号数张牌；3.至少摸序号数张牌。<br>你的回合开始时，你可以交换两个相邻的选项。`,
	"#dcbeizhu1": "待言者死尽，天下便无敢谤我之人！",
	"#dcbeizhu2": "刀甲在侧，公主在榻，天子不敢垂裳！",
	"#dc_sunjun:die": "我峻，杀元逊者弟綝！",
};

export const dynamicTranslate = {
	dcbeizhu(player) {
		const storage = player.getStorage("dcbeizhu", ["damage", "discard", "draw"]);
		const map = {
			damage: "受到序号数点伤害",
			discard: "弃置序号数张牌",
			draw: "摸序号数张牌",
		};
		return `每回合结束时，若你本回合累计满足过以下一项，你可以执行与之相邻的一项，然后令一名角色执行剩余的一项：${storage
			.map((type, index) => {
				return `${index + 1}.${map[type]}`;
			})
			.join("；")}。你的回合开始时，你可以交换两个相邻的选项。`;
	},
};

export const characterTitle = {
	dc_sunjun: "骄矜险害",
};

export const rank = "am";

export const rarity = "epic";
