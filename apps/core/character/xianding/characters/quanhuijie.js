import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	quanhuijie: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dchuishu", "dcyishu", "dcligong"],
	},
};

export const skill = {
	//全惠解
	dchuishu: {
		audio: 2,
		frequent: true,
		getList(player) {
			if (!player.storage.dchuishu) {
				return [3, 1, 2];
			}
			return player.storage.dchuishu.slice(0);
		},
		trigger: { player: "phaseDrawEnd" },
		async content(event, trigger, player) {
			const list = lib.skill.dchuishu.getList(player);
			await player.draw(list[0]);
			player.addTempSkill("dchuishu_effect");
			await player.chooseToDiscard({
				position: "h",
				forced: true,
				selectCard: list[1],
			});
		},
		onremove: true,
		mark: true,
		intro: {
			markcount(storage, player) {
				const list = lib.skill.dchuishu.getList(player);
				return Math.max(...list);
			},
			content(storage, player) {
				const list = lib.skill.dchuishu.getList(player);
				return `摸牌阶段结束时，你可以摸[${list[0]}]张牌。若如此做：你弃置[${list[1]}]张手牌，且当你于本回合内弃置第[${list[2]}]+1张牌后，你从弃牌堆中获得[${list[2]}]张非基本牌。`;
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				audio: "dchuishu",
				trigger: {
					player: "loseAfter",
					global: "loseAsyncAfter",
				},
				filter(event, player) {
					const num = lib.skill.dchuishu.getList(player)[2];
					if (typeof num !== "number") {
						return false;
					}
					if (event.type !== "discard" || event.getlx === false) {
						return false;
					}
					const evt = event.getl(player);
					if (evt.cards2.length === 0) {
						return false;
					}
					let prev = 0;
					let goon = true;
					player.getHistory("lose", evt => {
						if (!goon || evt.type !== "discard") {
							return false;
						}
						prev += evt.cards2.length;
						if (evt === event || event.getParent() === event) {
							goon = false;
							return false;
						}
					});
					return prev > num && prev <= num + evt.cards2.length;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const num = lib.skill.dchuishu.getList(player)[2];
					const cards = [];
					for (let i = 0; i < num; i++) {
						const card = get.discardPile(card => get.type(card) !== "basic" && !cards.includes(card), "random");
						if (!card) {
							break;
						}
						cards.push(card);
					}
					if (cards.length) {
						await player.gain({
							cards,
							animate: "gain2",
						});
					}
				},
			},
		},
	},
	dcyishu: {
		audio: 2,
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			const evt = event.getl(player);
			if (!evt || !evt.cards2.length) {
				return false;
			}
			return !player.isPhaseUsing() && player.hasSkill("dchuishu", null, null, false);
		},
		async content(event, trigger, player) {
			const values = lib.skill.dchuishu.getList(player);
			const min = Math.min(...values);
			const max = Math.max(...values);
			const exps = ["摸牌数[", "弃牌数[", "目标牌数["];
			const choices_min = [];
			const choices_max = [];
			for (const [index, value] of values.entries()) {
				if (value === min) {
					choices_min.push(`${exps[index]}${min}]`);
				}
				if (value === max) {
					choices_max.push(`${exps[index]}${max}]`);
				}
			}
			let result;
			if (choices_min.length === 1 && choices_max.length === 1) {
				result = { bool: true, min: choices_min[0], max: choices_max[0] };
			} else {
				if (player.isUnderControl()) {
					game.swapPlayerAuto(player);
				}
				const switchToAuto = () => {
					_status.imchoosing = false;
					if (event.dialog) {
						event.dialog.close();
					}
					if (event.control) {
						event.control.close();
					}
					return Promise.resolve({
						bool: true,
						min: choices_min[0],
						max: choices_max[0],
					});
				};
				const chooseButton = (player, min, max) => {
					const deferred = Promise.withResolvers();
					const currentEvent = _status.event;
					player = player || currentEvent.player;
					if (!currentEvent._result) {
						currentEvent._result = {};
					}
					const dialog = ui.create.dialog("###易数：请选择更改的数值###令〖慧淑〗的一个最小数值+2并令一个最大数值-1", "forcebutton", "hidden");
					currentEvent.dialog = dialog;
					dialog.addText("最小值+2");
					const table = document.createElement("div");
					table.classList.add("add-setting");
					table.style.margin = "0";
					table.style.width = "100%";
					table.style.position = "relative";
					for (const choice of min) {
						const td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
						td.link = choice;
						table.appendChild(td);
						td.innerHTML = `<span>${choice}</span>`;
						td.addEventListener(lib.config.touchscreen ? "touchend" : "click", clickEvent => {
							if (_status.dragged) {
								return;
							}
							if (_status.justdragged) {
								return;
							}
							_status.tempNoButton = true;
							setTimeout(() => {
								_status.tempNoButton = false;
							}, 500);
							const target = clickEvent.currentTarget;
							const link = target.link;
							const current = target.parentNode.querySelector(".bluebg");
							if (current) {
								current.classList.remove("bluebg");
							}
							target.classList.add("bluebg");
							currentEvent._result.min = link;
						});
					}
					dialog.content.appendChild(table);
					dialog.addText("最大值-1");
					const table2 = document.createElement("div");
					table2.classList.add("add-setting");
					table2.style.margin = "0";
					table2.style.width = "100%";
					table2.style.position = "relative";
					for (const choice of max) {
						const td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
						td.link = choice;
						table2.appendChild(td);
						td.innerHTML = `<span>${choice}</span>`;
						td.addEventListener(lib.config.touchscreen ? "touchend" : "click", clickEvent => {
							if (_status.dragged) {
								return;
							}
							if (_status.justdragged) {
								return;
							}
							_status.tempNoButton = true;
							setTimeout(() => {
								_status.tempNoButton = false;
							}, 500);
							const target = clickEvent.currentTarget;
							const link = target.link;
							const current = target.parentNode.querySelector(".bluebg");
							if (current) {
								current.classList.remove("bluebg");
							}
							target.classList.add("bluebg");
							currentEvent._result.max = link;
						});
					}
					dialog.content.appendChild(table2);
					dialog.add("　　");
					currentEvent.dialog.open();
					currentEvent.switchToAuto = () => {
						currentEvent._result = {
							bool: true,
							min: min[0],
							max: max[0],
						};
						currentEvent.dialog.close();
						currentEvent.control.close();
						game.resume();
						_status.imchoosing = false;
						deferred.resolve(currentEvent._result);
					};
					currentEvent.control = ui.create.control("ok", () => {
						const result = currentEvent._result;
						if (!result.min || !result.max) {
							return;
						}
						result.bool = true;
						currentEvent.dialog.close();
						currentEvent.control.close();
						game.resume();
						_status.imchoosing = false;
						deferred.resolve(result);
					});
					for (const button of currentEvent.dialog.buttons) {
						button.classList.add("selectable");
					}
					game.pause();
					game.countChoose();
					return deferred.promise;
				};
				let next;
				if (event.isMine()) {
					next = chooseButton(player, choices_min, choices_max);
				} else if (event.isOnline()) {
					const deferred = Promise.withResolvers();
					event.player.send(chooseButton, event.player, choices_min, choices_max);
					event.player.wait(async result => {
						if (result === "ai") {
							result = await switchToAuto();
						}
						deferred.resolve(result);
					});
					game.pause();
					next = deferred.promise;
				} else {
					next = switchToAuto();
				}
				result = await next;
				game.resume();
			}
			if (!result.bool) {
				return;
			}
			const minName = result.min.slice(0, result.min.indexOf("["));
			const maxName = result.max.slice(0, result.max.indexOf("["));
			const names = ["摸牌数", "弃牌数", "目标牌数"];
			const list = lib.skill.dchuishu.getList(player);
			list[names.indexOf(minName)] += 2;
			list[names.indexOf(maxName)]--;
			game.log(player, "令", "#g【慧淑】", "中的", `#y${minName}`, "+2");
			game.log(player, "令", "#g【慧淑】", "中的", `#y${maxName}`, "-1");
			player.storage.dchuishu = list;
			player.markSkill("dchuishu");
			await game.delayx();
		},
		ai: { combo: "dchuishu" },
	},
	dcligong: {
		audio: 2,
		juexingji: true,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			if (!player.hasSkill("dchuishu")) {
				return false;
			}
			const list = lib.skill.dchuishu.getList(player);
			for (const num of list) {
				if (num >= 5) {
					return true;
				}
			}
			return false;
		},
		skillAnimation: true,
		animationColor: "wood",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			await player.removeSkills("dcyishu");
			let list;
			if (_status.characterlist) {
				list = [];
				for (const name of _status.characterlist) {
					if (lib.character[name][1] === "wu" && (lib.character[name][0] === "female" || lib.character[name][0] === "double")) {
						list.push(name);
					}
				}
			} else if (_status.connectMode) {
				list = get.charactersOL(name => lib.character[name][1] !== "wu" || (lib.character[name][0] !== "female" && lib.character[name][0] !== "double"));
			} else {
				list = get.gainableCharacters(info => info[1] === "wu" && (info[0] === "female" || info[0] === "double"));
			}
			const players = game.players.concat(game.dead);
			for (const current of players) {
				list.remove(current.name);
				list.remove(current.name1);
				list.remove(current.name2);
			}
			list = list.randomGets(4);
			const skills = [];
			for (const name of list) {
				skills.addArray(
					(lib.character[name][3] || []).filter(skill => {
						const info = get.info(skill);
						return info && !info.charlotte;
					})
				);
			}
			if (!list.length || !skills.length) {
				event.result = {
					bool: false,
					skills: [],
				};
				await player.draw(3);
				return;
			}
			if (player.isUnderControl()) {
				game.swapPlayerAuto(player);
			}
			const switchToAuto = () => {
				_status.imchoosing = false;
				event._result = {
					bool: true,
					skills: skills.randomGets(2),
				};
				if (event.dialog) {
					event.dialog.close();
				}
				if (event.control) {
					event.control.close();
				}
			};
			const chooseButton = (list, skills) => {
				const currentEvent = _status.event;
				if (!currentEvent._result) {
					currentEvent._result = {};
				}
				currentEvent._result.skills = [];
				const selectedSkills = currentEvent._result.skills;
				const dialog = ui.create.dialog("请选择获得至多两个技能", [list, "character"], "hidden");
				currentEvent.dialog = dialog;
				const table = document.createElement("div");
				table.classList.add("add-setting");
				table.style.margin = "0";
				table.style.width = "100%";
				table.style.position = "relative";
				for (const skill of skills) {
					const td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
					td.link = skill;
					table.appendChild(td);
					td.innerHTML = `<span>${get.translation(skill)}</span>`;
					td.addEventListener(lib.config.touchscreen ? "touchend" : "click", clickEvent => {
						if (_status.dragged) {
							return;
						}
						if (_status.justdragged) {
							return;
						}
						_status.tempNoButton = true;
						setTimeout(() => {
							_status.tempNoButton = false;
						}, 500);
						const target = clickEvent.currentTarget;
						const link = target.link;
						if (!target.classList.contains("bluebg")) {
							if (selectedSkills.length >= 2) {
								return;
							}
							selectedSkills.add(link);
							target.classList.add("bluebg");
						} else {
							target.classList.remove("bluebg");
							selectedSkills.remove(link);
						}
					});
				}
				dialog.content.appendChild(table);
				dialog.add("　　");
				dialog.open();

				currentEvent.switchToAuto = () => {
					currentEvent.dialog.close();
					currentEvent.control.close();
					game.resume();
					_status.imchoosing = false;
				};
				currentEvent.control = ui.create.control("ok", () => {
					currentEvent.dialog.close();
					currentEvent.control.close();
					game.resume();
					_status.imchoosing = false;
				});
				for (const button of currentEvent.dialog.buttons) {
					button.classList.add("selectable");
				}
				game.pause();
				game.countChoose();
			};
			if (event.isMine()) {
				chooseButton(list, skills);
				await game.pause();
			} else if (event.isOnline()) {
				event.player.send(chooseButton, list, skills);
				event.player.wait();
				game.pause();
				await game.pause();
			} else {
				switchToAuto();
			}
			const map = event.result || event._result;
			if (map.skills && map.skills.length) {
				//player.removeSkill('dchuishu');
				//for(var i of map.skills) player.addSkillLog(i);
				await player.changeSkills(map.skills, ["dchuishu"]);
				player.markAuto("zhuSkill_dcligong", map.skills);
				return;
			}
			await player.draw(3);
		},
		ai: {
			combo: "dchuishu",
		},
	},
};

