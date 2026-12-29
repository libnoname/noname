import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_sp_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sbhuoji", "sbkanpo"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛亮
	sbhuoji: {
		audio: 3,
		dutySkill: true,
		onremove(player, skill) {
			player.removeSkill("sbhuoji_count");
		},
		derivation: ["sbguanxing", "sbkongcheng"],
		group: ["sbhuoji_fire", "sbhuoji_achieve", "sbhuoji_fail", "sbhuoji_mark"],
		subSkill: {
			fire: {
				audio: "sbhuoji1.mp3",
				enable: "phaseUse",
				filterTarget: lib.filter.notMe,
				prompt: "选择一名其他角色，对其与其势力相同的所有其他角色各造成1点火属性伤害",
				usable: 1,
				line: "fire",
				async content(event, trigger, player) {
					const { target } = event;
					await target.damage({ nature: "fire" });
					const targets = game.filterPlayer(current => current !== player && current !== target && current.group === target.group);
					if (!targets.length) {
						return;
					}
					player.line(targets, "fire");
					await game.delayx();
					await game.doAsyncInOrder(targets, current => current.damage({ nature: "fire" }));
				},
				ai: {
					order: 7,
					fireAttack: true,
					result: {
						target(player, target) {
							const att = get.attitude(player, target);
							return get.sgn(att) * game.filterPlayer(current => current !== player && current.group === target.group).reduce((num, current) => num + get.damageEffect(current, player, player, "fire"), 0);
						},
					},
				},
			},
			achieve: {
				audio: "sbhuoji2.mp3",
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					return player.getAllHistory("sourceDamage", evt => evt.hasNature("fire") && evt.player !== player).reduce((num, evt) => num + evt.num, 0) >= game.players.length + game.dead.length;
				},
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "fire",
				async content(event, trigger, player) {
					player.awakenSkill("sbhuoji");
					game.log(player, "成功完成使命");
					player.changeSkin("sbhuoji", "sb_zhugeliang");
					player.changeSkills(["sbguanxing", "sbkongcheng"], ["sbhuoji", "sbkanpo", "twkanpo"]);
				},
			},
			fail: {
				audio: "sbhuoji3.mp3",
				trigger: { player: "dying" },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("sbhuoji");
					game.log(player, "使命失败");
				},
			},
			mark: {
				charlotte: true,
				trigger: { source: "damage" },
				filter(event, player) {
					return event.hasNature("fire");
				},
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addTempSkill("sbhuoji_count", {
						player: ["sbhuoji_achieveBegin", "sbhuoji_failBegin"],
					});
					player.storage.sbhuoji_count = player.getAllHistory("sourceDamage", evt => evt.hasNature("fire") && evt.player !== player).reduce((num, evt) => num + evt.num, 0);
					player.markSkill("sbhuoji_count");
				},
			},
			count: {
				charlotte: true,
				onremove: true,
				intro: { content: "本局游戏已造成过#点火属性伤害" },
			},
		},
	},
	sbkanpo: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			const storage = player.storage.sbkanpo;
			return storage[0] || storage[1].length;
		},
		forced: true,
		locked: false,
		init(player) {
			if (!player.storage.sbkanpo) {
				player.storage.sbkanpo = [get.mode() !== "identity" ? 2 : 4, [], []];
				player.markSkill("sbkanpo");
			}
		},
		async content(event, trigger, player) {
			const storage = player.storage.sbkanpo;
			const sum = storage[0];
			storage[1] = [];
			player.markSkill("sbkanpo");
			if (!sum) {
				return;
			}
			const list = get.inpileVCardList(info => {
				if (info[2] === "sha" && info[3]) {
					return false;
				}
				return info[0] !== "equip";
			});
			const func = () => {
				const event = get.event();
				const controls = [
					link => {
						const evt = get.event();
						if (evt.dialog && evt.dialog.buttons) {
							for (const button of evt.dialog.buttons) {
								button.classList.remove("selectable");
								button.classList.remove("selected");
								const counterNode = button.querySelector(".caption");
								if (counterNode) {
									counterNode.childNodes[0].innerHTML = ``;
								}
							}
							ui.selected.buttons.length = 0;
							game.check();
						}
					},
				];
				event.controls = [ui.create.control(controls.concat(["清除选择", "stayleft"]))];
			};
			const closeFunc = () => {
				const event = get.event();
				if (!event?.controls) {
					return;
				}
				event.controls[0].close();
			};
			if (event.isMine()) {
				func();
			} else if (event.isOnline()) {
				event.player.send(func);
			}
			const result = await player
				.chooseButton({
					createDialog: [`看破：是否记录至多${get.cnNumber(sum)}个牌名？`, [list, "vcard"]],
					selectButton: [1, sum],
					forced: false,
					ai: button => {
						if (ui.selected.buttons.length >= Math.max(3, game.countPlayer() / 2)) {
							return 0;
						}
						switch (button.link[2]) {
							case "wuxie":
								return 5 + Math.random();
							case "sha":
								return 5 + Math.random();
							case "tao":
								return 4 + Math.random();
							case "jiu":
								return 3 + Math.random();
							case "lebu":
								return 3 + Math.random();
							case "shan":
								return 4.5 + Math.random();
							case "wuzhong":
								return 4 + Math.random();
							case "shunshou":
								return 2.7 + Math.random();
							case "nanman":
								return 2 + Math.random();
							case "wanjian":
								return 1.6 + Math.random();
							default:
								return 1.5 + Math.random();
						}
					},
					filterButton: button => !_status.event.names.includes(button.link[2]),
				})
				.set("names", storage[2])
				.set("custom", {
					add: {
						confirm(bool) {
							if (bool !== true) {
								return;
							}
							const event = get.event().parent;
							if (event.controls) {
								for (const control of event.controls) {
									control.close();
								}
							}
							if (ui.confirm) {
								ui.confirm.close();
							}
							game.uncheck();
						},
						button() {
							if (ui.selected.buttons.length) {
								return;
							}
							const event = get.event();
							if (event.dialog && event.dialog.buttons) {
								for (const button of event.dialog.buttons) {
									const counterNode = button.querySelector(".caption");
									if (counterNode) {
										counterNode.childNodes[0].innerHTML = ``;
									}
								}
							}
							const evt = event.parent;
							if (evt.controls) {
								evt.controls[0].classList.add("disabled");
							}
						},
					},
					replace: {
						button(button) {
							const event = get.event();
							const sum = event.sum;
							if (!event.isMine()) {
								return;
							}
							if (!button.classList.contains("selectable")) {
								return;
							}
							if (ui.selected.buttons.length >= sum) {
								return false;
							}
							button.classList.add("selected");
							ui.selected.buttons.push(button);
							let counterNode = button.querySelector(".caption");
							const count = ui.selected.buttons.filter(current => current === button).length;
							if (counterNode) {
								counterNode = counterNode.childNodes[0];
								counterNode.innerHTML = `×${count}`;
							} else {
								counterNode = ui.create.caption(`<span style="font-size:24px; font-family:xinwei; text-shadow:#FFF 0 0 4px, #FFF 0 0 4px, rgba(74,29,1,1) 0 0 3px;">×${count}</span>`, button);
								counterNode.style.right = "5px";
								counterNode.style.bottom = "2px";
							}
							const evt = event.parent;
							if (evt.controls) {
								evt.controls[0].classList.remove("disabled");
							}
							game.check();
						},
					},
				})
				.set("sum", sum)
				.forResult();
			if (result.bool) {
				const names = result.links.map(link => link[2]);
				storage[0] -= names.length;
				storage[1] = names;
				storage[2] = names;
			} else {
				storage[2] = [];
				if (event.isMine()) {
					closeFunc();
				} else if (event.isOnline()) {
					event.player.send(closeFunc);
				}
			}
			player.markSkill("sbkanpo");
		},
		marktext: "破",
		intro: {
			markcount(storage) {
				return storage[1].length;
			},
			mark(dialog, content, player) {
				const storage = player.getStorage("sbkanpo");
				const sum = storage[0];
				const names = storage[1];
				dialog.addText(`剩余可记录${sum}次牌名`);
				if (player.isUnderControl(true) && names.length) {
					dialog.addText("当前记录牌名：");
					dialog.addSmall([names, "vcard"]);
				}
			},
		},
		group: "sbkanpo_kanpo",
		subSkill: {
			kanpo: {
				audio: "sbkanpo",
				trigger: { global: "useCard" },
				filter(event, player) {
					return event.player !== player && player.storage.sbkanpo[1].includes(event.card.name);
				},
				prompt2(event, player) {
					return `移除${get.translation(event.card.name)}的记录，令${get.translation(event.card)}无效`;
				},
				check(event, player) {
					let effect = 0;
					if (["wuxie", "shan"].includes(event.card.name)) {
						if (get.attitude(player, event.player) < -1) {
							effect = -1;
						}
					} else if (event.targets && event.targets.length) {
						for (const target of event.targets) {
							effect += get.effect(target, event.card, event.player, player);
						}
					}
					if (effect >= 0) {
						return false;
					}
					if (event.card.name !== "sha") {
						return true;
					}
					const target = event.targets[0];
					if (target === player) {
						return !player.countCards("h", "shan");
					}
					return target.hp === 1 || (target.countCards("h") <= 2 && target.hp <= 2);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					player.storage.sbkanpo[1].remove(trigger.card.name);
					player.markSkill("sbkanpo");
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					await player.draw();
				},
			},
		},
	},
	sbguanxing: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			const hasStars = player.hasCard(card => card.hasGaintag("sbguanxing"), "s");
			if (event.name === "phaseZhunbei") {
				return hasStars || 7 - lib.skill.sbguanxing.getNum * player.countMark("sbguanxingx") > 0;
			}
			return hasStars && player.hasSkill("sbguanxing_on");
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				player.addMark("sbguanxingx", 1, false);
				const oldCards = player.getCards("s", card => card.hasGaintag("sbguanxing"));
				const markCount = player.countMark("sbguanxingx") - 1;
				const num = Math.max(0, 7 - lib.skill.sbguanxing.getNum * markCount);
				if (oldCards.length) {
					await player.loseToDiscardpile({ cards: oldCards });
				}
				if (num) {
					const newCards = get.cards(num);
					player.$gain2(newCards, false);
					game.log(player, "将", newCards, "置于了武将牌上");
					const loseEvent = player.loseToSpecial(newCards, "sbguanxing");
					loseEvent.visible = true;
					player.markSkill("sbguanxing");
					await loseEvent;
				}
			}
			const cards = player.getCards("s", card => card.hasGaintag("sbguanxing"));
			if (!cards.length) {
				if (trigger.name === "phaseZhunbei") {
					player.addTempSkill("sbguanxing_on");
				}
				return;
			}
			const result = await player
				.chooseToMove({
					allowChooseAll: true,
					list: [["你的“星”", cards], ["牌堆顶"]],
					prompt: "观星：点击或拖动将牌移动到牌堆顶",
					processAI: list => {
						const cards = list[0][1].slice();
						const player = _status.event.player;
						const name = _status.event.getTrigger().name;
						const target = name === "phaseZhunbei" ? player : player.getNext();
						const judges = target.getCards("j");
						const top = [];
						const att = get.sgn(get.attitude(player, target));
						if (judges.length && att !== 0 && (target !== player || !player.hasWuxie())) {
							for (const _judgeCard of judges) {
								const judge = (card, num) => get.judge(card) * num;
								cards.sort((a, b) => judge(b, att) - judge(a, att));
								if (judge(cards[0], att) < 0) {
									break;
								}
								top.unshift(cards.shift());
							}
						}
						return [cards, top];
					},
				})
				.forResult();
			if (!result.bool) {
				if (trigger.name === "phaseZhunbei") {
					player.addTempSkill("sbguanxing_on");
				}
				return;
			}
			const topCards = result.moved[1];
			const loseEvent = player.loseToDiscardpile({
				cards: topCards,
				position: ui.cardPile,
				insert_card: true,
			});
			loseEvent.log = false;
			game.log(player, "将", topCards, "置于了牌堆顶");
			await loseEvent;
		},
		getNum: 3,
		group: "sbguanxing_unmark",
		subSkill: {
			on: { charlotte: true },
			unmark: {
				trigger: { player: "loseAfter" },
				filter(event, player) {
					if (!event.ss || !event.ss.length) {
						return false;
					}
					return !player.countCards("s", card => card.hasGaintag("sbguanxing"));
				},
				charlotte: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					player.unmarkSkill("sbguanxing");
				},
			},
		},
		marktext: "星",
		intro: {
			mark(dialog, storage, player) {
				const cards = player.getCards("s", card => card.hasGaintag("sbguanxing"));
				if (!cards.length) {
					return;
				}
				dialog.addAuto(cards);
			},
			markcount(storage, player) {
				return player.countCards("s", card => card.hasGaintag("sbguanxing"));
			},
			onunmark(storage, player) {
				const cards = player.getCards("s", card => card.hasGaintag("sbguanxing"));
				if (cards.length) {
					player.loseToDiscardpile({ cards });
				}
			},
		},
		mod: {
			aiOrder(player, card, num) {
				const cards = player.getCards("s", card => card.hasGaintag("sbguanxing"));
				if (get.itemtype(card) === "card" && card.hasGaintag("sbguanxing")) {
					return num + (cards.length > 1 ? 0.5 : -0.0001);
				}
			},
		},
	},
	sbkongcheng: {
		audio: 2,
		trigger: { player: ["damageBegin3", "damageBegin4"] },
		filter(event, player, name) {
			if (!player.hasSkill("sbguanxing") && !player.hasSkill("jdguanxing")) {
				return false;
			}
			const num = player.countCards("s", card => card.hasGaintag("sbguanxing"));
			if (name === "damageBegin3" && !num) {
				return true;
			}
			if (name === "damageBegin4" && num) {
				return true;
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = player.countCards("s", card => card.hasGaintag("sbguanxing"));
			if (!num && event.triggername === "damageBegin3") {
				trigger.num++;
			} else if (num && event.triggername === "damageBegin4") {
				await player
					.judge({
						judge: result => (get.number(result) <= get.player().countCards("s", card => card.hasGaintag("sbguanxing")) ? 2 : -1),
						judge2: result => result.bool,
					})
					.set("callback", async (event, trigger, player) => {
						if (event.judgeResult.number <= player.countCards("s", card => card.hasGaintag("sbguanxing"))) {
							event.getParent("sbkongcheng").getTrigger().num--;
						}
					});
			}
		},
		ai: {
			combo: "sbguanxing",
		},
	},
};

