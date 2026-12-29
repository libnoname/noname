import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuhui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcgeyuan", "dcjieshu", "dcgusuan"],
	},
};

export const skill = {
	//刘徽
	dcgeyuan: {
		audio: 2,
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
		},
		forced: true,
		filter(event, player) {
			const cards = event.getd();
			return cards.some(card => lib.skill.dcgeyuan.filterNumber(player, get.number(card, false)));
		},
		async content(event, trigger, player) {
			const discardedCards = trigger.getd();
			let completed = false;
			while (discardedCards.length) {
				const card = discardedCards.find(card => lib.skill.dcgeyuan.filterNumber(player, get.number(card, false)));
				if (!card) {
					break;
				}
				discardedCards.remove(card);
				const number = get.number(card, false);
				game.log(player, "将", `#y${get.strNumber(number)}`, "记录为", "#g“圆环之弧”");
				player.markAuto("dcgeyuan_homura", [number]);
				player.markSkill("dcgeyuan");
				if (player.getStorage("dcgeyuan").length <= player.getStorage("dcgeyuan_homura").length) {
					completed = true;
					break;
				}
			}
			if (!completed) {
				return;
			}

			if (player.storage.dcgusuan) {
				const result = await player
					.chooseTarget({
						prompt: "割圆：你可以选择至多三名角色",
						prompt2: "第一名角色摸三张牌，第二名角色弃置四张牌，第三名角色将所有手牌与牌堆底的牌交换",
						selectTarget: [1, 3],
					})
					.forResult();
				if (result.bool) {
					const targets = result.targets;
					player.line(targets);
					await targets[0].draw(3);
					if (targets[1]?.hasCards("he")) {
						await targets[1].chooseToDiscard({
							position: "he",
							forced: true,
							selectCard: 4,
						});
					}
					if (targets[2]) {
						const target = targets[2];
						const cards = get.bottomCards(5);
						await game.cardsGotoOrdering(cards);
						const handCards = target.getCards("h");
						if (handCards.length) {
							await target.lose({
								cards: handCards,
								position: ui.cardPile,
							});
						}
						await target.gain({ cards, animate: "draw" });
					}
				}
			} else {
				const arc = player.getStorage("dcgeyuan_homura");
				const firstNumber = arc[0];
				const lastNumber = arc[arc.length - 1];
				const cards = [];
				const loseList = [];
				for (const current of game.filterPlayer()) {
					const currentCards = current.getCards("ej", card => {
						const number = get.number(card);
						return number === firstNumber || number === lastNumber;
					});
					if (!currentCards.length) {
						continue;
					}
					current.$throw(currentCards);
					loseList.push([current, currentCards]);
					cards.addArray(currentCards);
				}
				if (loseList.length) {
					await game.loseAsync({ lose_list: loseList }).setContent("chooseToCompareLose");
				}
				for (const card of ui.cardPile.childNodes) {
					const number = get.number(card, false);
					if (number === firstNumber || number === lastNumber) {
						cards.push(card);
					}
				}
				if (cards.length) {
					if (loseList.length) {
						await game.delayx();
					}
					await player.gain({ cards, animate: "gain2" });
				}
			}

			const arc = player.getStorage("dcgeyuan_homura");
			const firstNumber = arc[0];
			const lastNumber = arc[arc.length - 1];
			player.storage.dcgeyuan_homura = [];
			game.log(player, "清空了", "#g“圆环之弧”");
			player.markSkill("dcgeyuan");
			if (player.getStorage("dcgeyuan").length > 3) {
				player.unmarkAuto("dcgeyuan", [firstNumber, lastNumber]);
				game.log(player, "从", "#g“圆环之理”", "中移除了", `#y${get.strNumber(firstNumber)}`, "和", `#y${get.strNumber(lastNumber)}`);
			}
		},
		group: "dcgeyuan_kyubey",
		filterNumber(player, num) {
			const list1 = player.getStorage("dcgeyuan");
			const list2 = player.getStorage("dcgeyuan_homura");
			if (!list1.includes(num)) {
				return false;
			}
			if (!list2.length) {
				return true;
			}
			if (list2.includes(num)) {
				return false;
			}
			const madoka = list1.indexOf(num);
			for (const number of list2) {
				const homura = list1.indexOf(number);
				const distance = Math.abs(madoka - homura);
				if (distance === 1 || distance === list1.length - 1) {
					return true;
				}
			}
			return false;
		},
		subSkill: {
			kyubey: {
				audio: "dcgeyuan",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				forced: true,
				filter(event, player) {
					return (event.name !== "phase" || game.phaseNumber === 0) && !player.storage.dcgusuan;
				},
				async content(event, trigger, player) {
					const list = [];
					for (let number = 1; number <= 13; number++) {
						list.push(number);
					}
					list.randomSort();
					player.storage.dcgeyuan = list;
					player.markSkill("dcgeyuan");
					const str = `#y${list.map(number => get.strNumber(number)).join(",")}`;
					game.log(player, "将", "#y“圆环之理”", "赋值为", str);
				},
			},
		},
		intro: {
			name: "圆环之理",
			markcount(storage, player) {
				if (!player.storage.dcgeyuan || !player.getStorage("dcgeyuan_homura").length) {
					return 0;
				}
				let list = player.storage.dcgeyuan.filter(number => lib.skill.dcgeyuan.filterNumber(player, number));
				if (!list.length) {
					return 0;
				}
				list = list.map(number => (number === 10 ? "X" : get.strNumber(number)));
				return list.join("");
			},
			mark(dialog, storage, player) {
				dialog.content.style["overflow-x"] = "visible";
				if (!storage || !storage.length) {
					return "（圆环之理尚不存在）";
				}
				const list = storage;
				const list2 = player.getStorage("dcgeyuan_homura");
				const core = document.createElement("div");
				core.style.width = "0";
				const centerX = -15;
				const centerY = 80;
				const radius = 80;
				const radian = (Math.PI * 2) / list.length;
				const fullList = ["Ａ", "２", "３", "４", "５", "６", "７", "８", "９", "10", "Ｊ", "Ｑ", "Ｋ"];
				for (const [index, number] of list.entries()) {
					const td = document.createElement("div");
					let color = "";
					if (list2[0] === number) {
						color = ' class="yellowtext"';
					} else if (list2.includes(number)) {
						color = ' class="greentext"';
					}
					td.innerHTML = `<span${color}>[${fullList[number - 1]}]</span>`;
					td.style.position = "absolute";
					core.appendChild(td);
					td.style.left = `${centerX + radius * Math.sin(radian * index)}px`;
					td.style.top = `${centerY - radius * Math.cos(radian * index)}px`;
				}
				dialog.content.appendChild(core);
			},
		},
	},
	dcjieshu: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		forced: true,
		filter(event, player) {
			const num = get.number(event.card, false);
			if (typeof num !== "number") {
				return false;
			}
			return lib.skill.dcgeyuan.filterNumber(player, num);
		},
		async content(event, trigger, player) {
			player.draw();
		},
		mod: {
			ignoredHandcard(card, player) {
				if (!player.getStorage("dcgeyuan").includes(get.number(card))) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && !player.getStorage("dcgeyuan").includes(get.number(card))) {
					return false;
				}
			},
		},
		ai: {
			combo: "dcgeyuan",
		},
	},
	dcgusuan: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "soil",
		filter(event, player) {
			return player.getStorage("dcgeyuan").length === 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.storage.dcgusuan = true;
			player.loseMaxHp();
		},
		ai: { combo: "dcgeyuan" },
		derivation: "dcgeyuan_magica",
	},
};