export const translate = {
	quanhuijie: "全惠解",
	dchuishu: "慧淑",
	dchuishu_info: `摸牌阶段结束时，你可以摸[3]张牌。若如此做：你弃置[1]张手牌，且当你于本回合内弃置第[2]+1张牌后，你从弃牌堆中随机获得${get.poptip("dchuishu")}第三个括号数字张非基本牌。`,
	dcyishu: "易数",
	dcyishu_info: `锁定技，当你不因出牌阶段而失去牌后，你同时令{${get.poptip("dchuishu")}的中括号内最小的一个数字+2}且{${get.poptip("dchuishu")}的中括号内最大的一个数字-1}。`,
	dcligong: "离宫",
	dcligong_info: `觉醒技，准备阶段，若${get.poptip("dchuishu")}的中括号内有不小于5的数字，则你加1点体力上限，回复1点体力并失去${get.poptip("dcyishu")}。系统随机检索四张吴势力的女性武将牌，然后你选择一项：⒈摸三张牌。⒉失去${get.poptip("dchuishu")}，然后获得这些武将牌上的任意两个非Charlotte技能。`,
	"#dchuishu1": "心有慧镜，善解百般人意。",
	"#dchuishu2": "袖着静淑，可揾夜阑之泪。",
	"#dcyishu1": "此命由我，如织之数可易。",
	"#dcyishu2": "易天定之数，结人定之缘。",
	"#dcligong1": "伴君离高墙，日暮江湖远。",
	"#dcligong2": "巍巍宫门开，自此不复来。",
	"#quanhuijie:die": "妾有愧于陛下……",
};

export const dynamicTranslate = {
	dchuishu(player) {
		var list = lib.skill.dchuishu.getList(player);
		return "摸牌阶段结束时，你可以摸[" + list[0] + "]张牌。若如此做：你弃置[" + list[1] + "]张手牌，且当你于本回合内弃置第[" + list[2] + `]+1张牌后，你从弃牌堆中随机获得${get.poptip("dchuishu")}第三个括号数字张非基本牌。`;
	},
};

export const characterTitle = {
	quanhuijie: "春早宫深",
};

export const characterIntro = {
	quanhuijie: "全皇后（244年－301年），吴郡钱塘（今浙江杭州）人，吴废帝孙亮的皇后，全尚之女，母孙恭之女。吴大帝长女全公主的侄孙女。赤乌十三年（250年），因全公主推荐全氏被册为孙亮的太子妃，建兴二年（253年），全氏被立为皇后。太平三年（258年），孙亮被权臣孙綝贬为会稽王，全皇后也一同贬为会稽王夫人。永安三年（260年），全皇后随夫到侯官，孙亮在途中死去，全皇后在侯官居住二十余年，吴亡后返回吴郡，永宁元年（301年）去世。",
};

export const rank = "bp";

export const rarity = "rare";