export const translate = {
	sb_sp_zhugeliang: "谋诸葛亮",
	sb_sp_zhugeliang_prefix: "谋",
	sbhuoji: "火计",
	sbhuoji_info: `使命技。①使命：出牌阶段限一次。你可以对一名其他角色造成1点火焰伤害，然后你对所有与其势力相同的不为其的其他角色各造成1点火焰伤害。②成功：准备阶段，若你本局游戏已对其他角色造成的火焰伤害不小于本局游戏总角色数，则你失去${get.poptip("sbhuoji")}和${get.poptip("sbkanpo")}，然后获得${get.poptip("sbguanxing")}和${get.poptip("sbkongcheng")}。③失败：使命成功前进入濒死状态。`,
	sbkanpo: "看破",
	sbkanpo_info: "①每轮开始时，你清除〖看破①〗记录的牌名，然后你可以依次记录任意个未于上次发动〖看破①〗记录清除过的非装备牌牌名（对其他角色不可见，每局游戏至多记录2个牌名）。②其他角色使用你〖看破①〗记录过的牌名的牌时，你可以移去一个〖看破①〗中的此牌名的记录令此牌无效，然后你摸一张牌。",
	sbkanpo_info_identity: "①每轮开始时，你清除〖看破①〗记录的牌名，然后你可以依次记录任意个未于上次发动〖看破①〗记录清除过的非装备牌牌名（对其他角色不可见，每局游戏至多记录4个牌名）。②其他角色使用你〖看破①〗记录过的牌名的牌时，你可以移去一个〖看破①〗中的此牌名的记录令此牌无效，然后你摸一张牌。",
	sbguanxing: "观星",
	sbguanxing_info: "①准备阶段，你将所有“星”置入弃牌堆，将牌堆顶的X张牌置于你的武将牌上，称为“星”（X为7-此前发动〖观星①〗次数的三倍，且X至少为0）。然后你可以将任意张“星”置于牌堆顶。②结束阶段，若你未于本回合的准备阶段将“星”置于过牌堆顶，你可以将任意张“星”置于牌堆顶。③你可以如手牌般使用或打出“星”。",
	sbkongcheng: "空城",
	sbkongcheng_info: `锁定技，当你受到伤害时，若你拥有技能${get.poptip("sbguanxing")}，且若你：有“星”，你判定，若结果点数不大于你的“星”数，此伤害-1；没有“星”，此伤害+1。`,
	"#sbhuoji1": "区区汉贼，怎挡天火之威？",
	"#sbhuoji2": "就让此火，再兴炎汉国祚。",
	"#sbhuoji3": "吾虽有功，然终逆天命啊。",
	"#sbkanpo1": "知汝欲行此计，故已待之久矣。",
	"#sbkanpo2": "静思敌谋，以出应对之策。",
	"#sb_sp_zhugeliang:die": "纵具地利，不得天时亦难胜也……",
	"#sbguanxing1": "明星皓月，前路通达。",
	"#sbguanxing2": "冷夜孤星，正如时局啊。",
	"#sbkongcheng1": "城下千军万马，我亦谈笑自若。",
	"#sbkongcheng2": "仲达可愿与我城中一叙？",
	"#sb_zhugeliang:die": "琴焚身陨，功败垂成啊！",
};

export const characterTitle = {
	sb_sp_zhugeliang: "忠武侯",
};

export const rank = "bp";

export const rarity = "rare";
