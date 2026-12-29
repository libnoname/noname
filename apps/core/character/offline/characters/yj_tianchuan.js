import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_tianchuan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["pshuying", "psqianjing", "psbianchi"],
	},
};

export const skill = {
	//田钏
	pshuying: {
		trigger: {
			global: ["phaseBefore", "dieAfter"],
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			if (event.name === "die") {
				return event.player !== player;
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			const num = trigger.name === "die" ? 1 : 2;
			while (cards.length < num) {
				const card = game.createCard2("xingbian", "spade", 9);
				cards.push(card);
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.name === "xingbian") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && card.name === "xingbian") {
					return false;
				}
			},
			globalTo(from, to, num) {
				let count = 0;
				game.filterPlayer(current => {
					count += current.countCards("ej", card => card.name === "xingbian");
				});
				return num + count;
			},
		},
	},
	psqianjing: {
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			if (!player.countCards("h", card => card.name === "xingbian")) {
				return false;
			}
			return game.hasPlayer(current => current.hasEnabledSlot());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard(card) {
						return card.name === "xingbian";
					},
					position: "h",
					prompt: get.prompt(event.skill),
					prompt2: "将手牌中的一张【刑鞭】置入一名角色装备区",
					filterTarget(card, player, target) {
						return target.hasEnabledSlot();
					},
					ai1(card) {
						return 10 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						if (target === player) {
							return 1;
						}
						if (get.attitude(player, target) < 0) {
							return 3;
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cardx = event.cards[0];
			const choices = [];
			for (const i of [0, 1, 2, 3, 4, 5]) {
				if (target.hasEquipableSlot(i)) {
					choices.push(`equip${i}`);
				}
			}
			if (!choices.length) {
				return;
			}
			const result = await player
				.chooseControl(choices)
				.set("prompt", `请选择为${get.translation(target)}置入【刑鞭】的装备栏`)
				.set("ai", () => _status.event.controls.randomGet())
				.forResult();
			const card = get.autoViewAs(cardx);
			card.subtypes = [result.control];
			player.$give(card, target, false);
			await target.equip(card);
			if (target === player) {
				await player.draw();
			}
		},
		group: "psqianjing_use",
		subSkill: {
			use: {
				enable: "chooseToUse",
				filter(event, player) {
					if (!event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) {
						return false;
					}
					if (player.countCards("h", card => card.name === "xingbian")) {
						return true;
					}
					return game.hasPlayer(current => current.countCards("ej", card => card.name === "xingbian"));
				},
				delay: false,
				locked: false,
				prompt: "将场上或你手牌中的一张【刑鞭】当作【杀】使用",
				filterTarget(card, player, target) {
					const event = _status.event;
					let evt = event;
					if (event._backup) {
						evt = event._backup;
					}
					const pos = target === player ? "hej" : "ej";
					return target.countCards(pos, card => {
						if (card.name !== "xingbian") {
							return false;
						}
						const sha = get.autoViewAs({ name: "sha", storage: { qianjing: true } }, [card]);
						if (evt.filterCard(sha, player, event)) {
							return game.hasPlayer(current => evt.filterTarget(sha, player, current));
						}
					});
				},
				async content(event, trigger, player) {
					const evt = event.getParent(2);
					const target = event.targets[0];
					evt.set("xingbian", true);
					const result = await player
						.choosePlayerCard(true, target, target === player ? "hej" : "ej")
						.set("filterButton", button => {
							const card = button.link;
							return card.name === "xingbian";
						})
						.forResult();
					game.broadcastAll(
						(result, name) => {
							lib.skill.psqianjing_backup.viewAs = {
								name: name,
								cards: [result],
								storage: { qianjing: true },
							};
							lib.skill.psqianjing_backup.prompt = `选择${get.translation(name)}（${get.translation(result)}）的目标`;
						},
						result.links[0],
						"sha"
					);
					evt.set("_backupevent", "psqianjing_backup");
					evt.backup("psqianjing_backup");
					evt.set("openskilldialog", `选择杀（${get.translation(result.links[0])}）的目标`);
					evt.set("norestore", true);
					evt.set("custom", {
						add: {},
						replace: { window() {} },
					});
					evt.goto(0);
				},
				ai: {
					respondSha: true,
					skillTagFilter(player, tag) {
						const func = card => card.name === "xingbian";
						return game.hasPlayer(current => current.countCards(current === player ? "hej" : "ej", func));
					},
					order: 1,
					result: {
						player(player, target) {
							if (_status.event.type !== "phase") {
								return 1;
							}
							if (!player.hasValueTarget({ name: "sha" })) {
								return 0;
							}
							return 0.1;
						},
					},
				},
			},
			backup: {
				async precontent(event, trigger, player) {
					const cards = event.result.card.cards;
					event.result.cards = cards;
					const owner = get.owner(cards[0]);
					event.target = owner;
					owner.$give(cards[0], player, false);
					player.popup(event.result.card.name, "metal");
					game.delayx();
					event.getParent().addCount = false;
				},
				filterCard: () => false,
				prompt: "请选择【杀】的目标",
				selectCard: -1,
				log: false,
			},
		},
	},
	psbianchi: {
		trigger: {
			player: "phaseJieshuEnd",
		},
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		logTarget(event, player) {
			return game.filterPlayer(current => current.countCards("ej", card => card.name === "xingbian"));
		},
		filter(event, player) {
			const targets = lib.skill.psbianchi.logTarget(event, player);
			return targets && targets.length;
		},
		check(event, player) {
			const targets = lib.skill.psbianchi.logTarget(event, player);
			let eff = 0;
			for (const target of targets) {
				eff += get.sgnAttitude(player, target);
			}
			return eff < 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const lose_list = [];
			for (const target of event.targets) {
				lose_list.push([target, target.getCards("ej", card => card.name === "xingbian")]);
			}
			await game
				.loseAsync({
					lose_list: lose_list,
					discarder: player,
				})
				.setContent("discardMultiple");
			for (const target of event.targets) {
				const result = await target
					.chooseControl()
					.set("choiceList", [`令${get.translation(player)}操控你执行一个仅能使用两张牌的出牌阶段`, "失去2点体力"])
					.set(
						"choice",
						(() => {
							if (get.attitude(target, player) > 0) {
								return "选项一";
							}
							if (get.effect(target, { name: "losehp" }, target, target) > 0 && target.hp > 2) {
								return "选项二";
							}
							return "选项一";
						})()
					)
					.set("ai", () => _status.event.choice)
					.forResult();
				if (result.control === "选项一") {
					target.addTempSkill("psbianchi_control", { player: "phaseUseEnd" });
					const next = target.phaseUse();
					next.owner = ["psbianchi", player];
					await next;
				} else {
					await target.loseHp(2);
				}
			}
		},
		subSkill: {
			control: {
				forced: true,
				charlotte: true,
				direct: true,
				trigger: {
					player: "phaseUseBefore",
				},
				filter(event, player) {
					return !player._trueMe && event?.owner?.[1].isIn() && player !== event.owner[1];
				},
				async content(event, trigger, player) {
					const owner = trigger.owner[1];
					player._trueMe = owner;
					game.addGlobalSkill("autoswap");
					if (player === game.me) {
						game.notMe = true;
						if (!_status.auto) {
							ui.click.auto();
						}
					}
				},
				mod: {
					cardEnabled(card, player) {
						const history = player.getHistory("useCard", evt => {
							const phaseUse = evt.getParent("phaseUse", true);
							return phaseUse?.player === player && phaseUse.owner?.[0] === "psbianchi";
						});
						if (history?.length >= 2) {
							return false;
						}
					},
					cardUsable(card, player) {
						return lib.skill.psbianchi_control.mod.cardEnabled.apply(this, arguments);
					},
					cardSavable(card, player) {
						return lib.skill.psbianchi_control.mod.cardEnabled.apply(this, arguments);
					},
				},
				onremove(player) {
					if (player._trueMe) {
						if (player === game.me) {
							if (!game.notMe) {
								game.swapPlayerAuto(player._trueMe);
							} else {
								delete game.notMe;
							}
							if (_status.auto) {
								ui.click.auto();
							}
						}
						delete player._trueMe;
					}
				},
			},
		},
	},
	xingbian_skill: {
		equipSkill: true,
		mod: {
			attackRange(player, distance) {
				return distance + player.countCards("e", card => card.name === "xingbian");
			},
		},
		trigger: {
			player: "phaseUseBegin",
		},
		forced: true,
		intro: {
			content(storage, player) {
				let str = "";
				for (const arg of storage) {
					str += `${get.translation(arg[0])}命你攻击${get.translation(arg[1])}<br>`;
				}
				return str.slice(0, -4);
			},
		},
		logTarget(event, player) {
			return game.filterPlayer(current => get.nameList(current).includes("yj_tianchuan"));
		},
		filter(event, player) {
			const targets = lib.skill.xingbian_skill.logTarget(event, player);
			return targets && targets.length;
		},
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const result = await target
					.chooseTarget(`刑鞭：为${get.translation(player)}指定塔塔开目标`, true, (card, player, targetx) => targetx !== _status.event.owner)
					.set("owner", player)
					.set("ai", target => get.distance(_status.event.owner, target) + 1)
					.forResult();
				if (result.bool) {
					if (!player.getStorage("xingbian_skill").length) {
						player.when("phaseJieshuBegin").step(async () => {
							while (player.storage.xingbian_skill.length) {
								const args = player.storage.xingbian_skill.shift();
								let damage = true;
								if (player.getHistory("useCard", evt => evt.card.name === "sha" && evt.targets?.includes(args[1])).length) {
									damage = false;
								}
								if (player.getHistory("sourceDamage", evt => evt.player === args[1]).length) {
									damage = false;
								}
								if (damage === true) {
									args[0].chat("该罚！");
									args[0].line(player, "green");
									await player.damage(player);
								}
							}
							player.unmarkSkill("xingbian_skill");
							delete player.storage.xingbian_skill;
						});
						player.storage.xingbian_skill = [];
					}
					target.line(result.targets[0], "green");
					player.storage.xingbian_skill.push([target, result.targets[0]]);
					player.markSkill("xingbian_skill");
				}
			}
		},
	},
};