export const translate = {
	liuhui: "刘徽",
	dcgeyuan: "割圆",
	dcgeyuan_info: "锁定技。①游戏开始时，你将从A至K的所有整数排列为一个环形链表，称为“圆环之理”。②当有一张牌进入弃牌堆后，若此牌的点数在“圆环之理”内，且“圆环之弧”为空或此牌的点数与“圆环之弧”两端的点数相邻，则你将此牌的点数记录进“圆环之弧”；然后若“圆环之弧”与“圆环之理”长度相同，则你从“圆环之理”中移除“圆环之弧”记录的第一个和最后一个数字A和B（当“圆环之理”长度不大于3时则不移除），清空“圆环之弧”，获得场上和牌堆中所有点数为A和B的牌。",
	dcjieshu: "解术",
	dcjieshu_info: "锁定技。①所有点数不在“圆环之理”中的牌不计入你的手牌上限。②当你使用或打出牌时，若“圆环之弧”为空或此牌的点数与“圆环之弧”两端的点数相邻，则你摸一张牌。",
	dcgusuan: "股算",
	dcgusuan_info: `觉醒技，一名角色的回合结束时，若你的“圆环之理”长度为3，则你减1点体力上限并修改${get.poptip("dcgeyuan")}为${get.poptip("dcgeyuan_magica")}。`,
	dcgeyuan_magica: "割圆·改",
	dcgeyuan_magica_info: "锁定技，当有一张牌进入弃牌堆后，若此牌的点数在“圆环之理”内，且“圆环之弧”为空或此牌的点数与“圆环之弧”两端的点数相邻，则你将此牌的点数记录进“圆环之弧”；然后若“圆环之弧”与“圆环之理”长度相同，则你清空“圆环之弧”并可以选择至多三名角色，这些角色中的第一名角色摸三张牌，第二名角色弃置四张牌，第三名角色将其手牌与牌堆底的五张牌交换。",
	"#dcgeyuan1": "绘同径之距，置内圆而割之。",
	"#dcgeyuan2": "矩割弥细，圆失弥少，以至不可割。",
	"#dcjieshu1": "累乘除以成九数者，可以加减解之。",
	"#dcjieshu2": "数有其理，见筹一可知沙数。",
	"#dcgusuan1": "勾中容横，股中容直，可知其玄五。",
	"#dcgusuan2": "累矩连索，类推衍化，开立而得法。",
	"#liuhui:die": "算学如海，穷我一生，只得杯水……",
};

export const characterTitle = {
	liuhui: "周天古率",
};

export const characterIntro = {
	liuhui: "刘徽（约225年—约295年），汉族，山东滨州邹平市人，魏晋期间伟大的数学家，中国古典数学理论的奠基人之一。在中国数学史上作出了极大的贡献，他的杰作《九章算术注》和《海岛算经》，是中国最宝贵的数学遗产。刘徽思想敏捷，方法灵活，既提倡推理又主张直观。他是中国最早明确主张用逻辑推理的方式来论证数学命题的人。刘徽的一生是为数学刻苦探求的一生。他虽然地位低下，但人格高尚。他不是沽名钓誉的庸人，而是学而不厌的伟人，他给我们中华民族留下了宝贵的财富。2021年5月，国际天文学联合会（IAU）批准中国在嫦娥五号降落地点附近月球地貌的命名，刘徽（liuhui）为八个地貌地名之一。",
};

export const rank = "bp";

export const rarity = "rare";
