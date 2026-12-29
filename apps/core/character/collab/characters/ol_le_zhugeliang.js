import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_le_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["oljiangwu", "olxinghan"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//乐诸葛亮
	oljiangwu: {
		audio: 2,
		forced: true,
		//要自定义战法池子的可以改这个（）
		zhanfaMap: (() => {
			const list = lib.zhanfa.getList();
			const map = Object.groupBy(list, i => lib.zhanfa.getRarity(i, true));
			return map;
		})(),
		trigger: { global: ["roundStart", "roundEnd"] },
		filter(event, player) {
			if (event.name == "phase") {
				return game.roundNumber == 1;
			}
			return true;
		},
		async content(event, trigger, player) {
			//判断是不是首轮的变量，后面有大用（）
			const isFirst = trigger.name == "phase";
			const targets = [player];
			//真人和人机区分开，人机优先执行
			const locals = targets.slice();
			const humans = targets.filter(current => current === game.me || current.isOnline());
			locals.removeArray(humans);
			const map = get.info(event.name).zhanfaMap;
			//分配好每个人的“商品”
			const shopMap = new Map();
			targets.forEach(target => {
				shopMap.set(target, {
					rare: map["rare"]
						.concat(map["common"])
						.filter(i => !player.hasZhanfa(i))
						.randomGets(2),
					epic: map["epic"].filter(i => !player.hasZhanfa(i)).randomGets(2),
					legend: map["legend"].filter(i => !player.hasZhanfa(i)).randomGets(2),
				});
			});
			//所有对话框都应该分配同一个id
			const videoId = lib.status.videoId++;
			const pay = (player, cost) => {
				const nocost = player.hasMark("olxinghan_nocost");
				if (game.online) {
					const name = nocost ? "olxinghan_nocost" : "danqi_hufu";
					const rest = player.countMark(name) - (nocost ? 1 : cost);
					if (rest > 0) {
						player.storage[name] = rest;
					} else {
						delete player.storage[name];
					}
					player.updateMarks();
					return true;
				}
				if (nocost) {
					player.removeMark("olxinghan_nocost", 1, false);
				} else if (player.countMark("danqi_hufu") >= cost) {
					player.removeMark("danqi_hufu", cost);
				} else {
					return false;
				}
				player.updateMarks("danqi_hufu");
				player.updateMarks("olxinghan_nocost");
				return true;
			};
			const chooseButton = (player, shopMap, isFirst, videoId, pay) => {
				const map = shopMap.get(player);
				//创建神秘对话框
				const dialog = ui.create.dialog(
					...[
						[[`讲武：${isFirst ? "获得三个不同价值的战法" : "请选择要购买的战法"}`], "addNewRow"],
						[
							dialog => {
								const getCost = rarity => {
									return { rare: 1, epic: 2, legend: 3 }[rarity];
								};
								const column = 6;
								const contentx = ui.create.div(".content", dialog.content);
								//另外创建一个容器修改布局，避免把提示也纳入布局中
								contentx.css({
									width: "fit-content",
									margin: "auto",
									//grid布局
									display: "grid",
									gridTemplateColumns: `repeat(${column}, 1fr)`,
									//flex布局
									/*display: "flex",
									justifyContent: "center",
									flexWrap: "wrap",*/
								});
								//每个图片和tdnodes算一组buttons且按列分布；再作为子元素放进新容器
								for (const rarity in map) {
									for (const id of map[rarity]) {
										const div = ui.create.div(".buttons", contentx);
										const button = ui.create.button([`zf_${rarity}`, null, id], "vcard", div);
										div.css({
											//flex布局要加上这个width
											//width: "fit-content",
											display: "flex",
											flexDirection: "column",
											alignItems: "center",
										});
										//让战法卡牌强制亮起
										button.style.setProperty("opacity", "1");
										const cost = getCost(rarity);
										const purchase = ui.create.button([[cost, rarity, id, button], `${cost}虎符`], "tdnodes", div);
										dialog.buttons = dialog.buttons.concat([purchase]);
									}
								}
							},
							"handle",
						],
					]
				);
				//id千万别忘了
				dialog.videoId = videoId;
				//主机视角的人机记得隐藏对话框，不然遇到美化可能喜提一堆棍母对话框（）
				if (player != game.me) {
					dialog.style.display = "none";
				}
				//真正执行选择的部分
				const next = player.chooseButton({
					dialog,
					filterButton(button) {
						const { isFirst, player, selectedZhanfa } = get.event();
						const [cost, rarity, id] = button.link;
						if (isFirst) {
							//开局不能选相同价值的战法
							return !selectedZhanfa.some(i => i.link[1] == rarity);
						} else if (player.hasMark("olxinghan_nocost")) {
							return true;
						} else {
							return player.countMark("danqi_hufu") >= cost;
						}
					},
					ai(button) {
						//ai优先拿高价值（
						const val = get.value({ name: button.link[2] });
						if (get.event().isFirst) {
							return val;
						}
						return val - 6;
					},
					processAI() {
						//processAI模拟点击行为；牢鬼不要再骂了喵
						const { dialog } = get.event();
						let result = { bool: false, links: [] };
						game.check();
						while (ai.basic.chooseButton(get.event().ai)) {
							ui.click.ok();
							if (get.selectableButtons().length) {
								game.check();
							} else {
								break;
							}
						}
						const { selectedZhanfa } = get.event();
						if (selectedZhanfa.length) {
							result = { buttons: selectedZhanfa, confirm: "ok", bool: true, links: selectedZhanfa.map(i => i.link.slice(1, 3)) };
						}
						return result;
					},
					selectButton: 1,
					forced: isFirst,
				});
				next.set("closeDialog", false);
				//是否继续选择，false则直接结束事件
				next.set("goon", !isFirst ? () => true : event => event.selectedZhanfa.length < 3);
				next.set("_global_waiting", true);
				next.set("isFirst", isFirst);
				//另外用来存已经选择过的按钮，因为ui.selected.buttons每次确认后都会移除，不能作为最终结果
				next.set("selectedZhanfa", []);
				next.set("custom", {
					//覆盖点击逻辑实现一个chooseButton事件多次点击确认
					replace: {
						window() {},
						button(button) {
							if (!_status.event.isMine()) {
								return;
							}
							if (button.classList.contains("selectable") == false) {
								return;
							}
							if (button.classList.contains("selected")) {
								ui.selected.buttons.remove(button);
								button.classList.remove("selected");
							} else {
								button.classList.add("selected");
								ui.selected.buttons.add(button);
							}
							game.check();
						},
						confirm(bool) {
							const event = get.event();
							const resume = () => {
								if (ui.confirm) {
									ui.confirm.close();
								}
								event.result = {
									buttons: event.selectedZhanfa.slice(),
									/*cards: ui.selected.cards.slice(),
									targets: ui.selected.targets.slice(),*/
									confirm: "ok",
									bool: true,
									links: event.selectedZhanfa.map(i => i.link.slice(1, 3)),
								};
								game.uncheck();
								game.resume();
							};
							if (bool == true) {
								const { player, goon, dialog, isFirst } = event;
								const button = ui.selected.buttons.slice().reverse()[0];
								if (button && !event.selectedZhanfa.includes(button)) {
									const [cost, rarity, id, buttonx] = button.link;
									event.selectedZhanfa.add(button);
									//移除按钮，同时改变按钮样式
									dialog.buttons.remove(button);
									ui.selected.buttons.remove(button);
									button.classList.add("unselectable");
									button.classList.remove("selectable");
									button.classList.add("selected");
									button.innerHTML = "<span>已购买</span>";
									buttonx.style.setProperty("opacity", "0.5");
									//发回主机tempResult实现客机立即addZhanfa而不是等事件结束再add
									if (game.online) {
										if (!isFirst) {
											pay(player, cost);
										}
										game.send("tempResult", button.link.slice(1, 3));
									} else if (isFirst || pay(player, cost)) {
										//主机就直接执行了（）；付不起就不发（removeMark 在余量不足时会静默不减，等于白送）
										player.addZhanfa(id);
									}
								}
								if (!goon(event) || !button) {
									resume();
								} else {
									if (ui.confirm) {
										ui.confirm.close();
									}
									game.check();
								}
							} else {
								resume();
							}
						},
					},
					add: {},
				});
				return next;
			};
			//要发送出去让玩家选择的函数（
			const send = (chooseButton, ...args) => {
				chooseButton(...args);
				game.resume();
			};

			//让读条不消失
			event._global_waiting = true;
			let time = 10000;
			if (lib.configOL && lib.configOL.choose_timeout) {
				time = parseInt(lib.configOL.choose_timeout) * 1000;
			}
			targets.forEach(current => current.showTimer(time));
			const gainMap = new Map();
			const args = [shopMap, isFirst, videoId, pay];
			const getCost = rarity => {
				return { rare: 1, epic: 2, legend: 3 }[rarity];
			};
			//返回处理事件结果的函数
			const solve = function (resolve, reject) {
				return (result, player) => {
					if (Array.isArray(result)) {
						//这里是处理tempResult的流程
						const [rarity, id] = result;
						//客机报上来的购买，主机自己再结一次账：付不起就整笔作废（客机那份余量可能是旧的）
						if (!isFirst && !pay(player, getCost(rarity))) {
							return;
						}
						gainMap.set(player, (gainMap.get(player) || []).concat([result]));
						player.addZhanfa(id);
					} else if (result == "ai") {
						//处理真人玩家中途离线
						if (isFirst) {
							const unselected = ["rare", "epic", "legend"].removeArray((gainMap.get(player) || []).map(i => i[0]));
							const map = shopMap.get(player);
							if (unselected.length) {
								unselected.forEach(i => {
									const id = map[i].randomGet();
									gainMap.set(player, (gainMap.get(player) || []).concat([[lib.zhanfa.getRarity(id)], id]));
									player.addZhanfa(id);
								});
							}
						}
						resolve();
					} else {
						//正常保留结果
						gainMap.set(player, result.links);
						resolve();
					}
				};
			};
			//开始执行
			await Promise.all(
				//人机先行
				locals
					.randomSort()
					.concat(humans)
					.map(current => {
						return new Promise((resolve, reject) => {
							const solver = solve(resolve, reject);
							if (current.isOnline()) {
								//处理客机
								current.send(send, chooseButton, current, ...args);
								current.wait(solver);
							} else {
								const next = chooseButton(current, ...args);
								if (current == game.me) {
									//处理主机
									if (_status.connectMode) {
										game.me.wait(solver);
									}
									return next.forResult().then(result => {
										if (_status.connectMode) {
											game.me.unwait(result);
										} else {
											solver(result, current);
										}
									});
								} else {
									//处理人机
									return next.forResult().then(result => solver(result, current));
								}
							}
						});
					})
			).catch(() => {});
			//统一关闭对话框
			game.broadcastAll("closeDialog", videoId);
			delete event._global_waiting;
			targets.forEach(current => current.hideTimer());
		},
		group: ["oljiangwu_hufu"],
		subSkill: {
			hufu: {
				audio: "oljiangwu",
				forced: true,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					player.addMark("danqi_hufu");
				},
			},
		},
	},
	olxinghan: {
		audio: 2,
		limited: true,
		enable: "phaseUse",
		filter(event, player) {
			return player.getStorage("zhanfa").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				const dialog = ui.create.dialog("兴汉：请选择要移去的战法", "hidden");
				dialog.add([player.getStorage("zhanfa").map(i => [lib.zhanfa.getRarity(i), null, i]), "vcard"]);
				return dialog;
			},
			select: [1, Infinity],
			check(button) {
				const card = { name: button.link[2] };
				if (ui.selected.buttons.length < 2) {
					return 7.5 - get.value(card);
				} else {
					return 6 - get.value(card);
				}
			},
			backup(links, player) {
				return {
					links: links.map(i => i[2]),
					audio: "olxinghan",
					skillAnimation: true,
					animationColor: "orange",
					async content(event, trigger, player) {
						player.awakenSkill("olxinghan");
						const { links } = get.info(event.name);
						links.forEach(i => player.removeZhanfa(i));
						player.addMark("olxinghan_nocost", links.length, false);
						["zf_dongfeng", "zf_qiaoqi"].slice(0, links.length).forEach(i => player.addZhanfa(i));
					},
				};
			},
		},
		ai: {
			combo: "oljiangwu",
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			nocost: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "购买的下#个战法无消耗",
				},
			},
			backup: {},
		},
	},
};