export const translate = {
	yj_tianchuan: "田钏",
	pshuying: "狐影",
	pshuying_info: "锁定技，游戏开始时/其他角色死亡后，你从游戏外获得两/一张【刑鞭】；【刑鞭】不计入你的手牌上限，其他角色计算与你的距离+X（X为场上的【刑鞭】数）。",
	psqianjing: "潜荆",
	psqianjing_info: "当你造成或受到伤害后，你可以将手牌中的一张【刑鞭】置入一名角色的任意装备栏，若为你则摸一张牌。你可以将场上或你手牌中的一张【刑鞭】当作不计入次数限制的【杀】使用。",
	psbianchi: "鞭笞",
	psbianchi_info: "限定技，结束阶段，你可以弃置场上所有【刑鞭】，并令以此法失去牌的所有其他角色依次选择一项：1.令你操控其执行一个额外出牌阶段，此阶段至多使用两张牌；2.失去2点体力。",
	xingbian_skill: "刑鞭",
	xingbian_skill_info: "锁定技，你的出牌阶段开始时，若场上存在“田钏”，其为你指定一名其他角色，结束阶段若你本回合未对其使用【杀】或造成伤害，你对自己造成1点伤害。",
};

export const characterTitle = {
	yj_tianchuan: "潜行之狐",
};

export const rank = "b";

export const rarity = "rare";
