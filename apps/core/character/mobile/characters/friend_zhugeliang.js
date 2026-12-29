import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	friend_zhugeliang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["friendyance", "friendfangqiu", "friendzhugelianggongli"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//牢又寄 —— 诸葛亮
	friendyance: {
		audio: 7,
		trigger: {
			global: "roundStart",
			player: "phaseZhunbeiBegin",
		},
		filter(event, player, name) {
			if (name == "roundStart") {
				return game.roundNumber === 1;
			}
			return true;
		},
		check(event, player, name) {
			return name !== "roundStart";
		},
		round: 1,
		popup: false,
		logAudio: index => (typeof index === "number" ? "friendyance" + index + ".mp3" : 1),
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt2(event.skill),
					[
						[
							["trick", `从牌堆中随机获得一张锦囊牌`],
							["minigame", `执行“卧龙演策”`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					if (button.link !== "minigame") {
						return true;
					}
					const player = get.player();
					return typeof player.storage.friendyance !== "number" || player.hasMark("friendyance");
				})
				.set("ai", button => {
					const { triggername } = get.event();
					if (triggername === "roundStart") {
						return 0;
					}
					return button.link === "minigame" ? 2 : 1;
				})
				.set("triggername", event.triggername)
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result,
			};
		},
		async content(event, trigger, player) {
			const {
				cost_data: {
					links: [choice],
				},
			} = event;
			player.logSkill("friendyance", null, null, null, [choice === "trick" ? null : get.rand(2, 3)]);
			if (choice === "trick") {
				const card = get.cardPile2(c => get.type2(c) === "trick");
				if (card) {
					await player.gain(card, "draw");
				} else {
					player.chat("一无所获");
				}
			} else {
				await lib.skill.friendyance.minigame(event, trigger, player);
			}
		},
		marktext: "策",
		intro: { content: "初始可预测#次" },
		async minigame(event, trigger, player) {
			await event.trigger("friendyance_minigameBegin");
			if (typeof player.storage.friendyance !== "number") {
				let bool = player.hasSkill("friendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_pangtong");
				player.addMark("friendyance", 3 + bool, false);
			}
			const num = player.countMark("friendyance");
			if (!num) {
				return;
			}
			player.addSkill("friendyance_record");
			const storage = player.storage["friendyance_record"];
			const { control } = await player
				.chooseControl("颜色预测", "类型预测")
				.set("prompt", "卧龙演策：请选择预测方式")
				.set("ai", () => get.rand(0, 1))
				.forResult();
			const type = lib.inpile.map(c => get.type2(c)).unique();
			const color = Object.keys(lib.color).filter(color => color !== "none");
			const list = [];
			if (control === "颜色预测") {
				list.addArray(color);
				storage[2] = "color";
			} else {
				list.addArray(type);
				storage[2] = "type2";
			}
			const dialog = ["卧龙演策：请进行你的预测"];
			for (const i of Array.from({ length: num }, (_, k) => k)) {
				const button = list.map(c => [`${c}_${i}`, get.translation(c)]);
				dialog.push(`<div class="text center">第${get.cnNumber(i + 1, true)}张牌的预测</div>`);
				dialog.push([button, "tdnodes"]);
			}
			const { links } = await player
				.chooseButton(dialog, get.select(num))
				.set("forced", true)
				.set("filterButton", button => {
					return parseInt(button.link.at(-1)) === ui.selected.buttons.length;
				})
				.set("ai", () => 1 + Math.random())
				.forResult();
			if (!links?.length) {
				return;
			}
			for (const i of links) {
				storage[1].push(i.replace(`_${i.at(-1)}`, ""));
			}
			storage[3] = links.length;
			player.markSkill("friendyance_record");
			await event.trigger("friendyance_minigame");
		},
		subSkill: {
			record: {
				charlotte: true,
				init(player, skill) {
					player.storage[skill] = [[], [], null, null, null]; //猜对与否、猜测、猜测类别、猜测次数、是否展示
				},
				onremove: true,
				mark: true,
				marktext: "阵",
				intro: {
					name: "卧龙演策",
					markcount: () => 0,
					content([trrList, gussList, type, num, show], player) {
						if (!show && !player.isUnderControl(true)) {
							return "天机可知却不可说...";
						}
						return [
							"剩余猜测：" + get.translation(gussList),
							"猜测进度：" +
								trrList
									.map(i => (i ? "正确" : "错误"))
									.concat(Array.from({ length: num - trrList.length }, () => "未知"))
									.join("、"),
						]
							.map(str => "<li>" + str)
							.join("<br>");
					},
				},
				mod: {
					aiOrder(player, card, num) {
						if (num > 0) {
							const storage = player.getStorage("friendyance_record");
							if (storage[0]?.length === storage[3]) {
								return;
							}
							if (player.hasSkill("friendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_xushu") && storage[0].length === 0) {
								return;
							}
							return get[storage[2]](card) === storage[1][storage[0].length] ? num + 1145141919810 : num * 0.00001;
						}
					},
				},
				group: "friendyance_check",
			},
			check: {
				charlotte: true,
				trigger: {
					global: "useCard",
					player: "friendyance_minigameBegin",
				},
				filter(event, player) {
					const storage = player.getStorage("friendyance_record");
					return event.name !== "useCard" || storage[0].length < storage[3];
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const storage = player.getStorage("friendyance_record");
					const num = trigger.name === "useCard" && storage[4] ? 1 : 0;
					if (trigger.name === "useCard") {
						const i = storage[1][storage[0].length];
						if (get[storage[2]](trigger.card) === i || (player.hasSkill("friendzhugelianggongli") && get.info("friendgongli").isFriendOf(player, "friend_xushu") && storage[0].length === 0)) {
							player.popup("预测正确", "wood");
							game.log(player, "预测", "#y正确");
							storage[0].push(true);
							if (storage[0].filter(b => b === true).length <= 5) {
								await player.draw("nodelay");
							}
						} else {
							player.popup("预测错误", "fire");
							game.log(player, "预测", "#r错误");
							storage[0].push(false);
						}
						player.markSkill("friendyance_record");
					}
					if (trigger.name !== "useCard" || storage[0].length === storage[3]) {
						const trueArr = storage[0].filter(b => b === true);
						if (trueArr.length === 0) {
							player.logSkill("friendyance", null, null, null, [4]);
							await player.loseHp(1 + num);
							player.removeMark("friendyance", 1 + num, false);
						}
						if (trueArr.length * 2 < storage[3]) {
							if (trueArr.length !== 0) {
								player.logSkill("friendyance", null, null, null, [5]);
							}
							if (player.hasCard(card => lib.filter.cardDiscardable(card, player), "he")) {
								await player.chooseToDiscard(1 + num, "he", true);
							}
						} else {
							player.logSkill("friendyance", null, null, null, [trueArr.length === storage[3] ? 7 : 6]);
							const choice = storage[2] == "color" ? Object.keys(lib.color).filter(color => color !== "none") : lib.inpile.map(name => get.type2(name)).unique();
							const control =
								choice.length > 1
									? (
											await player
												.chooseControl(choice)
												.set("ai", () => {
													return get.event().controls.randomGet();
												})
												.set("prompt", `请选择获得牌的条件`)
												.forResult()
										).control
									: choice[0];
							let gains = [];
							while (gains.length < 1 + num) {
								const card = get.cardPile2(card => {
									if (gains.includes(card)) {
										return false;
									}
									return get[storage[2]](card) === control;
								});
								if (card) {
									gains.push(card);
								} else {
									break;
								}
							}
							if (gains.length) {
								await player.gain(gains, "draw");
							} else {
								player.chat("一无所获");
							}
							if (trueArr.length === storage[3]) {
								await player.draw(2 + num);
								if (player.countMark("friendyance") < 7) {
									player.addMark("friendyance", Math.min(7 - player.countMark("friendyance"), 1 + num), false);
								}
								if (storage[4] && storage[3] >= 3) {
									player.logSkill("friendfangqiu", null, null, null, [3]);
									player.restoreSkill("friendfangqiu");
								}
							}
						}
						player.removeSkill("friendyance_record");
					}
				},
			},
		},
	},
	friendfangqiu: {
		audio: 3,
		logAudio: index => (typeof index === "number" ? "friendfangqiu" + index + ".mp3" : 2),
		limited: true,
		trigger: { player: "friendyance_minigame" },
		check(event, player) {
			return _status.currentPhase === player;
		},
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const storage = player.getStorage("friendyance_record");
			storage[4] = true;
			player.popup(storage[1]);
			game.log(player, "的预测为", "#g" + get.translation(storage[1]));
		},
		ai: { combo: "friendyance" },
	},
	friendzhugelianggongli: {
		audio: 2,
		locked: true,
		ai: { combo: "friendyance" },
	},
};