export const translate = {
	ol_le_zhugeliang: "乐诸葛亮",
	ol_le_zhugeliang_prefix: "乐",
	oljiangwu: "讲武",
	oljiangwu_info: "锁定技，首轮开始时，你选择三个价值不同的“战法”获得。若如此做，接下来的每轮结束后，你进行一次消耗“虎符”的“战法”选择。每名角色的回合结束时，你获得1枚“虎符”。",
	olxinghan: "兴汉",
	olxinghan_info: `限定技，出牌阶段，你可失去任意个战法，然后你购买的下等量个战法不消耗虎符，且你每以此法失去一个战法，依次获得以下一个专属战法：${get.poptip("zf_dongfeng")}、${get.poptip("zf_qiaoqi")}。`,
	"#oljiangwu1": "金戈耀长安，复光炎汉，当以武德昭日月。",
	"#oljiangwu2": "铁马临洛水，滚滚烽烟，尽是汉家驿马尘！",
	"#olxinghan1": "三兴之业，试问天下谁可阻？",
	"#olxinghan2": "威加海内兮归故乡，今得猛士兮守四方！",
	"#ol_le_zhugeliang:die": "四百年汉祚得续，哈哈哈哈臣可赴草庐旧约。",
};

export const characterTitle = {
	ol_le_zhugeliang: "大汉荣光",
};

export const rank = "am";

export const rarity = "epic";