export const translate = {
	friend_zhugeliang: "友诸葛亮",
	friend_zhugeliang_prefix: "友",
	friendyance: "演策",
	friendyance_minigame: "卧龙演策",
	friendyance_minigame_info: ["执行者声明“颜色”或“类别”，然后选择猜测接下来X张连续被使用的牌的对应颜色或类别，X初始为3，至多为7，当接下来的X张牌被使用时，你每猜对一次则摸一张牌，且单次“卧龙演策”至多摸五张牌。", "单次“卧龙演策”的所有猜测均被验证后，或执行者发起下一次“卧龙演策”时，若本次“卧龙演策”猜测正确的次数为：<br>" + ["0，执行者失去[1]点体力，其X数值-[1]", "不足X的一半，执行者弃置[1]张牌", "超过X的一半，执行者根据自己本次声明的猜测方式从牌堆中获得[1]张符合类别的牌", "X，执行者摸[2]张牌，其X数值+[1]"].map(str => "<li>" + str).join("；<br>") + "。"].join("<br>"),
	friendyance_info: `每轮限一次，首轮开始时或准备阶段，你可以选择一项：①从牌堆中随机获得一张锦囊牌；②执行${get.poptip("friendyance_minigame")}。`,
	friendfangqiu: "方遒",
	friendfangqiu_info: `限定技，当你执行${get.poptip("friendyance_minigame")}后，你可以展示你的${get.poptip("friendyance_minigame")}预测。若如此做，本次${get.poptip("friendyance_minigame")}的预测全部验证后，执行“[]”中效果的值均+1，然后若${get.poptip("friendyance_minigame")}预测的牌数大于等于3且预测全部正确，该技能可以再次发动。`,
	friendzhugelianggongli: "共砺",
	friendzhugelianggongli_info: `锁定技，若友庞统在场且确认与你阵营一致，你执行${get.poptip("friendyance_minigame")}初始可预测的牌数+1；若友徐庶在场且确认与你阵营一致，你执行${get.poptip("friendyance_minigame")}预测的第一张牌的结果始终视为正确。`,
	"#friendyance1": "以今日之时局，唯以此策解之。",
	"#friendyance2": "今世变化难测，需赖以演策之术。",
	"#friendyance3": "百策百中，勤在推演而已。",
	"#friendyance4": "哎，算计百般，终是徒劳。",
	"#friendyance5": "吾已尽全力，奈何老天仍胜我一筹。",
	"#friendyance6": "未思周密，使敌有残喘之机。",
	"#friendyance7": "所谓算无遗策，亦不过如此而已。",
	"#friendfangqiu1": "一举可成之事，何必再增变数。",
	"#friendfangqiu2": "破敌便在此刻，吾等勿负良机。",
	"#friendfangqiu3": "哈哈哈哈，果不出我所料。",
	"#friendzhugelianggongli1": "其志远兮，当与诤友共进。",
	"#friendzhugelianggongli2": "共以济世为志，今与诸兄勉之。",
	"#friend_zhugeliang:die": "吾既得明主，纵不得良时，亦当全力一试。",
};

export const characterTitle = {
	friend_zhugeliang: "龙骧九天",
};

export const rank = "am";

export const rarity = "rare";
